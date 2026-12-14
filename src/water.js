import * as THREE from 'three';

const EMPTY_WAVE_TEXTURE = (() => {
  const texture = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, THREE.RGBAFormat, THREE.UnsignedByteType);
  texture.minFilter = THREE.NearestFilter;
  texture.magFilter = THREE.NearestFilter;
  texture.colorSpace = THREE.NoColorSpace;
  texture.needsUpdate = true;
  return texture;
})();

const VS = `
varying vec2 vUv;
varying vec3 vWorld;
varying vec2 vWaveUv;
uniform sampler2D uWaveMap;
uniform float uTime;
uniform float uCalm;
uniform vec2 uWaveCenter;
uniform vec2 uWaveSize;
uniform float uWaveEnabled;
uniform float uWaveDisplacement;
void main() {
  vUv = uv;
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  vWaveUv = (worldPosition.xz - uWaveCenter) / max(uWaveSize, vec2(0.001)) + 0.5;
  vec2 sampleUv = clamp(vWaveUv, vec2(0.001), vec2(0.999));
  float waveHeight = texture2D(uWaveMap, sampleUv).r * uWaveEnabled;
  float streamWaveA = sin(vUv.y * 15.0 - uTime * 2.7 + sin(vUv.x * 8.0) * 0.65);
  float streamWaveB = sin(vUv.y * 27.0 - uTime * 3.8 + vUv.x * 4.0);
  float streamDisplacement = (streamWaveA * 0.018 + streamWaveB * 0.006) * (1.0 - uCalm);
  worldPosition.y += waveHeight * uWaveDisplacement + streamDisplacement;
  vWorld = worldPosition.xyz;
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}`;

