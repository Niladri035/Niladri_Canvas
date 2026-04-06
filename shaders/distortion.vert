uniform float uTime;
uniform float uScrollProgress;
uniform vec2 uMouse;
varying vec2 vUv;
varying float vWave;

void main() {
  vUv = uv;
  vec3 pos = position;

  float wave1 = sin(pos.x * 2.0 + uTime * 0.4) * 0.06;
  float wave2 = sin(pos.y * 3.0 + uTime * 0.3) * 0.04;
  float wave3 = sin((pos.x + pos.y) * 1.5 + uTime * 0.5) * 0.03;

  float mouseDist = length(uv - uMouse);
  float mouseWave = sin(mouseDist * 8.0 - uTime * 2.0) * 0.08 * (1.0 - smoothstep(0.0, 0.5, mouseDist));

  float scrollDamp = 1.0 - uScrollProgress * 0.6;
  pos.z += (wave1 + wave2 + wave3 + mouseWave) * scrollDamp;
  vWave = pos.z;

  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
