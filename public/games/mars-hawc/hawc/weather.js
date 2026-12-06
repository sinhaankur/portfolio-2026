// Field weathering for every hard-surface asset: Mars dust settles on upward faces and climbs from the feet, grime streaks run down vertical plates.
// Dust breaks up with object-space noise, so it stays put on the hull while the unit walks. Dust is matte and non-metallic.
import { THREE } from './lib.js?v=61';

const DUST = new THREE.Color(0.46, 0.25, 0.13);
const VS_PARS = 'varying vec3 vWxP; varying vec3 vWxN; varying vec3 vWxO;';
const VS = `
{ vec4 wxp = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
  wxp = instanceMatrix * wxp;
#endif
  vWxP = ( modelMatrix * wxp ).xyz;
  vWxN = normalize( ( vec4( transformedNormal, 0.0 ) * viewMatrix ).xyz );
  vWxO = position * length( modelMatrix[0].xyz ); }`;
const FS_PARS = `varying vec3 vWxP; varying vec3 vWxN; varying vec3 vWxO;
uniform vec3 uWxBase; uniform float uWxFoot; uniform float uWxAmt; uniform vec3 uWxDust;
float wxD = 0.0;
float wxH( vec3 p ) { p = fract( p * 0.3183099 + 0.1 ); p *= 17.0; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
float wxN( vec3 x ) { vec3 i = floor( x ), f = fract( x ); f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( mix( wxH( i ), wxH( i + vec3( 1, 0, 0 ) ), f.x ), mix( wxH( i + vec3( 0, 1, 0 ) ), wxH( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
              mix( mix( wxH( i + vec3( 0, 0, 1 ) ), wxH( i + vec3( 1, 0, 1 ) ), f.x ), mix( wxH( i + vec3( 0, 1, 1 ) ), wxH( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }`;
const FS_COL = `
{ vec3 o = vWxO; float n1 = wxN( o * 1.4 ), n2 = wxN( o * 5.3 + 7.0 ), n3 = wxN( vec3( o.x * 9.0, o.y * 0.55, o.z * 9.0 ) );
  float up = smoothstep( 0.3, 0.92, vWxN.y );
  float hy = vWxP.y - uWxBase.y;
  float foot = uWxFoot > 0.0 ? 1.0 - smoothstep( 0.0, uWxFoot, hy + ( n1 - 0.5 ) * uWxFoot * 0.7 ) : 0.0;
  float d = up * smoothstep( 0.45, 0.82, n1 * 0.65 + n2 * 0.5 ) * 0.6 + foot * foot * smoothstep( 0.25, 0.75, n2 * 0.7 + n1 * 0.4 ) * 0.75;
  float st = ( 1.0 - abs( vWxN.y ) ) * smoothstep( 0.6, 0.88, n3 );
  wxD = clamp( d * uWxAmt, 0.0, 0.7 );
  diffuseColor.rgb *= 1.0 - st * uWxAmt * 0.22;
  diffuseColor.rgb = mix( diffuseColor.rgb, uWxDust * ( 0.8 + 0.35 * n2 ), wxD ); }`;
const FS_RM = `
roughnessFactor = mix( roughnessFactor, 0.96, wxD );
metalnessFactor = mix( metalnessFactor, 0.0, wxD );`;

const ok = (m) => m && m.isMeshStandardMaterial && !m.transparent && !m.userData.noWeather && !m.userData.wx;
function wrap(src, U) {
  const m = src.clone(); m.userData = { ...src.userData, wx: true };
  const prev = src.onBeforeCompile, own = Object.prototype.hasOwnProperty.call(src, 'onBeforeCompile'), prevKey = src.customProgramCacheKey;
  m.onBeforeCompile = (sh, r) => {
    if (own) prev.call(m, sh, r);
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + VS_PARS).replace('#include <worldpos_vertex>', '#include <worldpos_vertex>' + VS);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + FS_PARS)
      .replace('#include <color_fragment>', '#include <color_fragment>' + FS_COL).replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>' + FS_RM);
  };
  const k = own ? prevKey.call(src) : '';
  m.customProgramCacheKey = () => k + '|wx1';
  return m;
}
// base: a live Vector3 (world feet position) or a static one; foot: dust band height in metres (0 = none); amt: overall strength.
export function weather(obj, { base = new THREE.Vector3(), foot = 2, amt = 1 } = {}) {
  const U = { uWxBase: { value: base }, uWxFoot: { value: foot }, uWxAmt: { value: amt }, uWxDust: { value: DUST } }, seen = new Map();
  obj.traverse((o) => {
    if (!o.isMesh || o.isPoints || o.userData.noWeather) return;
    const f = (x) => { if (!ok(x)) return x; if (!seen.has(x.uuid)) seen.set(x.uuid, wrap(x, U)); return seen.get(x.uuid); };
    o.material = Array.isArray(o.material) ? o.material.map(f) : f(o.material);
  });
  return U;
}
// Static structures: each top-level child gets its own ground line from its bounding box.
export function weatherEach(group, opts = {}) {
  const bb = new THREE.Box3();
  for (const c of group.children) { if (!c.isObject3D) continue; c.updateMatrixWorld(true); bb.setFromObject(c); if (!isFinite(bb.min.y)) continue; weather(c, { ...opts, base: new THREE.Vector3(0, bb.min.y, 0) }); }
}
