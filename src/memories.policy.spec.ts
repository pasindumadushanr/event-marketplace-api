import { configure, defaults, open, visible } from './memories.policy';
describe('Memory privacy', () => {
  it('allows only staff to set supported QR print formats', () => {
    for (let layout = 0; layout <= 7; layout++) {
      expect(configure(defaults, { layout }, true).layout).toBe(layout);
      expect(() => configure(defaults, { layout }, false)).toThrow();
    }
    expect(() => configure(defaults, { layout: 8 }, true)).toThrow();
  });
  const photo = { status: 'approved', mime: 'image/png' };
  const shared = { ...defaults, privacy: 'shared', slideshow: true };
  const moderated = { ...shared, privacy: 'moderated' };
  it('keeps private galleries and hidden items off all public views', () => {
    for (const role of ['Album', 'Screen'] as const) {
      expect(visible(defaults, role, photo)).toBe(false);
      for (const status of ['hidden', 'removed', 'pending'])
        expect(visible(shared, role, { ...photo, status })).toBe(false);
    }
  });
  it('shows shared uploads only while shared and never on the screen', () => {
    const item = { ...photo, status: 'shared' };
    expect(visible(shared, 'Album', item)).toBe(true);
    expect(visible(moderated, 'Album', item)).toBe(false);
    expect(visible(shared, 'Screen', item)).toBe(false);
    expect(visible(moderated, 'Screen', photo)).toBe(true);
    expect(visible(moderated, 'Screen', { ...photo, mime: 'video/mp4' })).toBe(
      false,
    );
    expect(visible(moderated, 'Screen', { ...photo, mime: 'text/plain' })).toBe(
      false,
    );
  });
  it('excludes removed items from the manager and allows pending', () => {
    expect(visible(defaults, 'Manager', { ...photo, status: 'removed' })).toBe(
      false,
    );
    expect(visible(defaults, 'Manager', { ...photo, status: 'pending' })).toBe(
      true,
    );
  });
  it('restricts package, dates and presentation changes', () => {
    for (const change of [
      { plan: 'Premium' },
      { cover: 'x' },
      { privacy: 'public' },
      { photos: 1 },
      { opens: '2026-02-31' },
      { closes: '2026-01-01', opens: '2026-02-02' },
    ])
      expect(() => configure(shared, change, false)).toThrow();
    expect(configure(shared, { privacy: 'private' }, false).slideshow).toBe(
      false,
    );
    expect(configure(shared, { plan: 'Premium' }, true).plan).toBe('Premium');
  });
  it('uses inclusive Sri Lankan dates', () => {
    const day = { ...shared, opens: '2026-12-30', closes: '2026-12-30' };
    expect(open(day, Date.parse('2026-12-29T18:29:59Z'))).toBe(false);
    expect(open(day, Date.parse('2026-12-29T18:30:00Z'))).toBe(true);
    expect(open(day, Date.parse('2026-12-30T18:30:00Z'))).toBe(false);
  });
});
