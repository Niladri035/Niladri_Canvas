"use client";

import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { motion, useScroll, useSpring, useTransform, AnimatePresence } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import styles from '@/styles/hero.module.scss'
import Headline from './Headline'
import StatsBar from './StatsBar'
import CustomCursor from './CustomCursor'
import NoiseCanvas from './NoiseCanvas'
import LotusLoader from './LotusLoader/index'

gsap.registerPlugin(ScrollTrigger)

const WebGLCanvas = dynamic(() => import('@/components/WebGLCanvas'), { ssr: false })

export default function HeroSection() {
  const containerRef  = useRef<HTMLDivElement>(null)
  const heroRef       = useRef<HTMLElement>(null)
  const ruleRef       = useRef<HTMLDivElement>(null)
  const visualRef     = useRef<HTMLDivElement>(null)

  // Track hydration for safety
  const [mounted, setMounted] = useState(false)
  const [showLoader, setShowLoader] = useState(true)

  useEffect(() => { setMounted(true) }, [])

  // Normalized mouse position ref — fed into GLSL uMouse uniform
  const mouse = useRef([0.5, 0.5])
  // Scroll progress ref — fed into GLSL uScrollProgress uniform
  const scrollRef = useRef<number>(0)

  // ── Framer Motion scroll springs ────────────────────────────
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  })

  useEffect(() => {
    return scrollYProgress.on('change', (v) => { scrollRef.current = v })
  }, [scrollYProgress])

  const springCfg       = { stiffness: 60, damping: 20, mass: 0.8 }
  const blobY           = useSpring(useTransform(scrollYProgress, [0,1], [0, -80]),  springCfg)
  const blobScale       = useSpring(useTransform(scrollYProgress, [0,1], [1, 1.12]), springCfg)
  const blobRotation    = useSpring(useTransform(scrollYProgress, [0,1], [0, 2.5]),  springCfg)
  const headlineSpacing = useSpring(useTransform(scrollYProgress, [0,1], [0, 1.4]), springCfg)
  const headlineOpacity = useSpring(useTransform(scrollYProgress, [0,1], [1, 0.25]),    springCfg)
  const statsY          = useSpring(useTransform(scrollYProgress, [0,1], [0, -100]), springCfg)

  // ── GSAP Intro Timeline + ScrollTrigger pin ──────────────────
  useEffect(() => {
    // Only run intro when mounted AND once the lotus loader is done
    if (!mounted || showLoader || !containerRef.current || !heroRef.current) return

    // Limit callbacks for smoother performance
    ScrollTrigger.config({ limitCallbacks: true })

    const ctx = gsap.context((self) => {
      if (!self || !self.selector) return
      
      const tl = gsap.timeline({ 
        defaults: { ease: 'power2.out' },
        onComplete: () => {
          // Final measurement after intro sequences settle
          ScrollTrigger.refresh()
        }
      })

      // Act III — Letters drop & settle
      const letters = self.selector('.letter')
      if (letters.length > 0) {
        tl.to('.letter', {
          y: 0,
          opacity: 1,
          stagger: 0.055,
          duration: 0.7,
        }, 0.2)
      }

      // Act IV — Visual wipes open
      if (visualRef.current) {
        tl.to(visualRef.current, {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1.2,
          ease: 'expo.out',
        }, 0.5)
      }

      // Act V — Stats rise in
      const stats = self.selector('.stat')
      if (stats.length > 0) {
        tl.to('.stat', {
          y: 0,
          opacity: 1,
          stagger: 0.16,
          duration: 0.6,
        }, 1.0)
      }

      // ── ScrollTrigger pin ──
      ScrollTrigger.create({
        trigger: heroRef.current,
        start: 'top top',
        end: '+=250%',
        pin: true,
        scrub: 2,
      })
    }, containerRef.current)

    return () => {
      ctx.revert()
      ScrollTrigger.getAll().forEach(t => t.kill())
    }
  }, [mounted, showLoader])

  return (
    <div 
      ref={containerRef} 
      className={styles.scrollContainer}
      style={{ 
        visibility: mounted ? 'visible' : 'hidden' // Prevents initial FOUC (flash of unstyled content)
      }}
    >
      {/* ── Background Layer (Stable structure for hydration) ── */}
      <div className="absolute inset-0 pointer-events-none z-0">
        {mounted && (
          <>
            <NoiseCanvas />
            <WebGLCanvas scrollProgress={scrollRef} mouse={mouse} />
          </>
        )}
      </div>

      {/* ── Cursor Layer (Stable structure for hydration) ── */}
      <div className="pointer-events-none z-50">
        {mounted && <CustomCursor mouse={mouse} />}
      </div>

      {/* ── Foreground Layer (SSR Stable) ───────────────────────── */}
      <section ref={heroRef} className={styles.hero} style={{ position: 'relative', zIndex: 10 }}>
        
        <AnimatePresence>
          {showLoader && mounted && (
            <div className="fixed inset-0 z-[100]">
               <LotusLoader onComplete={() => setShowLoader(false)} />
            </div>
          )}
        </AnimatePresence>
        
        {/* Nav bar */}
        <nav
          className="absolute top-12 w-full px-12 flex justify-between items-center z-20"
          style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', letterSpacing: '0.12em', color: 'var(--linen)' }}
        >
          <span>NILADRI CANVAS</span>
          <span style={{ color: 'var(--ash)' }}>Est. 2019&nbsp;·&nbsp;Work&nbsp;·&nbsp;→</span>
        </nav>

        {/* Headline */}
        <motion.div
           style={{ opacity: headlineOpacity, zIndex: 5, position: 'relative' }}
        >
          <Headline spacing={headlineSpacing} />
        </motion.div>

        {/* Hero visual container */}
        <motion.div
           ref={visualRef}
           className={styles.heroVisual}
           style={{ y: blobY, scale: blobScale, rotate: blobRotation, zIndex: 1 }}
        />

        {/* Stats (contains the orange rule as its borderTop) */}
        <StatsBar y={statsY} />
      </section>
    </div>
  )
}
