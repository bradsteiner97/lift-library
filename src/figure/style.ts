/** Colours of the drawings. Kept in one place because each card image carries its own copy. */
export const FIGURE_CSS = `
.fig{display:block;width:100%;height:auto}
.o path{fill:#17191f;stroke:#17191f;stroke-width:3.4;stroke-linejoin:round}
.near path{fill:#fff}.far path{fill:#c9ced8}.short path{fill:#1d49c6}.short2 path{fill:#16389a}.hair{fill:#17191f}.m{fill:#e5252a}
.fr,.arm{fill:none;stroke:#a9b0bd;stroke-width:5;stroke-linecap:round;stroke-linejoin:round}.thin{stroke-width:3.5}.arm{stroke:#7d8594}
.pad{stroke:#1d49c6;stroke-linecap:round}.cushion{fill:#1d49c6;stroke:#17191f;stroke-width:1.6}.box{fill:#d6dae2;stroke:#a9b0bd;stroke-width:2}.floor{stroke:#a9b0bd;stroke-width:2}
.wt{fill:#4a505c;stroke:#17191f;stroke-width:1.6}.wt2{fill:#8e96a5;stroke:#17191f;stroke-width:1.6}.wt-in{fill:none;stroke:#8e96a5;stroke-width:1.6}
.hub{fill:#fff}.big{stroke:#17191f;stroke-width:2.4}.loop{fill:none;stroke:#17191f;stroke-width:3.6;stroke-linejoin:round}
.bar{fill:none;stroke:#17191f;stroke-width:3.6;stroke-linecap:round;stroke-linejoin:round}.fat{stroke-width:6}.slim{stroke-width:2.6}
.cab{stroke:#17191f;stroke-width:1.6}.rope{stroke:#17191f;stroke-width:4;stroke-linecap:round}.ring{fill:none;stroke:#17191f;stroke-width:2.8}
.band{stroke:#e08a00;stroke-width:3.4;stroke-linecap:round}.gym-ball{fill:#b9cbff;stroke:#17191f;stroke-width:1.8}
.pul{fill:#fff;stroke:#17191f;stroke-width:3}.plate{fill:#4a505c}.ghost{opacity:.26}
.way{fill:none;stroke:#e5252a;stroke-width:2.8;stroke-dasharray:.1 6;stroke-linecap:round}.tip{fill:#e5252a}
`.replace(/\n/g, '');
