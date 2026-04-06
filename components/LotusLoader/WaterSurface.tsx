"use client";

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const WaterShaderMaterial = {
  uniforms: {
    uTime: { value: 0 },
    uOpenProgress: { value: 0 },
    uColor: { value: new THREE.Color('#050608') }, // Deep near-black cool water
    uGlowColor: { value: new THREE.Color('#281e50') }, // Deep indigo haze
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform float uOpenProgress;
    uniform vec3 uColor;
    uniform vec3 uGlowColor;
    varying vec2 vUv;

    void main() {
      vec2 uv = vUv - 0.5;
      float dist = length(uv);

      // Procedural ripple pattern centered on origin
      float rippleTime = uTime * 0.4;
      float frequency = 12.0;
      float speed = 1.0;
      
      // Amplitude increases as uOpenProgress grows (flower disturbing water)
      float amplitude = 0.008 * (0.2 + uOpenProgress * 0.8);
      float ripple = sin(dist * frequency - rippleTime * speed) * exp(-dist * 4.0);
      
      // Reflection shimering
      float reflectionIntensity = smoothstep(0.4, 0.0, dist);
      vec3 finalColor = mix(uColor, uGlowColor, reflectionIntensity * 0.4);

      // Add ripple light highlights
      finalColor += ripple * amplitude * 1.5;

      gl_FragColor = vec4(finalColor, 0.3); // Semi-transparent
    }
  `
}

export default function WaterSurface({ openProgress }: { openProgress: number }) {
  const matRef = useRef<THREE.ShaderMaterial>(null!)

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      ...WaterShaderMaterial,
      transparent: true,
      side: THREE.DoubleSide
    })
  }, [])

  useFrame((state) => {
    if (!matRef.current) return
    matRef.current.uniforms.uTime.value = state.clock.getElapsedTime()
    matRef.current.uniforms.uOpenProgress.value = openProgress
  })

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.6, 0]} receiveShadow>
      <planeGeometry args={[20, 20, 128, 128]} />
      <primitive object={material} ref={matRef} attach="material" />
    </mesh>
  )
}
