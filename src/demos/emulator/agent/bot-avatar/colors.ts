export const BOT_AVATAR_COLORS = [
  'omada',
  'teal',
  'orange',
  'blue',
  'purple',
  'green',
  'pink',
  'red',
  'yellow',
  'brown',
  'white',
  'gray',
] as const;

export type BotColor = (typeof BOT_AVATAR_COLORS)[number];

export interface BotColorValues {
  body: string;
  eye: string;
}

export interface BotColorDef {
  light: BotColorValues;
  dark: BotColorValues;
}

const EYE_LIGHT = 'var(--bot-avatar-eye, var(--omada-bg-surface, #ffffff))';
const EYE_DARK = 'var(--bot-avatar-eye, var(--omada-bg-surface, #1c1c1c))';
const EYE_ON_LIGHT_BODY = 'var(--bot-avatar-eye, #181a15)';

export const COLORS: Record<BotColor, BotColorDef> = {
  omada: {
    light: { body: '#00A870', eye: EYE_LIGHT },
    dark: { body: '#28C78E', eye: EYE_DARK },
  },
  teal: {
    light: { body: '#009688', eye: EYE_LIGHT },
    dark: { body: '#26B5A8', eye: EYE_DARK },
  },
  orange: {
    light: { body: '#E36F3D', eye: EYE_LIGHT },
    dark: { body: '#FF8B5E', eye: EYE_DARK },
  },
  blue: {
    light: { body: '#2570D8', eye: EYE_LIGHT },
    dark: { body: '#4D94F0', eye: EYE_DARK },
  },
  purple: {
    light: { body: '#7C5CC4', eye: EYE_LIGHT },
    dark: { body: '#9D7EE0', eye: EYE_DARK },
  },
  green: {
    light: { body: '#52A858', eye: EYE_LIGHT },
    dark: { body: '#74C779', eye: EYE_DARK },
  },
  pink: {
    light: { body: '#D876A8', eye: EYE_LIGHT },
    dark: { body: '#EF93C1', eye: EYE_DARK },
  },
  red: {
    light: { body: '#D4574E', eye: EYE_LIGHT },
    dark: { body: '#F07168', eye: EYE_DARK },
  },
  yellow: {
    light: { body: '#E5B63C', eye: EYE_ON_LIGHT_BODY },
    dark: { body: '#F3CB59', eye: EYE_ON_LIGHT_BODY },
  },
  brown: {
    light: { body: '#9A6A4F', eye: EYE_LIGHT },
    dark: { body: '#B9855F', eye: EYE_DARK },
  },
  white: {
    light: { body: '#F2EFE6', eye: EYE_ON_LIGHT_BODY },
    dark: { body: '#FAF7EE', eye: EYE_ON_LIGHT_BODY },
  },
  gray: {
    light: { body: '#98958C', eye: EYE_ON_LIGHT_BODY },
    dark: { body: '#B1AEA5', eye: EYE_ON_LIGHT_BODY },
  },
};
