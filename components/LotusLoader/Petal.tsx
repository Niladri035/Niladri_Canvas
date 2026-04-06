"use client";

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const PetalShaderMaterial = {
  uniforms: {
    uTime: { value: 0 },
    uOpenProgress: { value: 0 },
    uPetalIndex: { value: 0 },
    uLayerIndex: { value: 0 },
  },
  vertexShader: `
    uniform float uOpenProgress;
    uniform float uPetalIndex;
    uniform float uLayerIndex;
    uniform float uTime;

    varying vec2 vUv;
    varying vec3 vNormal;
    varying float vVein;

    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);

      vec3 pos = position;

      // Tip-lead uncurling logic: vUv.y=1.0 leads, vUv.y=0.0 follows
      float tipLead = pow(vUv.y, 0.6);
      float effectiveProgress = mix(uOpenProgress * 0.4, uOpenProgress, tipLead);

      // Rotation hinge at petal base (-1.4 rad closed -> 0.0 rad open)
      float openAngle = mix(-1.4, 0.0, effectiveProgress);

      // Outer petals droop slightly past horizontal at full open
      float layerDroop = (uLayerIndex == 0.0) ? 0.15 : 0.0;
      openAngle -= layerDroop * uOpenProgress;

      // Manual rotation around X-axis at base pivot (-0.9)
      float pivotY = -0.9;
      pos.y -= pivotY;
      float cosA = cos(openAngle);
      float sinA = sin(openAngle);
      float newY = pos.y * cosA - pos.z * sinA;
      float newZ = pos.y * sinA + pos.z * cosA;
      pos.y = newY + pivotY;
      pos.z = newZ;

      // Organic subtle wobble
      float wobble = sin(uTime * 1.2 + uPetalIndex * 0.8) * 0.008 * uOpenProgress;
      pos.z += wobble;

      // Longitudinal Veining displacement
      float veinPattern = abs(sin(vUv.x * 12.0)) * 0.012;
      pos += normal * veinPattern * uOpenProgress;
      vVein = veinPattern;

      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  fragmentShader: `
    uniform float uOpenProgress;
    uniform float uLayerIndex;
    uniform float uTime;
    uniform float uPetalIndex;

    varying vec2 vUv;
    varying vec3 vNormal;
    varying float vVein;

    void main() {
      // Dawn-pink gradient colors
      vec3 outerBase  = vec3(0.910, 0.322, 0.478); // #e8527a
      vec3 outerTip   = vec3(0.992, 0.941, 0.957); // #fdf0f4
      vec3 innerBase  = vec3(0.988, 0.910, 0.941); // #fce8f0
      vec3 innerTip   = vec3(1.0,   1.0,   1.0  );

      float t = uLayerIndex / 2.0;
      vec3 baseColor = mix(outerBase, innerBase, t);
      vec3 tipColor  = mix(outerTip,  innerTip,  t);

      vec3 color = mix(baseColor, tipColor, pow(vUv.y, 0.7));

      // Translucency: tip is thinner
      float alpha = mix(0.95, 0.55, pow(vUv.y, 1.4));
      if (uLayerIndex == 2.0) alpha *= 0.75; // inner petals most translucent

      // Subtle vein deepening
      color -= vVein * 0.08;

      // Subsurface scattering edges (warm glow)
      float edgeGlow = 1.0 - abs(vUv.x - 0.5) * 2.0;
      color += vec3(0.06, 0.01, 0.02) * pow(edgeGlow, 3.0) * uOpenProgress;

      // Wet specular sheen
      vec3 lightDir = normalize(vec3(0.3, 1.0, 0.5));
      float spec = pow(max(dot(normalize(vNormal), lightDir), 0.0), 32.0);
      color += vec3(1.0) * spec * 0.18;

      // Per-petal tremor flicker
      float flicker = sin(uTime * 3.0 + uPetalIndex) * 0.004;
      alpha += flicker * uOpenProgress;

      gl_FragColor = vec4(color, alpha);
    }
  `
}

interface PetalProps {
  index: number;
  layer: number;
  rotation: number;
  openProgress: number;
}

export default function Petal({ index, layer, rotation, openProgress }: PetalProps) {
  const meshRef = useRef<THREE.Mesh>(null!)
  const matRef = useRef<THREE.ShaderMaterial>(null!)
  
  // Custom teardrop petal geometry
  const petalGeometry = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(0, -0.9) // Base
    shape.bezierCurveTo(0.4, -0.6, 0.7, 0.2, 0, 1.0) // Tip
    shape.bezierCurveTo(-0.7, 0.2, -0.4, -0.6, 0, -0.9)
    
    // Extrude slightly for volume or just use a Shape with thickness via DobuleSide
    const geometry = new THREE.ShapeGeometry(shape, 32)
    return geometry
  }, [])

  const material = useMemo(() => {
    const mat = new THREE.ShaderMaterial({
      ...PetalShaderMaterial,
      transparent: true,
      side: THREE.DoubleSide,
      uniforms: THREE.UniformsUtils.clone(PetalShaderMaterial.uniforms)
    })
    mat.uniforms.uPetalIndex.value = index
    mat.uniforms.uLayerIndex.value = layer
    return mat
  }, [index, layer])

  useFrame((state) => {
    if (!matRef.current) return
    matRef.current.uniforms.uTime.value = state.clock.getElapsedTime()
    matRef.current.uniforms.uOpenProgress.value = openProgress
  })

  return (
    <mesh 
      ref={meshRef} 
      geometry={petalGeometry} 
      rotation={[0, rotation, 0]}
      castShadow
    >
      <primitive object={material} ref={matRef} attach="material" />
    </mesh>
  )
}
