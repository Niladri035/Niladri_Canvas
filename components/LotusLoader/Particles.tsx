"use client";

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function Particles({ openProgress }: { openProgress: number }) {
  const pointsRef = useRef<THREE.Points>(null!)
  const count = 200

  const [positions, velocities, ages] = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const vel = new Float32Array(count * 3)
    const age = new Float32Array(count)

    for (let i = 0; i < count; i++) {
        // Initial state at center, but we'll manage their movement in useFrame
        pos[i * 3] = (Math.random() - 0.5) * 0.1
        pos[i * 3 + 1] = 0.2
        pos[i * 3 + 2] = (Math.random() - 0.5) * 0.1

        vel[i * 3] = (Math.random() - 0.5) * 0.008
        vel[i * 3 + 1] = 0.002 + Math.random() * 0.005
        vel[i * 3 + 2] = (Math.random() - 0.5) * 0.008

        age[i] = Math.random() // Start offset
    }
    return [pos, vel, age]
  }, [])

  useFrame((state, delta) => {
    if (!pointsRef.current || openProgress < 0.6) return
    const posAttr = pointsRef.current.geometry.attributes.position
    
    for (let i = 0; i < count; i++) {
        // Only emerge as inner petals open more
        const emergenceMult = Math.min(1.0, (openProgress - 0.6) * 2.5);
        if (emergenceMult <= 0) continue

        posAttr.array[i * 3]     += velocities[i * 3] * emergenceMult
        posAttr.array[i * 3 + 1] += velocities[i * 3 + 1] * emergenceMult
        posAttr.array[i * 3 + 2] += velocities[i * 3 + 2] * emergenceMult

        // Reset if too far/high (though they only drift once in prompt)
        if (posAttr.array[i * 3 + 1] > 4) {
            posAttr.array[i * 3 + 1] = 0.2
            posAttr.array[i * 3] = (Math.random() - 0.5) * 0.1
            posAttr.array[i * 3 + 2] = (Math.random() - 0.5) * 0.1
        }
    }
    posAttr.needsUpdate = true
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial 
        color="#f5e6c8"
        size={0.02}
        transparent
        opacity={0}
        blending={THREE.AdditiveBlending}
        sizeAttenuation={true}
        onBeforeCompile={(shader) => {
             // Custom opacity fade-in/out based on y and progress
             shader.uniforms.progress = { value: 0 }
             shader.fragmentShader = shader.fragmentShader.replace(
                'void main() {',
                'uniform float progress; void main() {'
             ).replace(
                'gl_FragColor = vec4( diffuse, opacity );',
                'gl_FragColor = vec4( diffuse, opacity * min(1.0, progress * 4.0));'
             )
        }}
      />
    </points>
  )
}
