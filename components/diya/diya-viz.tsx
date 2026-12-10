"use client"

// The interactive 3D diya: loads the Draco-compressed GLB exported from Blender
// and lets you orbit it 360°. This is rung 1 of the WebGL-craft path — the real
// Blender → compressed-glTF → three.js pipeline, made live. See
// docs/webgl-craft-notes.md.

import { Suspense, useRef } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import {
  OrbitControls,
  useGLTF,
  ContactShadows,
  Html,
} from "@react-three/drei"
import type { Group } from "three"

const MODEL = "/models/diya.glb"

// Point drei's GLTF loader at the Draco decoder vendored in public/draco/ so the
// compressed mesh loads with no external CDN (offline-safe, matches the house rule).
useGLTF.preload(MODEL, "/draco/")

function DiyaModel() {
  const { scene } = useGLTF(MODEL, "/draco/")
  const ref = useRef<Group>(null)
  // a slow idle auto-spin so it feels alive before you grab it; OrbitControls
  // still take over the moment you drag.
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.z += dt * 0.15
  })
  // the model was authored +Z up (Blender); drei imports +Y up, so it already
  // sits upright. Center + scale to frame nicely.
  return (
    <group ref={ref}>
      <primitive object={scene} scale={0.42} position={[0, -0.2, 0]} />
    </group>
  )
}

export function DiyaViz() {
  return (
    <div className="relative w-full aspect-square sm:aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-gradient-to-b from-[#120a05] to-[#05040a]">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [3.2, 1.6, 3.2], fov: 42 }}
        gl={{ antialias: true }}
      >
        {/* warm key + cool rim, like the Blender 3-point setup */}
        <ambientLight intensity={0.25} />
        <directionalLight position={[4, 6, 3]} intensity={2.2} color={"#ffe0b0"} />
        <directionalLight position={[-4, 3, -4]} intensity={0.8} color={"#bcd0ff"} />
        {/* the flame casts a warm point glow */}
        <pointLight position={[0, 0.9, 0]} intensity={6} distance={6} color={"#ff8a3d"} />

        <Suspense
          fallback={
            <Html center>
              <span className="font-mono text-[11px] tracking-widest uppercase text-white/40">
                lighting the diya…
              </span>
            </Html>
          }
        >
          <DiyaModel />
          <ContactShadows
            position={[0, -0.55, 0]}
            opacity={0.5}
            scale={6}
            blur={2.6}
            far={2}
            color={"#000000"}
          />
          {/* no <Environment> HDR — it fetches from a CDN; we light fully with the
              local lights above so the scene is self-contained (house rule). */}
        </Suspense>

        <OrbitControls
          enablePan={false}
          minDistance={2.4}
          maxDistance={7}
          minPolarAngle={0.3}
          maxPolarAngle={Math.PI / 2 + 0.2}
          autoRotate={false}
          enableDamping
          dampingFactor={0.08}
        />
      </Canvas>

      <div className="pointer-events-none absolute bottom-3 left-0 right-0 text-center">
        <span className="font-mono text-[10px] uppercase tracking-widest text-white/35">
          drag to rotate · scroll to zoom
        </span>
      </div>
    </div>
  )
}
