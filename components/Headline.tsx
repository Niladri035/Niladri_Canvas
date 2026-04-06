"use client";

import { motion, MotionValue } from 'framer-motion'

const headline = "NILADRI CANVAS"

export default function Headline({ spacing }: { spacing: MotionValue<number> }) {
  return (
    <motion.div
      // Framer Motion parent controls letterSpacing on scroll
      style={{
        letterSpacing: `calc(0.42em + ${spacing}vw)`,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        fontFamily: 'var(--font-serif)',
        fontWeight: 300,
        fontSize: 'clamp(2.4rem, 8vw, 7.5rem)',
        color: 'var(--linen)',
        userSelect: 'none',
        textAlign: 'center',
        lineHeight: 1.1,
      }}
    >
      {headline.split('').map((char, i) => (
        <motion.span
          key={i}
          className="letter"
          style={{
            display: 'inline-block',
            // GSAP owns the intro (y: -24→0, opacity: 0→1)
            // These are the INITIAL values — GSAP will animate them
            opacity: 0,
            y: -24,
            willChange: 'transform',
          }}
        >
          {char === ' ' ? '\u00A0' : char}
        </motion.span>
      ))}
    </motion.div>
  )
}
