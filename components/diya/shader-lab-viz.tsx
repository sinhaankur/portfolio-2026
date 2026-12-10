"use client"

// PHASE 2, lesson 1 — your first fragment shader.
//
// A shader is a tiny program that runs ONCE PER PIXEL, in parallel, on the GPU.
// This one draws a warm, animated glow — the seed of the "frost / glow / transition"
// passes the roadmap builds later. Read the GLSL below; every line is commented.
//
// The two shader types:
//   • VERTEX shader   — runs per vertex, decides WHERE geometry goes on screen.
//   • FRAGMENT shader — runs per pixel, decides its COLOR. (This lesson lives here.)
//
// We draw a single flat plane that fills the view, and let the fragment shader
// paint it. uniforms = values we pass in from JS (time, resolution, mouse);
// varyings = values the vertex shader hands to the fragment shader (here: uv,
// the 0→1 coordinate of each pixel across the plane).

import { useRef, useMemo } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import * as THREE from "three"

const vertexShader = /* glsl */ `
  // uv is a built-in attribute: each vertex's 0..1 texture coordinate.
  // We pass it to the fragment shader as a varying so every pixel knows where
  // it is on the plane (vUv.x and vUv.y both range 0..1).
  varying vec2 vUv;
  void main() {
    vUv = uv;
    // position is the vertex's local position. These matrices place it on screen.
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  precision highp float;
  varying vec2 vUv;          // 0..1 across the plane, from the vertex shader
  uniform float uTime;       // seconds, passed from JS every frame
  uniform vec2  uMouse;      // mouse in 0..1, passed from JS

  void main() {
    // center the coords so (0,0) is the middle of the plane
    vec2 p = vUv - 0.5;

    // distance from the glow center (follows the mouse)
    float d = distance(vUv, uMouse);

    // a soft radial falloff: bright in the middle, fading out.
    // smoothstep(edge0, edge1, x) ramps 0→1 between the edges — the shader
    // workhorse for soft masks.
    float glow = smoothstep(0.45, 0.0, d);

    // make it breathe with time (sin oscillates -1..1; map to 0.6..1.0)
    float pulse = 0.6 + 0.4 * (0.5 + 0.5 * sin(uTime * 1.5));
    glow *= pulse;

    // a warm diya palette: deep ember → marigold → near-white core
    vec3 ember    = vec3(0.35, 0.08, 0.02);
    vec3 marigold = vec3(1.0, 0.65, 0.18);
    vec3 core     = vec3(1.0, 0.95, 0.8);
    vec3 col = mix(ember, marigold, glow);
    col = mix(col, core, smoothstep(0.7, 1.0, glow));

    // a faint vignette so the edges sink into the dark
    col *= smoothstep(1.1, 0.2, length(p));

    gl_FragColor = vec4(col, 1.0);
  }
`

function ShaderPlane() {
  const mat = useRef<THREE.ShaderMaterial>(null)
  // uniforms object — the bridge from JS to the shader. We mutate .value each frame.
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    }),
    [],
  )
  useFrame((state) => {
    if (mat.current) {
      mat.current.uniforms.uTime.value = state.clock.elapsedTime
      // pointer is -1..1; convert to 0..1 for the shader
      mat.current.uniforms.uMouse.value.set(
        state.pointer.x * 0.5 + 0.5,
        state.pointer.y * 0.5 + 0.5,
      )
    }
  })
  return (
    <mesh>
      {/* a 2x2 plane; the camera is set so it fills the frame */}
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={mat}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
      />
    </mesh>
  )
}

export function ShaderLabViz() {
  return (
    <div className="relative aspect-square sm:aspect-[16/9] w-full overflow-hidden rounded-2xl border border-border bg-black">
      {/* orthographic-ish: a camera that makes the 2x2 plane fill the view */}
      <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 1], fov: 90 }}>
        <ShaderPlane />
      </Canvas>
      <div className="pointer-events-none absolute bottom-3 left-0 right-0 text-center">
        <span className="font-mono text-[10px] uppercase tracking-widest text-white/35">
          move your mouse — the glow follows (a fragment shader, 1 program per pixel)
        </span>
      </div>
    </div>
  )
}
