"use client";

import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import styles from '@/styles/hero.module.scss'

export default function CustomCursor({ mouse }: { mouse: React.MutableRefObject<number[]> }) {
  const cursorRef = useRef<HTMLDivElement>(null)
  const [hoverState, setHoverState] = useState<'default' | 'text' | 'visual'>('default')

  useEffect(() => {
    let mouseX = window.innerWidth / 2
    let mouseY = window.innerHeight / 2
    let heroCurrentX = 0
    let heroCurrentY = 0
    let currentX = window.innerWidth / 2
    let currentY = window.innerHeight / 2
    let req: number

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX
      mouseY = e.clientY
      mouse.current = [e.clientX / window.innerWidth, e.clientY / window.innerHeight]
    }

    const loop = () => {
      // Cursor lerp (0.12)
      currentX += (mouseX - currentX) * 0.12
      currentY += (mouseY - currentY) * 0.12
      gsap.set(cursorRef.current, { x: currentX, y: currentY })

      // Parallax .hero-visual (±16px mapped to ±8px or directly)
      const parallaxTargetX = (mouseX / window.innerWidth - 0.5) * 16
      const parallaxTargetY = (mouseY / window.innerHeight - 0.5) * 16
      heroCurrentX += (parallaxTargetX - heroCurrentX) * 0.08
      heroCurrentY += (parallaxTargetY - heroCurrentY) * 0.08
      gsap.set(`.${styles.heroVisual}`, { x: heroCurrentX, y: heroCurrentY })

      req = requestAnimationFrame(loop)
    }

    window.addEventListener('mousemove', onMouseMove)
    req = requestAnimationFrame(loop)

    return () => {
      window.removeEventListener('mousemove', onMouseMove)
      cancelAnimationFrame(req)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (target.closest('.letter')) {
        setHoverState('text')
      } else if (target.closest(`.${styles.heroVisual}`)) {
        setHoverState('visual')
      } else {
        setHoverState('default')
      }
    }
    window.addEventListener('mouseover', handleMouseOver)
    return () => window.removeEventListener('mouseover', handleMouseOver)
  }, [])

  return (
    <div
      ref={cursorRef}
      className={`${styles.customCursor} ${
        hoverState === 'text' ? styles.textHover : hoverState === 'visual' ? styles.visualHover : ''
      }`}
    />
  )
}
