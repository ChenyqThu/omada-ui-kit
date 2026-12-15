import React, { useEffect, useId, useMemo, useState } from 'react';
import { resolveRuntimeAssetUrl } from '../ThemedAssetImage';

/**
 * Target rule matching SVG elements by selector and applying a CSS keyframe animation.
 */
export interface SvgMotionTargetRule {
  selector: string; // e.g. 'path:nth-of-type(3)', 'circle[fill="#A6EF00"]', 'rect:nth-of-type(2)'
  animation: string; // e.g. '{{kf:scan}} 3.2s ease-in-out infinite'
  transformOrigin?: string;
  transformBox?: 'fill-box' | 'view-box';
  cssProps?: Record<string, string | number>;
}

/**
 * Declarative SVG overlay primitive injected only when motion is active.
 */
export interface SvgMotionOverlayPrimitive {
  tag: 'path' | 'circle' | 'rect' | 'g';
  attrs?: Record<string, string | number>;
  animation?: string;
  transformOrigin?: string;
  transformBox?: 'fill-box' | 'view-box';
  cssProps?: Record<string, string | number>;
  children?: SvgMotionOverlayPrimitive[];
}

/**
 * Declarative micro-motion recipe applied on top of raw Light/Dark SVG illustrations.
 */
export interface SvgMotionRecipe {
  keyframes: Record<string, string>; // key -> CSS keyframe body, e.g. { float: '0%,100%{transform:translateY(0)} 50%{transform:translateY(-2px)}' }
  targets: SvgMotionTargetRule[];
  overlays?: SvgMotionOverlayPrimitive[];
  palette?: { light?: Record<string, string>; dark?: Record<string, string> };
}

export const DEFAULT_SVG_MOTION_PALETTE: Record<'light' | 'dark', Record<string, string>> = {
  light: {
    pulse: '#00E195',
    accent: '#00A870',
    lime: '#A6EF00',
    warn: '#FFCB00',
    danger: '#EE385C',
    info: '#0069CB',
  },
  dark: {
    pulse: '#2EFFB2',
    accent: '#00A870',
    lime: '#85BF00',
    warn: '#FFCB00',
    danger: '#EE385C',
    info: '#33A0E9',
  },
};

export const EXTERNAL_RAW_SVG_PREFIX = '__OMADA_EXT_SVG__:';

const externalSvgResultCache = new Map<string, string | null>();
const externalSvgInFlight = new Map<string, Promise<string | null>>();

const ALLOWED_EXTERNAL_SVG_TAGS = new Set([
  'svg',
  'g',
  'defs',
  'symbol',
  'use',
  'path',
  'rect',
  'circle',
  'ellipse',
  'line',
  'polyline',
  'polygon',
  'text',
  'tspan',
  'textpath',
  'image',
  'clippath',
  'mask',
  'pattern',
  'lineargradient',
  'radialgradient',
  'stop',
  'filter',
  'feblend',
  'fecolormatrix',
  'fecomponenttransfer',
  'fecomposite',
  'feconvolvematrix',
  'fediffuselighting',
  'fedisplacementmap',
  'fedropshadow',
  'feflood',
  'fefunca',
  'fefuncb',
  'fefuncg',
  'fefuncr',
  'fegaussianblur',
  'feimage',
  'femerge',
  'femergenode',
  'femorphology',
  'feoffset',
  'fepointlight',
  'fespecularlighting',
  'fespotlight',
  'fetile',
  'feturbulence',
  'style',
  'title',
  'desc',
  'metadata',
  'marker',
  'switch',
]);

function isSafeSvgHref(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('#')) return !trimmed.includes('javascript:');
  return /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[a-z0-9+/=]+$/i.test(trimmed);
}

