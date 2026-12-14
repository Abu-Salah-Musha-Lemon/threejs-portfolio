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
  worldPosition.y += waveHeight * uWaveDisplacement;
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
  vec2 patternUv = uCalm > 0.5 ? worldXZ * 0.72 + flow : vec2(vUv.x * 3.0, vUv.y * 0.8) + flow;

  vec2 waveUv = clamp(vWaveUv, vec2(0.001), vec2(0.999));
  float hL = texture2D(uWaveMap, clamp(waveUv - vec2(uWaveTexel.x, 0.0), vec2(0.001), vec2(0.999))).r;
  float hR = texture2D(uWaveMap, clamp(waveUv + vec2(uWaveTexel.x, 0.0), vec2(0.001), vec2(0.999))).r;
  float hD = texture2D(uWaveMap, clamp(waveUv - vec2(0.0, uWaveTexel.y), vec2(0.001), vec2(0.999))).r;
  float hU = texture2D(uWaveMap, clamp(waveUv + vec2(0.0, uWaveTexel.y), vec2(0.001), vec2(0.999))).r;

  // Derive the surface normal from the simulated height field in world units.
  float slopeX = (hR - hL) / max(2.0 * uWaveWorldTexel.x, 0.001) * uWaveDisplacement;
  float slopeZ = (hU - hD) / max(2.0 * uWaveWorldTexel.y, 0.001) * uWaveDisplacement;
  vec3 simNormal = normalize(vec3(-slopeX * uWaveEnabled, 1.0, -slopeZ * uWaveEnabled));

  // Three broad, low-amplitude wave bands avoid the old high-contrast speckled glitter.
  float windAmount = clamp(uWind, 0.0, 1.8);
  float phaseA = dot(worldXZ, vec2(0.78, 0.36)) * 1.85 + uTime * (0.42 + windAmount * 0.12);
  float phaseB = dot(worldXZ, vec2(-0.24, 0.92)) * 2.35 - uTime * (0.30 + windAmount * 0.10);
  float phaseC = dot(worldXZ, vec2(0.62, -0.74)) * 3.2 + uTime * 0.22;
  float microSlopeX = cos(phaseA) * (0.020 + windAmount * 0.010) - sin(phaseB) * (0.014 + windAmount * 0.008) + cos(phaseC) * 0.008;
  float microSlopeZ = cos(phaseB) * (0.018 + windAmount * 0.009) + sin(phaseA) * (0.012 + windAmount * 0.007) - sin(phaseC) * 0.007;
  vec3 microNormal = normalize(vec3(-microSlopeX, 1.0, -microSlopeZ));
  vec3 normal = normalize(vec3(simNormal.x + microNormal.x * 0.42, 1.0, simNormal.z + microNormal.z * 0.42));

  float bedNoise = noise(worldXZ * 3.0) * 0.6 + noise(worldXZ * 8.0) * 0.4;
  vec3 bed = mix(vec3(0.20, 0.22, 0.18), vec3(0.36, 0.34, 0.27), bedNoise);
  vec3 shallow = mix(vec3(0.035, 0.13, 0.17), vec3(0.055, 0.30, 0.31), uDay);
  vec3 deep = mix(vec3(0.012, 0.055, 0.085), vec3(0.018, 0.19, 0.25), uDay);
  vec3 waterBody = mix(shallow, deep, smoothstep(0.12, 0.96, depth));
  float transmission = smoothstep(0.02, 0.58, depth);
  vec3 color = mix(bed * mix(0.24, 0.46, uDay), waterBody, 0.72 + transmission * 0.25);

  vec3 viewDirection = normalize(uCam - vWorld);
  float fresnel = pow(1.0 - clamp(dot(normal, viewDirection), 0.0, 1.0), 5.0);
  vec3 reflectedSky = mix(uSky * 0.88, vec3(0.025, 0.075, 0.105), 0.12);
  vec3 environmentReflection = reflectedSky;
  if (uEnvEnabled > 0.5) {
    vec3 reflectionDirection = reflect(-viewDirection, normal);
    environmentReflection = textureCube(uEnvMap, reflectionDirection).rgb;
  }
  float reflectionWeight = clamp(0.13 + fresnel * 0.68, 0.0, 0.82) * uEnvStrength;
  color = mix(color, environmentReflection, reflectionWeight);

  // A restrained directional specular lobe replaces the previous white noise flecks.
  vec3 lightDirection = normalize(vec3(-0.38, 0.84, 0.39));
  vec3 halfDirection = normalize(lightDirection + viewDirection);
  float specular = pow(max(dot(normal, halfDirection), 0.0), 58.0);
  float broadSpecular = pow(max(dot(normal, halfDirection), 0.0), 13.0) * (0.055 + windAmount * 0.012);
  float lightLevel = mix(0.20, 0.88, uDay);
  color += vec3(0.66, 0.82, 0.92) * (specular * 0.34 + broadSpecular) * lightLevel;

  // Keep shallow-water variation soft and continuous rather than pixel-like.
  float softVariation = noise(patternUv * 2.2 + flow * 0.35);
  color *= 0.985 + softVariation * 0.025;

  // Directional micro-foam streaks make the stream read as moving water.
  // The calm pond keeps its existing broad-wave appearance.
  if (uCalm < 0.5 && uFlowStrength > 0.001) {
    vec2 streamUv = vec2(vUv.x * 8.0, vUv.y * 1.8) + flow * vec2(1.7, 2.0);
    float flowNoiseA = noise(streamUv * vec2(1.0, 2.4));
    float flowNoiseB = noise(streamUv * vec2(2.2, 4.1) + vec2(3.7, 1.3));
    float streaks = smoothstep(0.64, 0.88, flowNoiseA) * 0.68
                  + smoothstep(0.73, 0.93, flowNoiseB) * 0.32;
    float bankFade = smoothstep(0.0, 0.16, vUv.x) * (1.0 - smoothstep(0.84, 1.0, vUv.x));
    float currentFoam = clamp(streaks * bankFade * uFlowStrength, 0.0, 1.0);
    color = mix(color, vec3(0.58, 0.79, 0.85), currentFoam * 0.14);
  }

  float shoreFoam = smoothstep(0.90, 1.0, edge) * (0.12 + 0.10 * noise(patternUv * 3.0 + uTime * 0.18));
  color = mix(color, vec3(0.72, 0.84, 0.84), shoreFoam * 0.34);

  float alpha = mix(0.74, 0.96, smoothstep(0.0, 0.48, depth));
  alpha *= 1.0 - smoothstep(0.965, 1.0, edge) * 0.45;
  gl_FragColor = vec4(color, alpha);
}`;

const FALL_FS = `varying vec2 vUv;uniform float uTime;uniform float uDay;
float hash(float n){return fract(sin(n)*43758.5453);}
void main(){
  float c=floor(vUv.x*18.);float h=hash(c*7.3);
  float f=fract(vUv.y*3.6-uTime*(1.6+h*1.4)+h*5.);
  float streak=smoothstep(0.,.45,f)*smoothstep(1.,.45,f);
  float edge=smoothstep(0.,.1,vUv.x)*smoothstep(1.,.9,vUv.x);
  vec3 base=mix(vec3(.55,.82,.92),vec3(.95,.99,1.),streak)*mix(.5,1.,uDay);
  float a=(.5+.4*streak)*edge*(1.-smoothstep(.82,1.,vUv.y)*.75);
  gl_FragColor=vec4(base,a);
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
