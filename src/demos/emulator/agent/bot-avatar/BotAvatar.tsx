import React, { useEffect, useId, useLayoutEffect, useMemo, useRef } from 'react';

import { COLORS } from './colors';
import { BotFaceEngine, staticFrame } from './engine';
import { BACK_PATH_COUNT, FRONT_PATH_COUNT, SHAPES, shapeViewBox } from './shapes';
import { BLINK, POOLS } from './states';
import { registerStaticBlink, unregisterStaticBlink } from './staticBlink';
import type { StaticBlinkClient } from './staticBlink';
import { registerTicker, unregisterTicker } from './ticker';
import type { BotColor, BotShape, BotState, EngineFrame } from './types';
import { useBotAvatarTheme } from './useBotAvatarTheme';
import { useReducedMotion } from './useReducedMotion';

export interface BotAvatarProps {
  config?: { shape?: BotShape; color?: BotColor };
  state?: BotState;
  expressionIndex?: number;
  size?: number;
  title?: string;
  className?: string;
  animated?: boolean;
  flipX?: boolean;
  mouseInteractive?: boolean;
}

function pointerGaze(pointer: number, center: number, extent: number): number {
  if (!(extent > 0)) return 0;
  const clamped = Math.max(-0.6, Math.min(0.6, (pointer - center) / extent));
  return clamped / 0.6;
}

interface FrameRefs {
  motion: SVGGElement | null;
  clip: SVGPathElement | null;
  head: SVGPathElement | null;
  back: Array<SVGPathElement | null>;
  front: Array<SVGPathElement | null>;
  eyes: Array<SVGPathElement | null>;
}

function writeFrame(refs: FrameRefs, frame: EngineFrame): void {
  refs.motion?.setAttribute(
    'transform',
    `translate(${frame.offsetX.toFixed(2)} ${frame.offsetY.toFixed(2)})`,
  );
  refs.clip?.setAttribute('d', frame.head);
  refs.head?.setAttribute('d', frame.head);
  refs.back.forEach((node, i) => {
    node?.setAttribute('d', frame.back[i] ?? '');
  });
  refs.front.forEach((node, i) => {
    node?.setAttribute('d', frame.front[i] ?? '');
  });
  frame.eyes.forEach((eye, i) => {
    const node = refs.eyes[i];
    if (!node) return;
    node.setAttribute('d', eye.d);
    node.setAttribute('visibility', eye.visible ? 'visible' : 'hidden');
  });
}