const FS = `
varying vec2 vUv;
varying vec3 vWorld;
varying vec2 vWaveUv;
uniform float uTime;
uniform float uDay;
uniform float uCalm;
uniform vec3 uSky;
uniform vec3 uCam;
uniform float uWind;
uniform float uFlowSpeed;
uniform vec2 uFlowDirection;
uniform float uFlowStrength;
uniform float uClarity;
uniform samplerCube uEnvMap;
uniform float uEnvEnabled;
uniform float uEnvStrength;
uniform sampler2D uWaveMap;
uniform vec2 uWaveTexel;
uniform vec2 uWaveWorldTexel;
uniform float uWaveEnabled;
uniform float uWaveDisplacement;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

void main() {
  float edge = uCalm > 0.5 ? vUv.x : abs(vUv.x - 0.5) * 2.0;
  float depth = 1.0 - edge;
  vec2 worldXZ = vWorld.xz;
  vec2 flow = uCalm > 0.5 ? vec2(uTime * 0.018, uTime * 0.012) : uFlowDirection * uTime * uFlowSpeed;
  vec2 patternUv = uCalm > 0.5 ? worldXZ * 0.72 + flow : vec2(vUv.x * 2.8, vUv.y * 1.15) + flow;

  vec2 waveUv = clamp(vWaveUv, vec2(0.001), vec2(0.999));
  float hL = texture2D(uWaveMap, clamp(waveUv - vec2(uWaveTexel.x, 0.0), vec2(0.001), vec2(0.999))).r;
  float hR = texture2D(uWaveMap, clamp(waveUv + vec2(uWaveTexel.x, 0.0), vec2(0.001), vec2(0.999))).r;
  float hD = texture2D(uWaveMap, clamp(waveUv - vec2(0.0, uWaveTexel.y), vec2(0.001), vec2(0.999))).r;
  float hU = texture2D(uWaveMap, clamp(waveUv + vec2(0.0, uWaveTexel.y), vec2(0.001), vec2(0.999))).r;

  float slopeX = (hR - hL) / max(2.0 * uWaveWorldTexel.x, 0.001) * uWaveDisplacement;
  float slopeZ = (hU - hD) / max(2.0 * uWaveWorldTexel.y, 0.001) * uWaveDisplacement;
  vec3 simNormal = normalize(vec3(-slopeX * uWaveEnabled, 1.0, -slopeZ * uWaveEnabled));

  float windAmount = clamp(uWind, 0.0, 1.8);
  float phaseA = dot(worldXZ, vec2(0.78, 0.36)) * 1.85 + uTime * (0.42 + windAmount * 0.12);
  float phaseB = dot(worldXZ, vec2(-0.24, 0.92)) * 2.35 - uTime * (0.30 + windAmount * 0.10);
  float phaseC = dot(worldXZ, vec2(0.62, -0.74)) * 3.2 + uTime * 0.22;
  float microSlopeX = cos(phaseA) * (0.020 + windAmount * 0.010) - sin(phaseB) * (0.014 + windAmount * 0.008) + cos(phaseC) * 0.008;
  float microSlopeZ = cos(phaseB) * (0.018 + windAmount * 0.009) + sin(phaseA) * (0.012 + windAmount * 0.007) - sin(phaseC) * 0.007;
  vec3 microNormal = normalize(vec3(-microSlopeX, 1.0, -microSlopeZ));
  float streamSlope = cos(vUv.y * 15.0 - uTime * 2.7 + sin(vUv.x * 8.0) * 0.65) * 0.09
                    + cos(vUv.y * 27.0 - uTime * 3.8 + vUv.x * 4.0) * 0.035;
  vec3 normal = normalize(vec3(simNormal.x + microNormal.x * 0.42, 1.0, simNormal.z + microNormal.z * 0.42 + streamSlope * (1.0 - uCalm)));

  float bedNoise = noise(worldXZ * 3.0) * 0.6 + noise(worldXZ * 8.0) * 0.4;
  vec3 bed = mix(vec3(0.20, 0.22, 0.18), vec3(0.36, 0.34, 0.27), bedNoise);
  vec3 shallow = mix(vec3(0.040, 0.15, 0.19), vec3(0.065, 0.34, 0.35), uDay);
  vec3 deep = mix(vec3(0.015, 0.070, 0.095), vec3(0.024, 0.22, 0.28), uDay);
  vec3 waterBody = mix(shallow, deep, smoothstep(0.12, 0.96, depth));
  float transmission = smoothstep(0.02, 0.58, depth);
  vec3 bedColor = bed * mix(0.28, 0.52, uDay);
  float waterBlend = mix(0.64 + transmission * 0.22, 0.42 + transmission * 0.18, uClarity);
  vec3 color = mix(bedColor, waterBody, waterBlend);

  vec3 streamShallow = mix(vec3(0.045, 0.20, 0.22), vec3(0.10, 0.48, 0.50), uDay);
  vec3 streamDeep = mix(vec3(0.018, 0.095, 0.13), vec3(0.036, 0.31, 0.38), uDay);
  vec3 streamBody = mix(streamShallow, streamDeep, smoothstep(0.08, 0.96, depth));
  float centerRun = 1.0 - abs(vUv.x - 0.5) * 2.0;
  float streamBands = 0.5 + 0.5 * sin(vUv.y * 18.0 - uTime * 3.0 + sin(vUv.x * 6.0) * 0.55);
  float streamRibbons = 0.5 + 0.5 * sin(vUv.y * 36.0 - uTime * 4.7 + vUv.x * 4.5);
  vec3 streamHighlight = mix(vec3(0.14, 0.38, 0.40), vec3(0.42, 0.82, 0.86), uDay);
  streamBody = mix(streamBody, streamHighlight, (streamBands * 0.08 + streamRibbons * 0.07) * (1.0 - uCalm));
  streamBody = mix(streamBody, bedColor * 0.36 + streamBody * 0.64, uClarity * (1.0 - uCalm));
  color = mix(color, streamBody, 1.0 - uCalm);

  vec3 viewDirection = normalize(uCam - vWorld);
  float fresnel = pow(1.0 - clamp(dot(normal, viewDirection), 0.0, 1.0), 5.0);
  vec3 reflectedSky = mix(uSky * 0.88, vec3(0.025, 0.075, 0.105), 0.12);
  vec3 environmentReflection = reflectedSky;
  if (uEnvEnabled > 0.5) {
    vec3 reflectionDirection = reflect(-viewDirection, normal);
    environmentReflection = textureCube(uEnvMap, reflectionDirection).rgb;
  }
  float reflectionWeight = clamp(0.11 + fresnel * 0.60, 0.0, 0.76) * uEnvStrength;
  reflectionWeight *= mix(1.0, 0.62, uClarity);
  color = mix(color, environmentReflection, reflectionWeight);

  vec3 lightDirection = normalize(vec3(-0.38, 0.84, 0.39));
  vec3 halfDirection = normalize(lightDirection + viewDirection);
  float specular = pow(max(dot(normal, halfDirection), 0.0), 58.0);
  float broadSpecular = pow(max(dot(normal, halfDirection), 0.0), 13.0) * (0.055 + windAmount * 0.012);
  float lightLevel = mix(0.20, 0.88, uDay);
  color += vec3(0.66, 0.82, 0.92) * (specular * 0.30 + broadSpecular) * lightLevel;

  float softVariation = noise(patternUv * 2.2 + flow * 0.35);
  color *= 0.988 + softVariation * 0.022;

  if (uCalm < 0.5 && uFlowStrength > 0.001) {
    vec2 streamFlowUv = vec2(vUv.x * 5.2 + sin(vUv.y * 6.0) * 0.08, vUv.y * 1.5 - uTime * (2.0 + uFlowSpeed * 2.2));
    float flowNoiseA = noise(streamFlowUv * vec2(1.2, 2.8));
    float flowNoiseB = noise(streamFlowUv * vec2(2.6, 5.0) + vec2(3.7, 1.3));
    float brokenStreaks = smoothstep(0.54, 0.84, flowNoiseA) * 0.60
                        + smoothstep(0.66, 0.91, flowNoiseB) * 0.40;
    float wavePhase = vUv.y * 26.0 - uTime * 4.2 + noise(vec2(vUv.x * 12.0, vUv.y * 6.0)) * 2.1;
    float narrowBands = pow(max(0.0, sin(wavePhase) * 0.5 + 0.5), 8.0);
    float breakup = smoothstep(0.22, 0.68, noise(vec2(vUv.x * 17.0, vUv.y * 9.0 - uTime * 0.42)));
    float bankFade = smoothstep(0.0, 0.10, vUv.x) * (1.0 - smoothstep(0.90, 1.0, vUv.x));
    float currentFoam = clamp((brokenStreaks * 0.42 + narrowBands * breakup * 0.74) * bankFade * uFlowStrength, 0.0, 1.0);
    color = mix(color, vec3(0.74, 0.93, 0.96), currentFoam * 0.22);

    float fastCenter = smoothstep(0.25, 0.90, centerRun);
    float glassClarity = 0.04 + fastCenter * 0.08;
    color = mix(color, mix(streamShallow, vec3(0.16, 0.62, 0.66), 0.45), glassClarity);

    float bankEdgeL = 1.0 - smoothstep(0.025, 0.18, vUv.x);
    float bankEdgeR = 1.0 - smoothstep(0.025, 0.18, 1.0 - vUv.x);
    float bankPulse = 0.42 + 0.58 * sin(vUv.y * 13.0 - uTime * 2.9 + noise(vec2(vUv.y * 7.0, uTime * 0.18)) * 1.4);
    float bankFoam = max(bankEdgeL, bankEdgeR) * smoothstep(0.35, 0.78, bankPulse) * uFlowStrength;
    color = mix(color, vec3(0.78, 0.94, 0.96), clamp(bankFoam * 0.34, 0.0, 0.42));
  }

  if (uCalm < 0.5) {
    float directionalLines = 0.5 + 0.5 * sin(vUv.y * 44.0 - uTime * 4.2 + centerRun * 1.7);
    float lineMask = smoothstep(0.55, 0.96, directionalLines) * smoothstep(0.08, 0.82, centerRun);
    color = mix(color, vec3(0.34, 0.70, 0.74), lineMask * 0.10);
  }

  float shoreFoam = smoothstep(0.90, 1.0, edge) * (0.10 + 0.08 * noise(patternUv * 3.0 + uTime * 0.18));
  color = mix(color, vec3(0.72, 0.84, 0.84), shoreFoam * 0.22);

  float alpha = mix(0.68, 0.93, smoothstep(0.0, 0.48, depth));
  float clearAlpha = mix(0.28, 0.46, smoothstep(0.0, 0.48, depth));
  alpha = mix(alpha, clearAlpha, uClarity);
  alpha *= 1.0 - smoothstep(0.97, 1.0, edge) * 0.40;
  gl_FragColor = vec4(color, alpha);
}`;

