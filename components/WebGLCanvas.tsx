"use client";

import { useRef, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import ShaderPlane from './ShaderPlane'

function FloatingParticleField({ scrollProgress }: { scrollProgress: React.MutableRefObject<number> }) {
  const pointsRef = useRef<THREE.Points>(null!)
  const count = 350

  const [positions, speeds] = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const spd = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 8
      pos[i * 3 + 1] = (Math.random() - 0.5) * 6
      pos[i * 3 + 2] = (Math.random() - 0.5) * 2
      spd[i] = 0.002 + Math.random() * 0.003
    }
    return [pos, spd]
  }, [])

  useFrame(() => {
    if (!pointsRef.current) return
    const positionsAttr = pointsRef.current.geometry.attributes.position
    const mult = 1.0 + scrollProgress.current * 2.0
    for (let i = 0; i < count; i++) {
      positionsAttr.array[i * 3 + 1] += speeds[i] * mult
      if (positionsAttr.array[i * 3 + 1] > 3) {
        positionsAttr.array[i * 3 + 1] = -3
      }
    }
    positionsAttr.needsUpdate = true
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial size={0.015} color="#6b6860" transparent opacity={0.6} />
    </points>
  )
}

const CinematicSphereMaterial = {
  uniforms: {
    uTime: { value: 0 },
    uColor: { value: new THREE.Color('#ede8df') },
    uRimColor: { value: new THREE.Color('#ffffff') },
    uFresnelPower: { value: 3.5 },
  },
  vertexShader: `
    varying vec3 vNormal;
    varying vec3 vViewVec;
    void main() {
      vNormal = normalize(normalMatrix * normal);
      vec4 worldPos = modelViewMatrix * vec4(position, 1.0);
      vViewVec = normalize(-worldPos.xyz);
      gl_Position = projectionMatrix * worldPos;
    }
  `,
  fragmentShader: `
    uniform vec3 uColor;
    uniform vec3 uRimColor;
    uniform float uFresnelPower;
    varying vec3 vNormal;
    varying vec3 vViewVec;
    void main() {
      float fresnel = pow(1.0 - dot(vNormal, vViewVec), uFresnelPower);
      // Dark core vs bright rim
      vec3 finalColor = mix(vec3(0.012), uColor, fresnel);
      gl_FragColor = vec4(finalColor, 1.0);
    }
  `
}

function CinematicSphere({ scrollProgress }: { scrollProgress: React.MutableRefObject<number> }) {
  const meshRef = useRef<THREE.Mesh>(null!)
  const matRef = useRef<THREE.ShaderMaterial>(null!)

  useFrame((state) => {
    if (!meshRef.current || !matRef.current) return
    const time = state.clock.getElapsedTime()

    // Subtle breathing animation
    matRef.current.uniforms.uTime.value = time
    meshRef.current.rotation.y = time * 0.12
    meshRef.current.rotation.x = time * 0.08

    const scale = 1.0 + scrollProgress.current * 0.15
    meshRef.current.scale.set(scale, scale, scale)
    meshRef.current.position.y = -1.2 * scrollProgress.current
    meshRef.current.position.x = 0 // Centered
  })

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[1.4, 128, 128]} />
      <shaderMaterial
        ref={matRef}
        args={[CinematicSphereMaterial]}
        transparent={false}
      />
    </mesh>
  )
}

function FloorGlow({ scrollProgress }: { scrollProgress: React.MutableRefObject<number> }) {
  const meshRef = useRef<THREE.Mesh>(null!)

  const floorMaterial = useMemo(() => ({
    uniforms: {
      uOpacity: { value: 0.35 }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uOpacity;
      void main() {
        float dist = distance(vUv, vec2(0.5));
        float mask = smoothstep(0.5, 0.2, dist);
        gl_FragColor = vec4(vec3(0.92, 0.91, 0.87), mask * uOpacity);
      }
    `
  }), [])

  useFrame(() => {
    if (!meshRef.current) return
    const s = scrollProgress.current
    meshRef.current.position.y = -2.0 - (1.2 * s) // stay below large sphere
    meshRef.current.position.x = 0 // Centered
    meshRef.current.scale.set(5, 5, 1) // cover more ground for larger sphere

    const mat = meshRef.current.material as THREE.ShaderMaterial
    if (mat) {
      mat.uniforms.uOpacity.value = 0.35 * (1.0 - s * 0.7)
    }
  })

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.0, 0]}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        args={[floorMaterial]}
        transparent
        depthWrite={false}
      />
    </mesh>
  )
}

function Rig() {
  const { gl } = useThree()
  useMemo(() => {
    gl.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  }, [gl])
  return null
}

export default function WebGLCanvas({ scrollProgress, mouse }: { scrollProgress: React.MutableRefObject<number>, mouse: React.MutableRefObject<number[]> }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 3], fov: 45 }}
      style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}
    >
      <ambientLight intensity={0.1} />
      <spotLight position={[2, 5, 2]} intensity={1.2} angle={0.2} penumbra={1} castShadow />
      <Rig />
      <ShaderPlane scrollProgress={scrollProgress} mouse={mouse} />
      <FloatingParticleField scrollProgress={scrollProgress} />
      <FloorGlow scrollProgress={scrollProgress} />
      <CinematicSphere scrollProgress={scrollProgress} />
    </Canvas>
  )
}
