export interface Palette {
  tile: string; light: string; shade: string; far: string; short: string; short2: string; muscle: string;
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
.way{fill:none;stroke:${c.muscle};stroke-width:1.3;stroke-linecap:round}.tip{fill:none;stroke:${c.muscle};stroke-width:1.3;stroke-linecap:round;stroke-linejoin:round}
`.replace(/\n/g, '');
export const NOIR: Palette = { tile: '#0c0c0d', light: '#f3efe9', shade: '#a9a39b', far: '#6d6963', short: '#4a4744', short2: '#33312f', muscle: '#e4572e', steel: '#7b7a78', steelFar: '#4e4d4c', ring: '#a5a4a1', frame: '#3e3d3c', pad: '#2f2e2d', floor: '#2c2b2a', bar: '#c9c6c1', band: '#d9a441', ghost: 0.28 };
export const FIGURE_CSS = figureCss(NOIR);