function sanitizeXmlNodeRecursive(node: XmlNode): XmlNode | null {
  if (node.kind === 'comment') return null;
  if (node.kind === 'text') return node;

  const lowerTag = node.tag.toLowerCase();
  if (!ALLOWED_EXTERNAL_SVG_TAGS.has(lowerTag)) {
    return null;
  }

  const nextAttrs: Record<string, string> = {};
  const nextOrder: string[] = [];
  for (const key of node.attrOrder) {
    const lowerKey = key.toLowerCase();
    if (lowerKey.startsWith('on')) continue;
    const rawVal = node.attrs[key] ?? '';
    if (lowerKey === 'href' || lowerKey === 'xlink:href' || lowerKey === 'src') {
      if (!isSafeSvgHref(rawVal)) continue;
    }
    if (lowerKey === 'style' && /(?:javascript:|expression\(|@import|https?:)/i.test(rawVal)) {
      continue;
    }
    nextAttrs[key] = rawVal;
    nextOrder.push(key);
  }

  const nextChildren: XmlNode[] = [];
  for (const child of node.children) {
    if (lowerTag === 'style' && child.kind === 'text') {
      if (/(?:@import|javascript:|expression\(|url\(\s*['"]?\s*https?:)/i.test(child.text)) {
        continue;
      }
      nextChildren.push(child);
      continue;
    }
    const cleanChild = sanitizeXmlNodeRecursive(child);
    if (cleanChild) {
      nextChildren.push(cleanChild);
    }
  }

  return {
    kind: 'element',
    tag: node.tag,
    attrs: nextAttrs,
    attrOrder: nextOrder,
    children: nextChildren,
    selfClosing: node.selfClosing && nextChildren.length === 0,
  };
}

/**
 * Sanitizes runtime-fetched external SVG markup with a strict tag allowlist and
 * strips event handlers, scripting/SMIL elements, and unsafe `href`/`style` payloads.
 */
export function sanitizeExternalSvgMarkup(rawSvg: string): string | null {
  if (!rawSvg || !rawSvg.toLowerCase().includes('<svg')) return null;
  const nodes = parseXmlNodes(rawSvg);
  const svgRoot = nodes.find(
    (node): node is XmlElementNode => node.kind === 'element' && node.tag.toLowerCase() === 'svg',
  );
  if (!svgRoot) return null;
  const sanitized = sanitizeXmlNodeRecursive(svgRoot);
  if (!sanitized || sanitized.kind !== 'element') return null;
  return serializeXmlNode(sanitized);
}

/**
 * Resets cached runtime-fetched external SVG responses (intended for unit tests).
 */
export function resetExternalSvgCacheForTests(): void {
  externalSvgResultCache.clear();
  externalSvgInFlight.clear();
}

function shouldSkipExternalSvgFetch(externalUrl: string): boolean {
  if (typeof fetch !== 'function') return true;
  if (externalUrl.startsWith('file:')) return true;
  if (
    typeof window !== 'undefined' &&
    window.location?.protocol === 'file:' &&
    !/^https?:\/\//i.test(externalUrl)
  ) {
    return true;
  }
  return false;
}

function loadExternalSvgMarkup(externalUrl: string): Promise<string | null> {
  if (externalSvgResultCache.has(externalUrl)) {
    return Promise.resolve(externalSvgResultCache.get(externalUrl) ?? null);
  }
  const pending = externalSvgInFlight.get(externalUrl);
  if (pending) {
    return pending;
  }
  if (shouldSkipExternalSvgFetch(externalUrl)) {
    externalSvgResultCache.set(externalUrl, null);
    return Promise.resolve(null);
  }

  const req = fetch(externalUrl)
    .then(async (res) => {
      if (!res.ok) return null;
      return sanitizeExternalSvgMarkup(await res.text());
    })
    .catch(() => null)
    .then((sanitized) => {
      externalSvgResultCache.set(externalUrl, sanitized);
      externalSvgInFlight.delete(externalUrl);
      return sanitized;
    });

  externalSvgInFlight.set(externalUrl, req);
  return req;
}

export const ILLUSTRATION_RAW_SVG_MAP = import.meta.glob<string>(
  '../../../assets/illustrations/**/*.svg',
  { eager: true, query: '?raw', import: 'default' },
);

const ILLUSTRATION_PATH_PREFIX = '../../../assets/illustrations/';

/**
 * Looks up raw SVG markup from `src/assets/illustrations/{light,dark}/<name>.svg`,
 * falling back to the opposite theme if only one variant exists on disk.
 */
export function getRawIllustrationSvg(
  name: string,
  preferredTheme: 'light' | 'dark',
): { rawSvg: string; resolvedTheme: 'light' | 'dark' } | null {
  const primaryKey = `${ILLUSTRATION_PATH_PREFIX}${preferredTheme}/${name}.svg`;
  const primarySvg = ILLUSTRATION_RAW_SVG_MAP[primaryKey];
  if (typeof primarySvg === 'string' && primarySvg.length > 0) {
    return { rawSvg: primarySvg, resolvedTheme: preferredTheme };
  }

  const fallbackTheme: 'light' | 'dark' = preferredTheme === 'dark' ? 'light' : 'dark';
  const fallbackKey = `${ILLUSTRATION_PATH_PREFIX}${fallbackTheme}/${name}.svg`;
  const fallbackSvg = ILLUSTRATION_RAW_SVG_MAP[fallbackKey];
  if (typeof fallbackSvg === 'string' && fallbackSvg.length > 0) {
    return { rawSvg: fallbackSvg, resolvedTheme: fallbackTheme };
  }

  return null;
}

/**
 * Checks whether a raw SVG illustration file exists on disk for the given slug.
 */
export function hasRawIllustrationSvg(name: string): boolean {
  return (
    Boolean(ILLUSTRATION_RAW_SVG_MAP[`${ILLUSTRATION_PATH_PREFIX}light/${name}.svg`]) ||
    Boolean(ILLUSTRATION_RAW_SVG_MAP[`${ILLUSTRATION_PATH_PREFIX}dark/${name}.svg`])
  );
}

// ---------------------------------------------------------------------------
// Pure-JS SVG XML AST Parser, ID Scoper, Selector Matcher & Serializer
// ---------------------------------------------------------------------------

interface XmlElementNode {
  kind: 'element';
  tag: string;
  attrs: Record<string, string>;
  attrOrder: string[];
  children: XmlNode[];
  selfClosing: boolean;
}

interface XmlTextNode {
  kind: 'text';
  text: string;
}

interface XmlCommentNode {
  kind: 'comment';
  raw: string;
}

type XmlNode = XmlElementNode | XmlTextNode | XmlCommentNode;

const SKIP_TARGET_SUBTREE_TAGS = new Set([
  'defs',
  'mask',
  'clipPath',
  'pattern',
  'linearGradient',
  'radialGradient',
  'filter',
  'style',
  'title',
  'desc',
  'metadata',
]);

function escapeXmlAttr(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function unescapeXmlAttr(val: string): string {
  return val
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function parseAttributes(rawAttrs: string): { attrs: Record<string, string>; attrOrder: string[] } {
  const attrs: Record<string, string> = {};
  const attrOrder: string[] = [];
  const attrRe = /([a-zA-Z_:][\w:.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let m: RegExpExecArray | null;
  while ((m = attrRe.exec(rawAttrs)) !== null) {
    const key = m[1];
    const val = unescapeXmlAttr(m[2] ?? m[3] ?? '');
    if (!(key in attrs)) {
      attrOrder.push(key);
    }
    attrs[key] = val;
  }
  return { attrs, attrOrder };
}

function parseXmlNodes(markup: string): XmlNode[] {
  const rootChildren: XmlNode[] = [];
  const stack: XmlElementNode[] = [];

  const pushNode = (node: XmlNode) => {
    if (stack.length > 0) {
      stack[stack.length - 1].children.push(node);
    } else {
      rootChildren.push(node);
    }
  };

  let i = 0;
  const len = markup.length;

  while (i < len) {
    const lt = markup.indexOf('<', i);
    if (lt === -1) {
      const tail = markup.slice(i);
      if (tail.trim()) {
        pushNode({ kind: 'text', text: tail });
      }
      break;
    }

    if (lt > i) {
      const text = markup.slice(i, lt);
      if (text.trim() || stack[stack.length - 1]?.tag === 'style') {
        pushNode({ kind: 'text', text });
      }
    }

    if (markup.startsWith('<!--', lt)) {
      const end = markup.indexOf('-->', lt + 4);
      const closeIdx = end === -1 ? len : end + 3;
      pushNode({ kind: 'comment', raw: markup.slice(lt, closeIdx) });
      i = closeIdx;
      continue;
    }

    if (markup.startsWith('<?', lt)) {
      const end = markup.indexOf('?>', lt + 2);
      i = end === -1 ? len : end + 2;
      continue;
    }

    if (markup.startsWith('<!DOCTYPE', lt) || markup.startsWith('<!doctype', lt)) {
      const end = markup.indexOf('>', lt + 9);
      i = end === -1 ? len : end + 1;
      continue;
    }

    if (markup.startsWith('<![CDATA[', lt)) {
      const end = markup.indexOf(']]>', lt + 9);
      const closeIdx = end === -1 ? len : end + 3;
      pushNode({ kind: 'text', text: markup.slice(lt, closeIdx) });
      i = closeIdx;
      continue;
    }

    // Find end of tag respecting quoted attribute values
    let j = lt + 1;
    let quote: string | null = null;
    while (j < len) {
      const ch = markup[j];
      if (quote) {
        if (ch === quote) quote = null;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === '>') {
        break;
      }
      j++;
    }
    if (j >= len) break;

    const rawTag = markup.slice(lt + 1, j).trim();
    i = j + 1;

    if (!rawTag) continue;

    if (rawTag.startsWith('/')) {
      const closeTag = rawTag.slice(1).trim();
      for (let s = stack.length - 1; s >= 0; s--) {
        if (stack[s].tag === closeTag) {
          stack.length = s;
          break;
        }
      }
      continue;
    }

    const selfClosing = rawTag.endsWith('/');
    const body = selfClosing ? rawTag.slice(0, -1).trim() : rawTag;
    const spaceMatch = /^([a-zA-Z_:][\w:.-]*)([\s\S]*)$/.exec(body);
    if (!spaceMatch) continue;

    const tag = spaceMatch[1];
    const rawAttrs = spaceMatch[2] ?? '';
    const { attrs, attrOrder } = parseAttributes(rawAttrs);

    const elem: XmlElementNode = {
      kind: 'element',
      tag,
      attrs,
      attrOrder,
      children: [],
      selfClosing,
    };

    pushNode(elem);
    if (!selfClosing) {
      stack.push(elem);
    }
  }

  return rootChildren;
}

function collectDefinedIds(node: XmlNode, out: Set<string>): void {
  if (node.kind !== 'element') return;
  const id = node.attrs.id;
  if (id) out.add(id);
  for (const child of node.children) {
    collectDefinedIds(child, out);
  }
}

function scopeIdReferencesInString(value: string, uid: string, definedIds: Set<string>): string {
  let next = value.replace(
    /url\(\s*(['"]?)#([^)'"\s]+)\1\s*\)/g,
    (full, q: string, refId: string) =>
      definedIds.has(refId) ? `url(${q}#${uid}-${refId}${q})` : full,
  );
  if (next.startsWith('#')) {
    const refId = next.slice(1);
    if (definedIds.has(refId)) {
      next = `#${uid}-${refId}`;
    }
  }
  return next;
}

function scopeIdsRecursive(node: XmlNode, uid: string, definedIds: Set<string>): void {
  if (node.kind === 'text') {
    if (definedIds.size > 0 && node.text.includes('url(')) {
      node.text = scopeIdReferencesInString(node.text, uid, definedIds);
    }
    return;
  }
  if (node.kind !== 'element') return;

  if (node.attrs.id) {
    node.attrs.id = `${uid}-${node.attrs.id}`;
  }

  if (definedIds.size > 0) {
    for (const key of node.attrOrder) {
      if (key === 'id') continue;
      const val = node.attrs[key];
      if (!val) continue;
      if (val.includes('url(') || ((key === 'href' || key === 'xlink:href') && val.startsWith('#'))) {
        node.attrs[key] = scopeIdReferencesInString(val, uid, definedIds);
      }
    }
  }

  for (const child of node.children) {
    scopeIdsRecursive(child, uid, definedIds);
  }
}

function serializeXmlNode(node: XmlNode): string {
  if (node.kind === 'text') return node.text;
  if (node.kind === 'comment') return node.raw;

  const attrStr = node.attrOrder
    .map((key) => `${key}="${escapeXmlAttr(node.attrs[key] ?? '')}"`)
    .join(' ');
  const open = attrStr ? `<${node.tag} ${attrStr}` : `<${node.tag}`;

  if (node.selfClosing && node.children.length === 0) {
    return `${open} />`;
  }
  if (node.children.length === 0) {
    return `${open}></${node.tag}>`;
  }
  return `${open}>${node.children.map(serializeXmlNode).join('')}</${node.tag}>`;
}

// ---------------------------------------------------------------------------
// CSS Selector Parsing & Matching
// ---------------------------------------------------------------------------

interface AttrPredicate {
  attr: string;
  op: 'exists' | '=' | '*=' | '^=' | '$=';
  value?: string;
}

interface SimpleSelectorSegment {
  tag: string | null; // null or '*' matches any tag
  nthOfType?: number;
  lastOfType?: boolean;
  preds: AttrPredicate[];
}

interface ParsedSelectorChain {
  segments: Array<{ segment: SimpleSelectorSegment; combinator: ' ' | '>' | null }>;
}

function splitTopLevelCommas(selector: string): string[] {
  const parts: string[] = [];
  let buf = '';
  let bracketDepth = 0;
  let parenDepth = 0;
  let quote: string | null = null;

  for (let i = 0; i < selector.length; i++) {
    const ch = selector[i];
    if (quote) {
      buf += ch;
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      buf += ch;
    } else if (ch === '[') {
      bracketDepth++;
      buf += ch;
    } else if (ch === ']') {
      bracketDepth = Math.max(0, bracketDepth - 1);
      buf += ch;
    } else if (ch === '(') {
      parenDepth++;
      buf += ch;
    } else if (ch === ')') {
      parenDepth = Math.max(0, parenDepth - 1);
      buf += ch;
    } else if (ch === ',' && bracketDepth === 0 && parenDepth === 0) {
      if (buf.trim()) parts.push(buf.trim());
      buf = '';
    } else {
      buf += ch;
    }
  }
  if (buf.trim()) parts.push(buf.trim());
  return parts;
}

function parseSimpleSelector(raw: string): SimpleSelectorSegment {
  let rest = raw.trim();
  let tag: string | null = null;
  let nthOfType: number | undefined;
  let lastOfType = false;
  const preds: AttrPredicate[] = [];

  const tagMatch = /^(\*|[a-zA-Z_][\w-]*)/.exec(rest);
  if (tagMatch) {
    tag = tagMatch[1] === '*' ? null : tagMatch[1];
    rest = rest.slice(tagMatch[0].length);
  }

  while (rest.length > 0) {
    if (rest.startsWith('[')) {
      const endIdx = rest.indexOf(']');
      if (endIdx === -1) break;
      const inner = rest.slice(1, endIdx).trim();
      rest = rest.slice(endIdx + 1);

      const opMatch = /^([a-zA-Z_:][\w:.-]*)\s*(\*=|\^=|\$=|=)\s*(?:"([^"]*)"|'([^']*)'|([^\]]*))$/.exec(
        inner,
      );
      if (opMatch) {
        preds.push({
          attr: opMatch[1],
          op: opMatch[2] as AttrPredicate['op'],
          value: opMatch[3] ?? opMatch[4] ?? opMatch[5]?.trim() ?? '',
        });
      } else if (inner) {
        preds.push({ attr: inner, op: 'exists' });
      }
      continue;
    }

    if (rest.startsWith(':nth-of-type(')) {
      const endIdx = rest.indexOf(')');
      if (endIdx === -1) break;
      const n = Number.parseInt(rest.slice(':nth-of-type('.length, endIdx).trim(), 10);
      if (Number.isFinite(n) && n > 0) {
        nthOfType = n;
      }
      rest = rest.slice(endIdx + 1);
      continue;
    }

    if (rest.startsWith(':last-of-type')) {
      lastOfType = true;
      rest = rest.slice(':last-of-type'.length);
      continue;
    }

    // Unrecognized token: advance safely
    rest = rest.slice(1);
  }

  return { tag, nthOfType, lastOfType, preds };
}

function parseSelectorChain(selectorPart: string): ParsedSelectorChain {
  // Tokenize by spaces and '>' outside brackets/quotes
  const tokens: string[] = [];
  let buf = '';
  let bracketDepth = 0;
  let parenDepth = 0;
  let quote: string | null = null;

  for (let i = 0; i < selectorPart.length; i++) {
    const ch = selectorPart[i];
    if (quote) {
      buf += ch;
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      buf += ch;
    } else if (ch === '[') {
      bracketDepth++;
      buf += ch;
    } else if (ch === ']') {
      bracketDepth = Math.max(0, bracketDepth - 1);
      buf += ch;
    } else if (ch === '(') {
      parenDepth++;
      buf += ch;
    } else if (ch === ')') {
      parenDepth = Math.max(0, parenDepth - 1);
      buf += ch;
    } else if ((ch === ' ' || ch === '\t' || ch === '>') && bracketDepth === 0 && parenDepth === 0) {
      if (buf.trim()) {
        tokens.push(buf.trim());
        buf = '';
      }
      if (ch === '>') {
        tokens.push('>');
      }
    } else {
      buf += ch;
    }
  }
  if (buf.trim()) tokens.push(buf.trim());

  const segments: ParsedSelectorChain['segments'] = [];
  let pendingCombinator: ' ' | '>' | null = null;

  for (const tok of tokens) {
    if (tok === '>') {
      pendingCombinator = '>';
      continue;
    }
    segments.push({
      segment: parseSimpleSelector(tok),
      combinator: segments.length === 0 ? null : pendingCombinator ?? ' ',
    });
    pendingCombinator = null;
  }

  return { segments };
}

function matchesAttrValue(actual: string | undefined, op: AttrPredicate['op'], expected?: string): boolean {
  if (actual === undefined) return false;
  if (op === 'exists') return true;
  const exp = expected ?? '';
  const caseInsensitive = exp.startsWith('#') || actual.startsWith('#');
  const a = caseInsensitive ? actual.toLowerCase() : actual;
  const e = caseInsensitive ? exp.toLowerCase() : exp;

  switch (op) {
    case '=':
      return a === e;
    case '*=':
      return a.includes(e);
    case '^=':
      return a.startsWith(e);
    case '$=':
      return a.endsWith(e);
    default:
      return false;
  }
}

interface ElementContext {
  node: XmlElementNode;
  nthOfType: number;
  totalOfType: number;
  ancestors: ElementContext[];
}

function matchesSimpleSegment(ctx: ElementContext, seg: SimpleSelectorSegment): boolean {
  if (seg.tag && ctx.node.tag !== seg.tag) return false;
  if (seg.nthOfType !== undefined && ctx.nthOfType !== seg.nthOfType) return false;
  if (seg.lastOfType && ctx.nthOfType !== ctx.totalOfType) return false;
  for (const pred of seg.preds) {
    if (!matchesAttrValue(ctx.node.attrs[pred.attr], pred.op, pred.value)) {
      return false;
    }
  }
  return true;
}

function matchesParsedChain(ctx: ElementContext, chain: ParsedSelectorChain): boolean {
  const { segments } = chain;
  if (segments.length === 0) return false;

  const lastIdx = segments.length - 1;
  if (!matchesSimpleSegment(ctx, segments[lastIdx].segment)) return false;

  let ancestorCursor = ctx.ancestors.length - 1;
  for (let s = lastIdx - 1; s >= 0; s--) {
    const combinator = segments[s + 1].combinator;
    const targetSeg = segments[s].segment;
    if (combinator === '>') {
      if (ancestorCursor < 0) return false;
      if (!matchesSimpleSegment(ctx.ancestors[ancestorCursor], targetSeg)) return false;
      ancestorCursor--;
    } else {
      let matched = false;
      while (ancestorCursor >= 0) {
        if (matchesSimpleSegment(ctx.ancestors[ancestorCursor], targetSeg)) {
          ancestorCursor--;
          matched = true;
          break;
        }
        ancestorCursor--;
      }
      if (!matched) return false;
    }
  }

  return true;
}

function matchesSelector(ctx: ElementContext, selector: string): boolean {
  const branches = splitTopLevelCommas(selector);
  for (const branch of branches) {
    const chain = parseSelectorChain(branch);
    if (matchesParsedChain(ctx, chain)) {
      return true;
    }
  }
  return false;
}

function collectElementContexts(
  children: XmlNode[],
  ancestors: ElementContext[],
  out: ElementContext[],
): void {
  const typeTotals: Record<string, number> = {};
  for (const child of children) {
    if (child.kind === 'element') {
      typeTotals[child.tag] = (typeTotals[child.tag] ?? 0) + 1;
    }
  }

  const typeCounts: Record<string, number> = {};
  for (const child of children) {
    if (child.kind !== 'element') continue;
    typeCounts[child.tag] = (typeCounts[child.tag] ?? 0) + 1;
    if (SKIP_TARGET_SUBTREE_TAGS.has(child.tag)) continue;

    const ctx: ElementContext = {
      node: child,
      nthOfType: typeCounts[child.tag],
      totalOfType: typeTotals[child.tag],
      ancestors,
    };
    out.push(ctx);
    if (child.children.length > 0) {
      collectElementContexts(child.children, [...ancestors, ctx], out);
    }
  }
}

function appendClass(node: XmlElementNode, className: string): void {
  const existing = node.attrs.class;
  if (!existing) {
    node.attrs.class = className;
    if (!node.attrOrder.includes('class')) {
      node.attrOrder.push('class');
    }
  } else if (!existing.split(/\s+/).includes(className)) {
    node.attrs.class = `${existing} ${className}`;
  }
}

// ---------------------------------------------------------------------------
// Template & Overlay Resolution
// ---------------------------------------------------------------------------

function resolveTemplates(
  input: string,
  uid: string,
  palette: Record<string, string>,
): string {
  return input
    .replace(/\{\{kf:([a-zA-Z0-9_-]+)\}\}/g, (_m, kfName: string) => `${uid}-${kfName}`)
    .replace(/\{\{c:([a-zA-Z0-9_-]+)\}\}/g, (_m, tok: string) => palette[tok] ?? palette.pulse ?? '#00E195');
}

function formatCssProps(
  cssProps: Record<string, string | number> | undefined,
  uid: string,
  palette: Record<string, string>,
): string {
  if (!cssProps) return '';
  return Object.entries(cssProps)
    .map(([k, v]) => {
      const kebab = k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
      const val = typeof v === 'string' ? resolveTemplates(v, uid, palette) : String(v);
      return `${kebab}: ${val};`;
    })
    .join(' ');
}

function renderOverlayNode(
  primitive: SvgMotionOverlayPrimitive,
  classPath: string,
  uid: string,
  palette: Record<string, string>,
  cssRulesOut: string[],
): string {
  const cls = `${uid}-ov-${classPath}`;
  const hasStyle =
    Boolean(primitive.animation) ||
    Boolean(primitive.cssProps) ||
    Boolean(primitive.transformOrigin) ||
    Boolean(primitive.transformBox);

  if (hasStyle) {
    const parts: string[] = [];
    if (primitive.animation || primitive.transformOrigin || primitive.transformBox) {
      parts.push(`transform-box: ${primitive.transformBox ?? 'fill-box'};`);
      parts.push(`transform-origin: ${primitive.transformOrigin ?? 'center'};`);
    }
    const extra = formatCssProps(primitive.cssProps, uid, palette);
    if (extra) parts.push(extra);
    if (primitive.animation) {
      parts.push(`animation: ${resolveTemplates(primitive.animation, uid, palette)};`);
    }
    cssRulesOut.push(`.${cls} { ${parts.join(' ')} }`);
  }

  const attrsMap: Record<string, string> = {};
  const attrOrder: string[] = [];
  if (primitive.attrs) {
    for (const [k, rawVal] of Object.entries(primitive.attrs)) {
      const val =
        typeof rawVal === 'string' ? resolveTemplates(rawVal, uid, palette) : String(rawVal);
      attrsMap[k] = val;
      attrOrder.push(k);
    }
  }
  if (hasStyle) {
    attrsMap.class = attrsMap.class ? `${attrsMap.class} ${cls}` : cls;
    if (!attrOrder.includes('class')) attrOrder.push('class');
  }

  const attrStr = attrOrder
    .map((k) => `${k}="${escapeXmlAttr(attrsMap[k])}"`)
    .join(' ');
  const open = attrStr ? `<${primitive.tag} ${attrStr}` : `<${primitive.tag}`;

  const children = primitive.children ?? [];
  if (children.length === 0) {
    return `${open} />`;
  }
  const childHtml = children
    .map((child, idx) => renderOverlayNode(child, `${classPath}-${idx}`, uid, palette, cssRulesOut))
    .join('');
  return `${open}>${childHtml}</${primitive.tag}>`;
}

export interface TransformedSvgResult {
  viewBox: string;
  rootFill?: string;
  innerHtml: string;
  styleCss: string | null;
}

/**
 * Pure-JS SVG transformer: scopes all internal IDs with `${uid}-`, binds `targets`
 * rules, injects `overlays`, and emits `<style>` only when `motionActive === true`.
 */
export function transformSvgWithRecipe(
  rawSvg: string,
  recipe: SvgMotionRecipe,
  options: {
    uid: string;
    theme: 'light' | 'dark';
    motionActive: boolean;
    fallbackViewBox?: string;
  },
): TransformedSvgResult {
  const { uid, theme, motionActive, fallbackViewBox = '0 0 300 160' } = options;
  const nodes = parseXmlNodes(rawSvg);
  const svgRoot = nodes.find(
    (n): n is XmlElementNode => n.kind === 'element' && n.tag === 'svg',
  );

  if (!svgRoot) {
    return {
      viewBox: fallbackViewBox,
      innerHtml: '',
      styleCss: null,
    };
  }

  const viewBox = svgRoot.attrs.viewBox || fallbackViewBox;
  const rootFill = svgRoot.attrs.fill;

  // 1. Scope all internal IDs & references across every instance
  const definedIds = new Set<string>();
  for (const child of svgRoot.children) {
    collectDefinedIds(child, definedIds);
  }
  for (const child of svgRoot.children) {
    scopeIdsRecursive(child, uid, definedIds);
  }

  // Strip any pre-existing <style> nodes when frozen so deterministic mode has style === null
  if (!motionActive) {
    const stripStyles = (list: XmlNode[]): XmlNode[] =>
      list
        .filter((n) => !(n.kind === 'element' && n.tag === 'style'))
        .map((n) => {
          if (n.kind === 'element' && n.children.length > 0) {
            n.children = stripStyles(n.children);
          }
          return n;
        });
    svgRoot.children = stripStyles(svgRoot.children);
    return {
      viewBox,
      rootFill,
      innerHtml: svgRoot.children.map(serializeXmlNode).join(''),
      styleCss: null,
    };
  }

  // 2. Resolve palette tokens
  const palette: Record<string, string> = {
    ...DEFAULT_SVG_MOTION_PALETTE[theme],
    ...(recipe.palette?.[theme] ?? {}),
  };

  // 3. Match target selectors & attach per-instance classes
  const contexts: ElementContext[] = [];
  collectElementContexts(svgRoot.children, [], contexts);

  const cssRules: string[] = [];
  for (const [kfName, kfBody] of Object.entries(recipe.keyframes)) {
    cssRules.push(`@keyframes ${uid}-${kfName} { ${resolveTemplates(kfBody, uid, palette)} }`);
  }

  recipe.targets.forEach((rule, idx) => {
    const cls = `${uid}-t${idx}`;
    let matchedAny = false;
    for (const ctx of contexts) {
      if (matchesSelector(ctx, rule.selector)) {
        appendClass(ctx.node, cls);
        matchedAny = true;
      }
    }
    if (matchedAny) {
      const parts: string[] = [
        `transform-box: ${rule.transformBox ?? 'fill-box'};`,
        `transform-origin: ${rule.transformOrigin ?? 'center'};`,
      ];
      const extra = formatCssProps(rule.cssProps, uid, palette);
      if (extra) parts.push(extra);
      parts.push(`animation: ${resolveTemplates(rule.animation, uid, palette)};`);
      cssRules.push(`.${cls} { ${parts.join(' ')} }`);
    }
  });

  // 4. Render overlay primitives
  let overlaysHtml = '';
  if (recipe.overlays && recipe.overlays.length > 0) {
    overlaysHtml = recipe.overlays
      .map((prim, idx) => renderOverlayNode(prim, String(idx), uid, palette, cssRules))
      .join('');
  }

  cssRules.push(
    `@media (prefers-reduced-motion: reduce) { .${uid}-root, .${uid}-root * { animation: none !important; } }`,
  );

  const styleCss = cssRules.join('\n');
  const bodyHtml = svgRoot.children.map(serializeXmlNode).join('');

  return {
    viewBox,
    rootFill,
    innerHtml: `<style>${styleCss}</style>${bodyHtml}${overlaysHtml}`,
    styleCss,
  };
}

// ---------------------------------------------------------------------------
// Automatic Semantic Fallback Recipe Generator
// ---------------------------------------------------------------------------

/**
 * Derives a clean, semantic micro-motion recipe automatically for any SVG slug
 * without an explicit curated recipe entry.
 */
export function deriveFallbackSvgMotionRecipe(slug: string, rawSvg: string): SvgMotionRecipe {
  const lower = slug.toLowerCase();

  // 1. Error / Failed / Warning / Expired / Rate-limit / Insufficient / Unavailable
  if (
    /(failed|error|expired|rate-limit|insufficient|lack|unavailable|not-open|no-permission|paused|too-low)/.test(
      lower,
    )
  ) {
    const hasAlertBadge =
      /#(EE385C|FF4D62|F2465A|FF8C27|F19151|FFCB00|CCA200)/i.test(rawSvg);
    return {
      keyframes: {
        alertPulse:
          '0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.06); opacity: 0.86; }',
        softFloat:
          '0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-1.5px); }',
      },
      targets: hasAlertBadge
        ? [
            {
              selector:
                'path[fill="#EE385C"], path[fill="#FF4D62"], path[fill="#F2465A"], path[fill="#FF8C27"], path[fill="#F19151"], path[fill="#FFCB00"], path[fill="#CCA200"]',
              animation: '{{kf:alertPulse}} 2.2s ease-in-out infinite',
            },
          ]
        : [
            {
              selector: 'path:nth-of-type(2), circle:nth-of-type(1)',
              animation: '{{kf:softFloat}} 3.2s ease-in-out infinite',
            },
          ],
    };
  }

  // 2. Success / Submitted
  if (/(success|submitted)/.test(lower)) {
    return {
      keyframes: {
        confirmPulse:
          '0%, 100% { transform: scale(1); } 45% { transform: scale(1.06); } 75% { transform: scale(0.99); }',
        accentGlow:
          '0%, 100% { opacity: 0.78; } 50% { opacity: 1; }',
      },
      targets: [
        {
          selector: 'path[fill="#00A870"], path[fill="#008055"], circle[fill="#00A870"]',
          animation: '{{kf:confirmPulse}} 2.8s ease-in-out infinite',
        },
        {
          selector: 'rect[fill="#0069CB"], rect[fill="#33A0E9"], rect[fill="#B7EE00"], rect[fill="#32DE9B"]',
          animation: '{{kf:accentGlow}} 2.8s ease-in-out infinite',
        },
      ],
    };
  }

  // 3. Empty states (`no-*`, `empty*`, `account`)
  if (/^(no-|empty)/.test(lower) || lower === 'account') {
    const hasDash = /stroke-dasharray/.test(rawSvg);
    const targets: SvgMotionTargetRule[] = [
      {
        selector:
          'circle:nth-of-type(1), ellipse:nth-of-type(1), path[fill="#00A870"], path[fill="#A6EF00"], path[fill="#85BF00"]',
        animation: '{{kf:calmFloat}} 3.8s ease-in-out infinite',
      },
    ];
    if (hasDash) {
      targets.push({
        selector: '[stroke-dasharray]',
        animation: '{{kf:dashDrift}} 6s linear infinite',
      });
    }
    return {
      keyframes: {
        calmFloat:
          '0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-2.2px); }',
        dashDrift:
          '0% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -16; }',
      },
      targets,
    };
  }

  // 4. Hardware / Network / General / Tools / 6.4 defaults
  const hasLedOrNode =
    /#(00E195|2EFFB2|05C178|00A870|00A163|A6EF00|85BF00|B7EE00|32DE9B)/i.test(rawSvg);
  const hasDash = /stroke-dasharray/.test(rawSvg);
  const targets: SvgMotionTargetRule[] = [];

  if (hasDash) {
    targets.push({
      selector: '[stroke-dasharray]',
      animation: '{{kf:signalFlow}} 4.2s linear infinite',
    });
  }
  if (hasLedOrNode) {
    targets.push({
      selector:
        'circle[fill="#00E195"], circle[fill="#05C178"], circle[fill="#00A870"], circle[fill="#00A163"], circle[fill="#A6EF00"], circle[fill="#85BF00"], rect[fill="#00E195"], rect[fill="#B7EE00"], path[fill="#00A870"], path[fill="#00A163"]',
      animation: '{{kf:nodeBreathe}} 2.6s ease-in-out infinite',
    });
  }
  if (targets.length === 0) {
    targets.push({
      selector: 'path:nth-of-type(2), circle:nth-of-type(1)',
      animation: '{{kf:gentleFloat}} 3.4s ease-in-out infinite',
    });
  }

  return {
    keyframes: {
      signalFlow: '0% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -20; }',
      nodeBreathe:
        '0%, 100% { opacity: 0.72; transform: scale(1); } 50% { opacity: 1; transform: scale(1.06); }',
      gentleFloat:
        '0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-2px); }',
    },
    targets,
  };
}

// ---------------------------------------------------------------------------
// React Renderer Component
// ---------------------------------------------------------------------------

export interface SvgMotionIllustrationProps {
  name: string;
  targetTheme: 'light' | 'dark';
  motionActive: boolean;
  recipe?: SvgMotionRecipe;
  width?: number | string;
  height?: number | string;
  intrinsicWidth: number;
  intrinsicHeight: number;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Renders any SVG illustration from `src/assets/illustrations/{light,dark}/` with
 * scoped IDs, declarative micro-motion recipes (or automatic semantic fallback),
 * and deterministic-mode freezing (`motionActive === false` omits `<style>`).
 */
export const SvgMotionIllustration: React.FC<SvgMotionIllustrationProps> = ({
  name,
  targetTheme,
  motionActive,
  recipe,
  width,
  height,
  intrinsicWidth,
  intrinsicHeight,
  alt,
  className,
  style,
}) => {
  const reactUid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const uid = `om-${reactUid}`;

  const rawEntry = useMemo(
    () => getRawIllustrationSvg(name, targetTheme),
    [name, targetTheme],
  );

  const isExternalRef = Boolean(rawEntry?.rawSvg.startsWith(EXTERNAL_RAW_SVG_PREFIX));
  const externalUrl =
    isExternalRef && rawEntry
      ? resolveRuntimeAssetUrl(rawEntry.rawSvg.slice(EXTERNAL_RAW_SVG_PREFIX.length))
      : null;

  const cachedExternalSvg =
    externalUrl && externalSvgResultCache.has(externalUrl)
      ? (externalSvgResultCache.get(externalUrl) ?? null)
      : undefined;

  const [fetchedEntry, setFetchedEntry] = useState<{
    url: string;
    markup: string | null;
  } | null>(() =>
    externalUrl && cachedExternalSvg !== undefined
      ? { url: externalUrl, markup: cachedExternalSvg }
      : null,
  );

  useEffect(() => {
    if (!externalUrl) {
      setFetchedEntry(null);
      return;
    }
    if (externalSvgResultCache.has(externalUrl)) {
      setFetchedEntry({
        url: externalUrl,
        markup: externalSvgResultCache.get(externalUrl) ?? null,
      });
      return;
    }
    if (shouldSkipExternalSvgFetch(externalUrl)) {
      externalSvgResultCache.set(externalUrl, null);
      return;
    }

    let cancelled = false;
    void loadExternalSvgMarkup(externalUrl).then((markup) => {
      if (cancelled) return;
      setFetchedEntry({ url: externalUrl, markup });
    });

    return () => {
      cancelled = true;
    };
  }, [externalUrl]);

  const effectiveExternalSvg =
    externalUrl === null
      ? null
      : cachedExternalSvg !== undefined
        ? cachedExternalSvg
        : fetchedEntry?.url === externalUrl
          ? fetchedEntry.markup
          : null;

  const effectiveRawSvg = isExternalRef ? effectiveExternalSvg : (rawEntry?.rawSvg ?? null);
  const resolvedDataTheme = rawEntry?.resolvedTheme ?? targetTheme;

  const transformed = useMemo(() => {
    if (!effectiveRawSvg) return null;
    const effectiveRecipe =
      recipe ?? deriveFallbackSvgMotionRecipe(name, effectiveRawSvg);
    return transformSvgWithRecipe(effectiveRawSvg, effectiveRecipe, {
      uid,
      theme: targetTheme,
      motionActive,
      fallbackViewBox: `0 0 ${intrinsicWidth || 300} ${intrinsicHeight || 160}`,
    });
  }, [effectiveRawSvg, recipe, name, uid, targetTheme, motionActive, intrinsicWidth, intrinsicHeight]);

  let resolvedWidth = width;
  let resolvedHeight = height;
  if (typeof width === 'number' && height === undefined && intrinsicWidth > 0 && intrinsicHeight > 0) {
    resolvedHeight = Math.round((width * intrinsicHeight) / intrinsicWidth);
  } else if (
    typeof height === 'number' &&
    width === undefined &&
    intrinsicWidth > 0 &&
    intrinsicHeight > 0
  ) {
    resolvedWidth = Math.round((height * intrinsicWidth) / intrinsicHeight);
  } else if (
    width === undefined &&
    height === undefined &&
    intrinsicWidth > 0 &&
    intrinsicHeight > 0
  ) {
    resolvedWidth = intrinsicWidth;
    resolvedHeight = intrinsicHeight;
  }

  if (!transformed) {
    if (externalUrl) {
      return (
        <img
          src={externalUrl}
          alt={alt}
          width={resolvedWidth}
          height={resolvedHeight}
          className={className}
          style={{
            aspectRatio: `${intrinsicWidth} / ${intrinsicHeight}`,
            ...style,
          }}
          data-omada-asset={name}
          data-asset-theme={resolvedDataTheme}
          data-omada-animated="false"
        />
      );
    }
    return null;
  }

  const rootClassName = className ? `${uid}-root ${className}` : `${uid}-root`;

  return (
    <svg
      role="img"
      aria-label={alt}
      viewBox={transformed.viewBox}
      fill={transformed.rootFill ?? 'none'}
      xmlns="http://www.w3.org/2000/svg"
      width={resolvedWidth}
      height={resolvedHeight}
      className={rootClassName}
      style={{
        aspectRatio: `${intrinsicWidth} / ${intrinsicHeight}`,
        ...style,
      }}
      data-omada-asset={name}
      data-asset-theme={targetTheme}
      data-omada-animated={motionActive ? 'true' : 'false'}
      dangerouslySetInnerHTML={{ __html: transformed.innerHtml }}
    />
  );
};
