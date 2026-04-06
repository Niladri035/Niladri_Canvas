"use client";

import { useEffect, useState } from 'react'
import { motion, MotionValue } from 'framer-motion'

const stats = [
  { number: 87,  suffix: '%',  label: 'Visual Retention' },
  { number: 240, suffix: '+',  label: 'Commissions' },
  { number: 14,  suffix: '',   label: 'Exhibitions' },
  { number: 6,   suffix: 'yr', label: 'Of Practice' },
]

function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - x, 3)
}

function useCounter(target: number, delayMs: number) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    let req: number
    let startTime: number | null = null
    const duration = 800

    const timeout = setTimeout(() => {
      const step = (timestamp: number) => {
        if (!startTime) startTime = timestamp
        const elapsed = timestamp - startTime
        if (elapsed < duration) {
          setCount(Math.floor(target * easeOutCubic(elapsed / duration)))
          req = requestAnimationFrame(step)
        } else {
          setCount(target)
        }
      }
      req = requestAnimationFrame(step)
    }, delayMs)

    return () => {
      clearTimeout(timeout)
      cancelAnimationFrame(req)
    }
  }, [target, delayMs])

  return count
}

function StatItem({ stat, index }: { stat: typeof stats[0]; index: number }) {
  // First stat entrance at 1400ms via GSAP, staggered 160ms each.
  // Counter fires 800ms after each stat's own entrance.
  // delay = 1400 + index * 160 + 800 = 2200 + index * 160
  const count = useCounter(stat.number, 2200 + index * 160)

  return (
    // 'stat' class is targeted by GSAP — initial opacity:0, y:24 set inline
    <div
      className="stat flex flex-col items-center gap-2"
      style={{ opacity: 0, transform: 'translateY(24px)' }}
    >
      <div
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '2.4rem',
          fontVariantNumeric: 'tabular-nums',
          color: 'var(--linen)',
          lineHeight: 1,
          // Reserve max width so layout doesn't shift during counting
          minWidth: `${String(stat.number).length + stat.suffix.length}ch`,
          display: 'inline-flex',
          justifyContent: 'flex-end',
        }}
      >
        <span>{count}</span>
        <span>{stat.suffix}</span>
      </div>
      <div
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '0.65rem',
          letterSpacing: '0.18em',
          color: 'var(--ash)',
          textTransform: 'uppercase',
        }}
      >
        {stat.label}
      </div>
    </div>
  )
}

export default function StatsBar({ y }: { y: MotionValue<number> }) {
  return (
    <motion.div
      className="absolute bottom-8 w-full px-8 md:px-12 z-20"
      style={{ y }}
    >
      <div
        className="flex flex-wrap justify-center md:justify-between items-start gap-x-12 gap-y-16 md:gap-x-16"
        style={{
          borderTop: '1px solid var(--rust)',
          paddingTop: '5rem',
          maxWidth: '1100px',
          margin: '0 auto',
        }}
      >
        {stats.map((stat, i) => (
          <StatItem key={i} stat={stat} index={i} />
        ))}
      </div>
    </motion.div>
  )
}
