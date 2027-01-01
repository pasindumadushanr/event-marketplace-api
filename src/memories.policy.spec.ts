import { acceptsSize, configure, defaults, open, visible } from './memories.policy';
it('accepts exactly 15 MB photos and 100 MB videos but not an extra byte',()=>{
  expect(acceptsSize(30*1048576,false,'Premium')).toBe(true);
  for(const video of [false,true]){
    const bytes=(video?100:15)*1048576;
    expect(acceptsSize(0,video)).toBe(false);
    expect(acceptsSize(bytes,video)).toBe(true);
    expect(acceptsSize(bytes+1,video)).toBe(false);
  }
});
describe('Memory privacy', () => {
  it('only lets staff publish or reorder photos already in this story', () => {
    const current = {...defaults,story:['a','b']};
    for(const change of [{story:['a']},{storyLive:true}])
      expect(()=>configure(current,change,false)).toThrow();
    for(const story of [['a','a'],['guest'],[null],{}])
      expect(()=>configure(current,{story},true)).toThrow();
    const live=configure(current,{story:['b','a'],storyLive:true},true);
    expect(live.story).toEqual(['b','a']);
    expect(live.storyLive).toBe(true);
    expect(configure(live,{story:[]},true).storyLive).toBe(false);
  });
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
