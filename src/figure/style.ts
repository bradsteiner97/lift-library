/** Colours of the drawings. Kept in one place because each card image carries its own copy. */
export interface Palette {
  tile: string; light: string; shade: string; far: string; short: string; short2: string; muscle: string; path: string;
  steel: string; steelFar: string; ring: string; frame: string; pad: string; floor: string; bar: string; band: string; ghost: number;
}
export const figureCss = (c: Palette) => `
.fig{display:block;width:100%;height:auto}
.gap path{fill:${c.tile};stroke:${c.tile};stroke-width:2;stroke-linejoin:round}
.near path{fill:url(#skin)}.far path{fill:${c.far}}.short path{fill:${c.short}}.short2 path{fill:${c.short2}}.m{fill:${c.muscle}}
.s1{stop-color:${c.light}}.s2{stop-color:${c.shade}}
.fr,.arm{fill:none;stroke:${c.frame};stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}.thin{stroke-width:2.4}
.pad{stroke:${c.pad};stroke-linecap:round}.cushion{fill:${c.pad}}.box{fill:${c.pad}}.floor{stroke:${c.floor};stroke-width:1}
.wt{fill:${c.steel}}.wt2{fill:${c.steelFar}}.wt-in{fill:none;stroke:${c.ring};stroke-width:1}
.hub{fill:${c.bar}}.big{stroke:${c.tile};stroke-width:1}.loop{fill:none;stroke:${c.steel};stroke-width:2.6;stroke-linejoin:round}
.bar{fill:none;stroke:${c.bar};stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}.fat{stroke-width:4}.slim{stroke-width:2}
.cab{stroke:${c.bar};stroke-width:.9}.rope{stroke:${c.bar};stroke-width:2.8;stroke-linecap:round}.ring{fill:none;stroke:${c.bar};stroke-width:2}
.band{stroke:${c.band};stroke-width:2.2;stroke-linecap:round}.gym-ball{fill:${c.pad}}
.pul{fill:${c.tile};stroke:${c.frame};stroke-width:2}.plate{fill:${c.steel}}.ghost{opacity:${c.ghost}}
.way{fill:none;stroke:${c.path};stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round}.halo{stroke:${c.tile};stroke-width:3.6}
`.replace(/\n/g, '');

/** The one accent on the site: `fill` for muscles and the chosen tab, `on` for text over it. */
const TEST = { volt: '#d4f53a', gold: '#dcb36a', ice: '#6fd3f5', red: '#d9706c' };
export const ACCENT = { fill: TEST[(process.env.ACC ?? 'volt') as keyof typeof TEST], on: '#0b1b3f' };
export const NAVY = '#0b1b3f';
const LIGHT: Palette = {
  tile: '#eceff4', light: '#1c356f', shade: '#0a1735', far: '#8e9bb8', short: '#5d6f98', short2: '#a9b4cb', muscle: ACCENT.fill, path: NAVY,
  steel: '#9aa6bf', steelFar: '#bcc5d6', ring: '#cfd6e3', frame: '#b3bdd0', pad: '#c5cddc', floor: '#c0c9d9', bar: '#43547c', band: '#c98a1b', ghost: 0.2,
};
export const FIGURE_CSS = figureCss(LIGHT);
