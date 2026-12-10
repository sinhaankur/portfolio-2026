"use client"

// PHASE 1 of the WebGL roadmap — the scroll-driven camera journey, "igloo.inc's
// backbone." The lesson here, in order:
//   1. a Canvas with drei <ScrollControls> gives us a scroll value 0→1
//   2. useScroll().offset reads that value every frame INSIDE the 3D scene
//   3. we move the camera along a path by that value (here: a simple eased
//      interpolation between waypoints; the roadmap's next step is a real
//      CatmullRomCurve3 — noted inline so you can swap it in)
//   4. objects (the diya) sit in the world; scrolling flies the camera past them
// Lenis smooth-scroll is wired by <ScrollControls damping>, so this IS the
// smooth, damped journey the roadmap describes.

import { Suspense, useRef } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import {
  ScrollControls,
  useScroll,
  useGLTF,
  ContactShadows,
  Html,
  Stars,
} from "@react-three/drei"
import * as THREE from "three"

const MODEL = "/models/diya.glb"
useGLTF.preload(MODEL, "/draco/")

// The diya, placed in the world. Slowly turns on its own.
function Diya({ position }: { position: [number, number, number] }) {
  const { scene } = useGLTF(MODEL, "/draco/")
  const ref = useRef<THREE.Group>(null)
  // clone so we can place more than one copy down the journey
  const obj = scene.clone()
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.z += dt * 0.2
  })
  return (
    <group ref={ref} position={position}>
      <primitive object={obj} scale={0.5} />
      <pointLight position={[0, 0.5, 0]} intensity={5} distance={5} color="#ff8a3d" />
    </group>
  )
}

// --- the camera rig: reads scroll (0→1) and moves the camera along a SPLINE ---
// Upgrade from straight waypoints → a CatmullRomCurve3 (the roadmap's Phase-1
// technique). The curve smoothly threads a set of control points, so the camera
// BANKS through curves between the diyas instead of snapping point-to-point.
// We build two curves: one for the camera position, one for its look-at target.
const CAM_PATH = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(0, 1.2, 5),
    new THREE.Vector3(2.2, 1.0, 0),
    new THREE.Vector3(-1.8, 1.6, -6),
    new THREE.Vector3(1.4, 1.1, -11),
    new THREE.Vector3(0, 1.5, -14),
  ],
  false,
  "catmullrom",
  0.5,
)
const LOOK_PATH = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0, -4),
    new THREE.Vector3(0, 0, -8),
    new THREE.Vector3(0, 0, -12),
    new THREE.Vector3(0, 0, -16),
  ],
  false,
  "catmullrom",
  0.5,
)

function CameraRig() {
  const scroll = useScroll()
  const look = useRef(new THREE.Vector3())
  const pos = useRef(new THREE.Vector3())
  useFrame((state) => {
    // clamp the scroll offset to [0,1] and read the point on each curve at that t
    const p = Math.min(Math.max(scroll.offset, 0), 1)
    CAM_PATH.getPointAt(p, pos.current)
    LOOK_PATH.getPointAt(p, look.current)
    state.camera.position.copy(pos.current)
    state.camera.lookAt(look.current)
  })
  return null
}

function Scene() {
  return (
    <>
      <ambientLight intensity={0.2} />
      <directionalLight position={[4, 6, 3]} intensity={1.6} color="#ffe0b0" />
      <Stars radius={60} depth={30} count={1500} factor={3} saturation={0} fade speed={0.5} />

      <Suspense
        fallback={
          <Html center>
            <span className="font-mono text-[11px] uppercase tracking-widest text-white/40">
              lighting the journey…
            </span>
          </Html>
        }
      >
        {/* three diyas down the -Z axis — the "placeholder objects" the roadmap uses */}
        <Diya position={[0, 0, 0]} />
        <Diya position={[0, 0, -8]} />
        <Diya position={[0, 0, -16]} />
        <ContactShadows position={[0, -0.6, 0]} opacity={0.4} scale={30} blur={2.5} far={3} />
      </Suspense>

      <CameraRig />
    </>
  )
}

export function DiyaJourneyViz() {
  return (
    <div className="relative h-[80vh] w-full overflow-hidden rounded-2xl border border-border bg-gradient-to-b from-[#0a0710] to-[#05040a]">
      <Canvas dpr={[1, 2]} camera={{ fov: 45, position: [0, 1.2, 4] }} gl={{ antialias: true }}>
        {/* pages = how many viewport-heights of scroll; damping = the smooth feel */}
        <ScrollControls pages={3} damping={0.25}>
          <Scene />
        </ScrollControls>
      </Canvas>

      <div className="pointer-events-none absolute left-0 right-0 top-4 text-center">
        <span className="font-mono text-[10px] uppercase tracking-widest text-white/35">
          scroll inside this frame — the camera travels the scene
        </span>
      </div>
    </div>
  )
}
