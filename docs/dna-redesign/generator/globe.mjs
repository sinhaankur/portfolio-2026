import fs from 'fs';
import { feature } from 'topojson-client';
import { geoOrthographic, geoPath, geoContains, geoDistance, geoInterpolate, geoGraticule10 } from 'd3-geo';
const topo = JSON.parse(fs.readFileSync('node_modules/world-atlas/land-50m.json'));
const land = feature(topo, topo.objects.land);
const S = 560, C = [60, 18];
const proj = geoOrthographic().scale(266).translate([S/2, S/2]).rotate([-C[0], -C[1]]).clipAngle(90).precision(0.3);
const path = geoPath(proj).digits(1);
const themes = {
  light: { sphere:'#efefe8', hi:'#f7f7f2', lo:'#e4e4dc', ring:'#c9c9c1', grat:'#dcdcd5', dot:'#2a2925', dotOp:0.62 },
  dark:  { sphere:'#121211', hi:'#1a1a18', lo:'#0c0c0b', ring:'#34342f', grat:'#1f1f1d', dot:'#f5f5f0', dotOp:0.55 },
};
const dots = [];
const step = 1.6;
for (let lat = -84; lat <= 84; lat += step) {
  const lstep = step / Math.max(0.15, Math.cos(lat * Math.PI/180));
  for (let lon = -180; lon < 180; lon += lstep) {
    const p = [lon, lat];
    const d = geoDistance(p, C);
    if (d > Math.PI/2 * 0.985) continue;
    if (!geoContains(land, p)) continue;
    const [x, y] = proj(p);
    const k = Math.cos(d);
    dots.push([x, y, 0.55 + 0.75*k, 0.35 + 0.65*k]);
  }
}
for (const [name, t] of Object.entries(themes)) {
  const dotsSvg = dots.map(([x,y,r,o]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r).toFixed(2)}" fill="${t.dot}" fill-opacity="${(o*t.dotOp).toFixed(2)}"/>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" width="${S}" height="${S}"><defs><radialGradient id="sh" cx="0.38" cy="0.32" r="0.75"><stop offset="0" stop-color="${t.hi}"/><stop offset="0.6" stop-color="${t.sphere}"/><stop offset="1" stop-color="${t.lo}"/></radialGradient></defs><circle cx="${S/2}" cy="${S/2}" r="266" fill="url(#sh)" stroke="${t.ring}" stroke-width="1"/><path d="${path(geoGraticule10())}" fill="none" stroke="${t.grat}" stroke-width="0.6"/>${dotsSvg}</svg>`;
  fs.writeFileSync(`../assets/globe-${name}.svg`, svg);
  console.log(name, svg.length, dots.length);
}
// overlay: routes + markers
const routes = [
  [[38, 8], [43, 13], [35, 31]],
  [[35, 31], [25, 42], [17, 48]],
  [[35, 31], [52, 37], [66, 40], [90, 42], [108, 35]],
  [[43, 13], [56, 22], [72, 21], [88, 22], [100, 8], [118, -6], [134, -20]],
];
const routePaths = routes.map(pts => {
  const coords = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const it = geoInterpolate(pts[i], pts[i+1]);
    for (let s = 0; s <= 8; s++) coords.push(it(s/8));
  }
  return path({type:'LineString', coordinates: coords});
});
const pt = p => { const [x,y] = proj(p); return [+(x).toFixed(1), +(y).toFixed(1), +(x/S*100).toFixed(2), +(y/S*100).toFixed(2)]; };
console.log(JSON.stringify({ routes: routePaths, origin: pt([38, 8]), lct: pt([19, 47]), herc2: pt([31, 46]), edar: pt([105, 35]), sahul: pt([134,-20]) }));