export function BotAvatar({
  config,
  state = 'idle',
  expressionIndex,
  size = 40,
  title,
  className,
  animated = false,
  flipX = false,
  mouseInteractive = false,
}: BotAvatarProps): React.JSX.Element {
  const reducedMotion = useReducedMotion();
  const isAnimated = animated && !reducedMotion;
  const theme = useBotAvatarTheme();

  const shape: BotShape = config?.shape ?? 'sphere';
  const color: BotColor = config?.color ?? 'omada';
  const shapeDef = SHAPES[shape];
  const palette = COLORS[color][theme];
  const backCount = BACK_PATH_COUNT[shape];
  const frontCount = FRONT_PATH_COUNT[shape];

  const rawId = useId();
  const clipId = useMemo(
    () => `omada-bot-clip-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`,
    [rawId],
  );

  const frame = useMemo(
    () => staticFrame(expressionIndex ?? POOLS[state][0], shapeDef),
    [expressionIndex, state, shapeDef],
  );

  const svgRef = useRef<SVGSVGElement | null>(null);
  const refs = useRef<FrameRefs>({
    motion: null,
    clip: null,
    head: null,
    back: [],
    front: [],
    eyes: [],
  });
  const engineRef = useRef<BotFaceEngine | null>(null);
  const stateRef = useRef(state);

  useLayoutEffect(() => {
    stateRef.current = state;
    const engine = engineRef.current;
    if (!engine) return;
    engine.setState(state);
    writeFrame(refs.current, engine.snapshot());
  });

  useLayoutEffect(() => {
    if (isAnimated || reducedMotion || BLINK[state] === null) return;
    const client: StaticBlinkClient = {
      state,
      surface: shapeDef,
      expressionIndex: expressionIndex ?? POOLS[state][0],
      eyes: () => refs.current.eyes,
    };
    registerStaticBlink(client);
    return () => unregisterStaticBlink(client);
  }, [isAnimated, reducedMotion, state, shapeDef, expressionIndex]);

  useEffect(() => {
    if (!isAnimated) return;
    const engine = new BotFaceEngine({ surface: shapeDef, initialState: stateRef.current });
    engineRef.current = engine;
    const client = (now: number): void => {
      const next = engine.tick(now);
      if (next) writeFrame(refs.current, next);
    };

    const onPointerMove = (event: PointerEvent): void => {
      const node = svgRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      engine.setGaze(
        pointerGaze(event.clientX, rect.left + rect.width / 2, window.innerWidth),
        pointerGaze(event.clientY, rect.top + rect.height / 2, window.innerHeight),
      );
    };

    let registered = false;
    const setRegistered = (want: boolean): void => {
      if (want === registered) return;
      registered = want;
      if (want) {
        registerTicker(client);
        if (mouseInteractive) window.addEventListener('pointermove', onPointerMove);
      } else {
        unregisterTicker(client);
        if (mouseInteractive) window.removeEventListener('pointermove', onPointerMove);
      }
    };

    let observer: IntersectionObserver | null = null;
    const el = svgRef.current;
    if (el && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver((entries) => {
        setRegistered(entries.some((entry) => entry.isIntersecting));
      });
      observer.observe(el);
    } else {
      setRegistered(true);
    }

    return () => {
      observer?.disconnect();
      setRegistered(false);
      engineRef.current = null;
    };
  }, [isAnimated, shapeDef, mouseInteractive]);

  return (
    <svg
      ref={svgRef}
      viewBox={shapeViewBox(shape)}
      width={size}
      height={size}
      className={className}
      style={{ overflow: 'visible', display: 'block' }}
      role="img"
      aria-label={title}
      aria-hidden={title ? undefined : true}
      data-bot-state={state}
      data-bot-shape={shape}
      data-bot-color={color}
    >
      {title ? <title>{title}</title> : null}
      <defs>
        <clipPath id={clipId}>
          <path
            ref={(node) => {
              refs.current.clip = node;
            }}
            d={frame.head}
          />
        </clipPath>
      </defs>
      <g transform={flipX ? 'scale(-1 1)' : undefined}>
        <g
          ref={(node) => {
            refs.current.motion = node;
          }}
          data-bot-motion=""
        >
          {Array.from({ length: backCount }, (_, i) => (
            <path
              key={`back-${i}`}
              ref={(node) => {
                refs.current.back[i] = node;
              }}
              data-bot-back={i}
              d={frame.back[i] ?? ''}
              fill={palette.body}
            />
          ))}
          <path
            ref={(node) => {
              refs.current.head = node;
            }}
            data-bot-head=""
            d={frame.head}
            fill={palette.body}
          />
          <g clipPath={`url(#${clipId})`}>
            {frame.eyes.map((eye, i) => (
              <path
                key={i}
                ref={(node) => {
                  refs.current.eyes[i] = node;
                }}
                data-bot-eye={i}
                d={eye.d}
                visibility={eye.visible ? 'visible' : 'hidden'}
                fill={palette.eye}
              />
            ))}
          </g>
          {Array.from({ length: frontCount }, (_, i) => (
            <path
              key={`front-${i}`}
              ref={(node) => {
                refs.current.front[i] = node;
              }}
              data-bot-front={i}
              d={frame.front[i] ?? ''}
              fill={palette.body}
            />
          ))}
        </g>
      </g>
    </svg>
  );
}
