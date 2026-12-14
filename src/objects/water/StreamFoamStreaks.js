import * as THREE from 'three';
import { createRibbonGeometry } from '../shared/waterGeometry.js';

const VERTEX = `varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`;
const FRAGMENT = `
varying vec2 vUv; uniform float uTime;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
  vec2 flowUv=vec2(vUv.x*8.0,vUv.y*2.5-uTime*0.34);
  float noise=hash(floor(flowUv*vec2(8.0,24.0)));
  float band=pow(max(0.0,sin(vUv.y*34.0-uTime*2.2+sin(vUv.x*11.0)*1.6)),12.0);
  float broken=smoothstep(0.56,0.88,noise);
  float edge=smoothstep(0.0,0.14,vUv.x)*(1.0-smoothstep(0.86,1.0,vUv.x));
  float alpha=(broken*0.09+band*0.12)*edge;
  gl_FragColor=vec4(0.72,0.93,0.96,alpha);
}`;

export function createStreamFoamStreaks({ parent, samples, width, mobile = false }) {
  const geometry = createRibbonGeometry(samples, t => width * (mobile ? 0.74 : 0.82) * (0.88 + 0.12 * Math.min(1, t * 4)), -0.018, 0.35);
  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: { uTime: { value: 0 } },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'StreamFoamStreaks'; mesh.renderOrder = 3.4; parent.add(mesh);
  return { mesh, material, update(time, reduced = false) { material.uniforms.uTime.value = reduced ? 0 : time; } };
}
