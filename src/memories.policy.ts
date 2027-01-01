import { BadRequestException } from '@nestjs/common';

export const packages = {
  Starter: { mb: 100, file: 5, items: 500 },
  Plus: { mb: 500, file: 15, items: 1000 },
  Premium: { mb: 1800, file: 30, items: 2000 },
};
export const defaults = {
  privacy: 'private',
  plan: 'Starter' as keyof typeof packages,
  theme: 'ivory',
  font: 'script',
  language: 'en',
  names: 'optional',
  photos: true,
  videos: true,
  wishes: true,
  downloads: false,
  branding: true,
  slideshow: false,
  paused: false,
  opens: '',
  closes: '',
  thanks: '',
  cover: '',
  layout: 0,
  template: 'classic',
};
export type Options = typeof defaults;
export type Role = 'Album' | 'Manager' | 'Screen';
export function configure(
  current: Options,
  data: unknown,
  staff: boolean,
): Options {
  if (!data || typeof data !== 'object' || Array.isArray(data))
    throw new BadRequestException();
  const choices = {
    privacy: ['private', 'shared', 'moderated'],
    plan: Object.keys(packages),
    theme: ['ivory', 'sage', 'rose'],
    language: ['en', 'si'],
    font: ['script', 'classic', 'modern'],
    names: ['optional', 'required', 'anonymous'],
    template: ['classic', 'arch', 'minimal'],
  };
  const next = { ...current };
  for (const [k, v] of Object.entries(data)) {
    if (
      !Object.hasOwn(defaults, k) ||
      k === 'cover' ||
      (!staff && ['plan', 'branding', 'layout', 'template'].includes(k))
    )
      throw new BadRequestException('Unknown setting.');
    if (
      typeof defaults[k] !== typeof v ||
      (Object.hasOwn(choices, k) && !choices[k].includes(v)) ||
      (k === 'layout' && ![0, 1, 2, 3, 4, 5, 6, 7].includes(v)) ||
      (k === 'thanks' && v.length > 180) ||
      (['opens', 'closes'].includes(k) &&
        v !== '' &&
        (!/^\d{4}-\d{2}-\d{2}$/.test(v) ||
          !Number.isFinite(Date.parse(v)) ||
          new Date(v).toISOString().slice(0, 10) !== v))
    )
      throw new BadRequestException('Check ' + k + '.');
    next[k] = v;
  }
  if (next.opens && next.closes && next.opens > next.closes)
    throw new BadRequestException('Check opening and closing dates.');
  if (next.privacy === 'private') next.slideshow = false;
  return next;
}
export function open(s: Options, now = Date.now()) {
  const today = new Date(now + 330 * 60000).toISOString().slice(0, 10);
  return (!s.opens || today >= s.opens) && (!s.closes || today <= s.closes);
}
export function visible(
  s: Options,
  role: Role,
  item: { status: string; mime: string },
) {
  if (item.status === 'removed') return false;
  if (role === 'Manager') return true;
  if (s.privacy === 'private') return false;
  if (role === 'Screen')
    return (
      s.slideshow &&
      item.status === 'approved' &&
      item.mime.startsWith('image/')
    );
  return (
    item.status === 'approved' ||
    (s.privacy === 'shared' && item.status === 'shared')
  );
}
