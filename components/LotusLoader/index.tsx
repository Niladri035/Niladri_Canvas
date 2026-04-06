"use client";

import { useRef, useEffect, useState, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { motion, AnimatePresence } from 'framer-motion'
import { gsap } from 'gsap'
import * as THREE from 'three'
import LotusFlower from './LotusFlower'
import WaterSurface from './WaterSurface'
import Particles from './Particles'

function CameraRig() {
  const { camera } = useThree()
  
  useEffect(() => {
    // Phase 1: Camera starts at bud look-down position
    camera.position.set(0, 6, 4)
    camera.lookAt(0, 0, 0)

    // Phase 2: Slowly move to side-view over 2s
    gsap.to(camera.position, {
        x: 0,
        y: 3,
        z: 7,
        duration: 2,
        ease: 'power2.inOut'
    })
  }, [camera])

  return null
}

export default function LotusLoader({ onComplete }: { onComplete: () => void }) {
  const [isVisible, setIsVisible] = useState(true)
  const [showTypography, setShowTypography] = useState(false)
  const [progress, setProgress] = useState({ outer: 0, middle: 0, inner: 0, stamens: 0 })

  useEffect(() => {
    // GSAP Animation Sequence
    const tl = gsap.timeline({ defaults: { ease: 'power1.inOut' } })

    // Phase 2: Outer ring opens (1.8s)
    tl.to(progress, {
      outer: 1,
      duration: 1.8,
      onUpdate: () => setProgress({ ...progress })
    }, 0)

    // Phase 3: Middle ring opens (1.6s)
    tl.to(progress, {
      middle: 1,
      duration: 1.6,
      onUpdate: () => setProgress({ ...progress })
    }, 0.8)

    // Phase 4: Inner ring opens (1.2s)
    tl.to(progress, {
      inner: 1,
      duration: 1.2,
      onUpdate: () => setProgress({ ...progress })
    }, 1.6)

    // Phase 5: Stamens rise
    tl.to(progress, {
        stamens: 1,
        duration: 0.6,
        ease: 'expo.out',
        onUpdate: () => setProgress({ ...progress })
    }, 2.4)
    // Fade in typography after 500ms
    const timer1 = setTimeout(() => setShowTypography(true), 500)
    // Fade out typography at 2800ms
    const timer2 = setTimeout(() => setShowTypography(false), 2800)
    
    // Complete entire sequence at 4000ms
    const timer3 = setTimeout(() => {
        setIsVisible(false)
        setTimeout(onComplete, 900) // Dissolve buffer
    }, 4000)

    return () => {
      clearTimeout(timer1)
      clearTimeout(timer2)
      clearTimeout(timer3)
    }
  }, [onComplete])

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
           initial={{ opacity: 1 }}
           exit={{ opacity: 0, scale: 1.04, filter: 'blur(8px)' }}
           transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
           className="fixed inset-0 z-[100] bg-[#050608]"
        >
          <Canvas 
            camera={{ fov: 45 }}
            style={{ pointerEvents: 'none' }}
            shadows
          >
            {/* Ambient — cool blue-grey */}
            <ambientLight intensity={0.15} color="#c8d4e8" />

            {/* Key Dawn Light */}
            <directionalLight
              position={[2, 8, 4]}
              intensity={1.4}
              color="#fff4e0"
              castShadow
            />

            {/* Purple Rim Light */}
            <pointLight
              position={[0, -2, -6]}
              intensity={0.8}
              color="#a060ff"
              distance={12}
            />

            <CameraRig />
            
            {/* The Scene Components */}
            <LotusFlower progress={progress} />
            <WaterSurface openProgress={progress.outer} />
            <Particles openProgress={progress.inner} />
          </Canvas>

          {/* Typography Layer */}
          <div className="absolute inset-0 flex items-end justify-center pb-24 pointer-events-none">
            <AnimatePresence>
              {showTypography && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.6 }}
                  exit={{ opacity: 0 }}
                  className="text-[#ede8df] text-[0.9rem] tracking-[0.28em] font-light"
                  style={{ fontFamily: 'var(--font-cormorant)' }} 
                >
                  loading in silence
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
