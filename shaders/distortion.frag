uniform float uTime;
uniform float uScrollProgress;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorVoid;
varying vec2 vUv;
varying float vWave;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
}

void main() {
  float n1 = noise(vUv * 4.0 + uTime * 0.08);
  float n2 = noise(vUv * 8.0 - uTime * 0.05);
  float n  = n1 * 0.7 + n2 * 0.3;

  vec3 color = mix(uColorVoid, uColorA, n * 0.15);
  float rustMask = smoothstep(0.04, 0.09, vWave);
  color = mix(color, uColorB, rustMask * 0.6);

  float vignette = 1.0 - smoothstep(0.3, 1.0, length(vUv - 0.5) * 1.6);
  color *= vignette;

  float grayVal = dot(color, vec3(0.299, 0.587, 0.114));
  color = mix(color, vec3(grayVal), uScrollProgress * 0.5);

  gl_FragColor = vec4(color, 1.0);
}
