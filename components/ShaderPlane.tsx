"use client";

import { useFrame } from '@react-three/fiber'
import { useRef, useMemo } from 'react'
import * as THREE from 'three'
import distortionVert from '@/shaders/distortion.vert'
import distortionFrag from '@/shaders/distortion.frag'

export default function ShaderPlane({
  scrollProgress,
  mouse,
}: {
  scrollProgress: React.MutableRefObject<number>
  mouse: React.MutableRefObject<number[]>
}) {
  const meshRef = useRef<THREE.Mesh>(null!)

  const uniforms = useMemo(
    () => ({
      uTime:           { value: 0 },
      uScrollProgress: { value: 0 },
      uMouse:          { value: new THREE.Vector2(0.5, 0.5) },
      uColorA:         { value: new THREE.Color(0.929, 0.910, 0.875) }, // --linen
      uColorB:         { value: new THREE.Color(0.769, 0.384, 0.176) }, // --rust
      uColorVoid:      { value: new THREE.Color(0.031, 0.031, 0.027) }, // --void
    }),
    []
  )

  useFrame(({ clock }) => {
    if (!meshRef.current) return
    const mat = meshRef.current.material as THREE.ShaderMaterial
    mat.uniforms.uTime.value = clock.getElapsedTime()
    mat.uniforms.uScrollProgress.value = scrollProgress.current
    mat.uniforms.uMouse.value.set(mouse.current[0], mouse.current[1])
  })

  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[6, 4, 64, 64]} />
      <shaderMaterial
        vertexShader={distortionVert}
        fragmentShader={distortionFrag}
        uniforms={uniforms}
        transparent={false}
        depthWrite={false}
      />
    </mesh>
  )
}