const FALL_FS = `
varying vec2 vUv;
uniform float uTime;
uniform float uDay;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),f.x),mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),f.x),f.y);
}
void main(){
  vec2 uv=vUv;
  float edge=smoothstep(0.0,0.055,uv.x)*(1.0-smoothstep(0.945,1.0,uv.x));
  float warp=sin(uv.y*8.0-uTime*1.3+sin(uv.x*12.0)*1.5)*0.018;
  float channels=0.5+0.5*sin((uv.x+warp)*78.0+sin(uv.y*10.0-uTime*1.7)*2.2);
  float fineChannels=0.5+0.5*sin((uv.x-warp*0.7)*143.0+uv.y*4.0-uTime*2.8);
  float flowNoise=noise(vec2(uv.x*19.0,uv.y*5.0-uTime*0.8));
  float streaks=smoothstep(0.20,0.92,channels*0.72+fineChannels*0.18+flowNoise*0.10);
  float broken=smoothstep(0.12,0.82,noise(vec2(uv.x*34.0,uv.y*13.0-uTime*1.1)));
  float daylight=mix(0.62,1.0,uDay);
  vec3 deep=mix(vec3(0.16,0.39,0.48),vec3(0.32,0.66,0.76),uDay);
  vec3 bright=mix(vec3(0.56,0.77,0.82),vec3(0.91,0.98,1.0),uDay);
  vec3 color=mix(deep,bright,clamp(streaks*0.78+broken*0.22,0.0,1.0));
  float alpha=(0.48+0.30*streaks+0.10*broken)*edge*daylight;
  alpha*=1.0-smoothstep(0.91,1.0,uv.y)*0.18;
  gl_FragColor=vec4(color,alpha);
}`;

