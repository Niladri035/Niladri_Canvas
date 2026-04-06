"use client";

import { useMemo, useRef, useState, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { gsap } from 'gsap'
import Petal from './Petal'

interface LotusFlowerProps {
  progress: {
    outer: number;
    middle: number;
    inner: number;
    stamens: number;
  };
}

export default function LotusFlower({ progress }: LotusFlowerProps) {
  const stamensRef = useRef<THREE.Group>(null!)
  const stigmaRef = useRef<THREE.Mesh>(null!)

  const layout = useMemo(() => {
    return {
      outer: [...Array(12)].map((_, i) => ({ rotation: (i / 12) * Math.PI * 2, radius: 0.8 })),
      middle: [...Array(9)].map((_, i) => ({ rotation: (i / 9) * Math.PI * 2 + 0.2, radius: 0.6 })),
      inner: [...Array(6)].map((_, i) => ({ rotation: (i / 6) * Math.PI * 2 + 0.4, radius: 0.4 })),
    }
  }, [])

  return (
    <group>
      {/* Outer petals (Layer 0) */}
      {layout.outer.map((p, i) => (
        <group key={`o-${i}`} rotation={[0, p.rotation, 0]} position={[Math.sin(p.rotation) * p.radius, 0, Math.cos(p.rotation) * p.radius]}>
           <Petal index={i} layer={0} rotation={0} openProgress={progress.outer} />
        </group>
      ))}

      {/* Middle petals (Layer 1) */}
      {layout.middle.map((p, i) => (
        <group key={`m-${i}`} rotation={[0, p.rotation, 0]} position={[Math.sin(p.rotation) * p.radius, 0.1, Math.cos(p.rotation) * p.radius]}>
           <Petal index={12 + i} layer={1} rotation={0} openProgress={progress.middle} />
        </group>
      ))}

      {/* Inner petals (Layer 2) */}
      {layout.inner.map((p, i) => (
        <group key={`in-${i}`} rotation={[0, p.rotation, 0]} position={[Math.sin(p.rotation) * p.radius, 0.2, Math.cos(p.rotation) * p.radius]}>
           <Petal index={21 + i} layer={2} rotation={0} openProgress={progress.inner} />
        </group>
      ))}

      {/* Center Stamens & Stigma */}
      <group ref={stamensRef} position={[0, 0.2, 0]} scale={[1, progress.stamens, 1]} visible={progress.inner > 0.4}>
         <mesh ref={stigmaRef}>
            <cylinderGeometry args={[0.2, 0.15, 0.1, 16]} />
            <meshStandardMaterial color="#fcd842" emissive="#fcd842" emissiveIntensity={0.4} />
         </mesh>
         {/* Simple filaments */}
         {[...Array(12)].map((_, i) => (
             <mesh key={`f-${i}`} rotation={[0, (i / 12) * Math.PI * 2, 0.2]} position={[0, 0.1, 0]}>
                <cylinderGeometry args={[0.005, 0.005, 0.3]} />
                <meshStandardMaterial color="#fcd842" />
             </mesh>
         ))}
      </group>

      {/* Center Fill Light */}
      <pointLight position={[0, 0.5, 0]} intensity={progress.stamens * 0.6} color="#f5c842" distance={4} />
    </group>
  )
}
