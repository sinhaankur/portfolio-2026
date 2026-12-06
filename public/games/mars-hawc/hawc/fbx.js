// Authored FBX models from uploads: Hawk (HAWC) and the space fighter. Normalised: metres, feet/belly at y=0, centred, facing +Z.
import { THREE } from './lib.js?v=61';
import { FBXLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/FBXLoader.js/+esm';

const url = (p) => new URL('../assets/models/' + p, import.meta.url).href;
const tl = new THREE.TextureLoader(), texC = new Map();
const tex = (p, srgb) => { if (!texC.has(p)) { const t = tl.load(url(p)); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; texC.set(p, t); } return texC.get(p); };

const SETS = {
  hawk: { file: 'hawk/hawk.fbx', size: { height: 7.6 }, yaw: 0,
    mat: () => new THREE.MeshStandardMaterial({ map: tex('hawk/D.png', true), normalMap: tex('hawk/N.png'), emissiveMap: tex('hawk/E.png', true), emissive: 0xffffff, emissiveIntensity: 1, roughness: 0.58, metalness: 0.35 }) },
  fighter: { file: 'fighter/fighter.fbx', size: { length: 16 }, yaw: 0, lift: 1.6,
    mat: (name) => /gun/i.test(name)
      ? new THREE.MeshStandardMaterial({ map: tex('fighter/gun_C.png', true), normalMap: tex('fighter/gun_N.png'), roughnessMap: tex('fighter/gun_R.png'), metalnessMap: tex('fighter/gun_M.png'), roughness: 1, metalness: 1 })
      : new THREE.MeshStandardMaterial({ map: tex('fighter/body_C.png', true), normalMap: tex('fighter/body_N.png'), roughnessMap: tex('fighter/body_R.png'), emissiveMap: tex('fighter/body_E.png', true), emissive: 0xffffff, emissiveIntensity: 1, roughness: 1, metalness: 0.45 }) },
};
const cache = new Map();
export const FBX_INFO = {};
export function loadFbx(kind) {
  if (!cache.has(kind)) cache.set(kind, new FBXLoader().loadAsync(url(SETS[kind].file)).then((raw) => {
    const S = SETS[kind], mats = new Map();
    raw.traverse((o) => { if (!o.isMesh) return; const conv = (m) => { const k = m?.name || ''; if (!mats.has(k)) mats.set(k, S.mat(k)); return mats.get(k); };
      o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material); o.castShadow = o.receiveShadow = true; });
    raw.rotation.y = S.yaw; raw.updateMatrixWorld(true);
    let bb = new THREE.Box3().setFromObject(raw), sz = bb.getSize(new THREE.Vector3());
    const k = S.size.height ? S.size.height / sz.y : S.size.length / Math.max(sz.x, sz.z);
    raw.scale.multiplyScalar(k); raw.updateMatrixWorld(true);
    bb = new THREE.Box3().setFromObject(raw); const c = bb.getCenter(new THREE.Vector3());
    raw.position.x -= c.x; raw.position.z -= c.z; raw.position.y -= bb.min.y - (S.lift || 0);
    const root = new THREE.Group(); root.add(raw); root.updateMatrixWorld(true);
    // The piston covers are skinned to look-alike bones; at bind pose they can be plain meshes on the thigh, which clones cleanly.
    const sk = []; root.traverse((o) => { if (o.isSkinnedMesh) sk.push(o); });
    for (const s of sk) { const m = new THREE.Mesh(s.geometry, s.material); m.name = s.name; m.castShadow = m.receiveShadow = true; m.applyMatrix4(s.matrixWorld);
      const host = root.getObjectByName(/right/i.test(s.name) ? 'Hawkright_thigh' : 'hawkleft_thigh') || root; host.attach(m); s.parent.remove(s); }
    root.updateMatrixWorld(true);
    bb = new THREE.Box3().setFromObject(root); FBX_INFO[kind] = { size: bb.getSize(new THREE.Vector3()), meshes: [...mats.keys()] };
    return root;
  }));
  return cache.get(kind).then((r) => r.clone(true));
}
