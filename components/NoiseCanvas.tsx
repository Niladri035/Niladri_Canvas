"use client";

import { useEffect, useRef } from 'react'

export default function NoiseCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    
    const update = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight

      const imageData = ctx.createImageData(canvas.width, canvas.height)
      for (let i = 0; i < imageData.data.length; i += 4) {
        const val = Math.random() * 255
        imageData.data[i] = imageData.data[i + 1] = imageData.data[i + 2] = val
        imageData.data[i + 3] = 255
      }
      ctx.putImageData(imageData, 0, 0)
    }

    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  return (
    <canvas 
      ref={canvasRef} 
      id="noise" 
      style={{
        position: 'fixed',
        inset: 0,
        opacity: 0.035,
        pointerEvents: 'none',
        zIndex: 1,
        mixBlendMode: 'overlay',
      }}
    />
  )
}