export function makeWaterMaterial(calm = false) {
  return new THREE.ShaderMaterial({
    vertexShader: VS,
    fragmentShader: FS,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uDay: { value: 0 },
      uCalm: { value: calm ? 1 : 0 },
      uSky: { value: new THREE.Color(0x9fc4d8) },
      uCam: { value: new THREE.Vector3(0, 40, 40) },
      uWind: { value: 0.25 },
      uFlowSpeed: { value: 0.32 },
      uFlowDirection: { value: new THREE.Vector2(0, -1) },
      uFlowStrength: { value: 0 },
      uClarity: { value: 0 },
      uEnvMap: { value: null },
      uEnvEnabled: { value: 0 },
      uEnvStrength: { value: 0.58 },
      uWaveMap: { value: EMPTY_WAVE_TEXTURE },
      uWaveCenter: { value: new THREE.Vector2() },
      uWaveSize: { value: new THREE.Vector2(1, 1) },
      uWaveTexel: { value: new THREE.Vector2(1 / 128, 1 / 128) },
      uWaveWorldTexel: { value: new THREE.Vector2(1 / 128, 1 / 128) },
      uWaveEnabled: { value: 0 },
      uWaveDisplacement: { value: 0.42 },
    },
  });
}

export function makeFallMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: FALL_FS,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uDay: { value: 0 } },
  });
}

/** Call once per frame for every water material. */
export function updateWater(mats, time, day, camPos, sky, reduced, wind = 0.25) {
  for (const material of mats) {
    const uniforms = material.uniforms;
    uniforms.uTime.value = reduced ? 0 : time;
    uniforms.uDay.value = day;
    if (uniforms.uWind) uniforms.uWind.value = wind;
    if (uniforms.uCam) {
      uniforms.uCam.value.copy(camPos);
      uniforms.uSky.value.copy(sky);
    }
  }
}
