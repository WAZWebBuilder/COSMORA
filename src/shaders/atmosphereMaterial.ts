import { shaderMaterial } from "@react-three/drei";
import { extend } from "@react-three/fiber";
import * as THREE from "three";

export const AtmosphereShaderMaterial = shaderMaterial(
  {
    uTime: 0,
    uColor: new THREE.Color("#70C8FF"),
    uSecondaryColor: new THREE.Color("#A78BFA"),
    uIntensity: 1.15,
  },
  /* glsl */ `
    varying vec3 vNormalW;
    varying vec3 vPositionW;

    void main() {
      vec4 worldPos = modelMatrix * vec4(position, 1.0);
      vPositionW = worldPos.xyz;
      vNormalW = normalize(mat3(modelMatrix) * normal);
      gl_Position = projectionMatrix * viewMatrix * worldPos;
    }
  `,
  /* glsl */ `
    uniform float uTime;
    uniform vec3 uColor;
    uniform vec3 uSecondaryColor;
    uniform float uIntensity;

    varying vec3 vNormalW;
    varying vec3 vPositionW;

    void main() {
      vec3 viewDir = normalize(cameraPosition - vPositionW);
      vec3 normal = normalize(vNormalW);

      float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.1);
      float scan = 0.88 + 0.12 * sin(vPositionW.y * 18.0 - uTime * 2.4);
      vec3 rimColor = mix(uColor, uSecondaryColor, fresnel * 0.45);

      float alpha = clamp(fresnel * 0.85 * scan, 0.0, 0.92);
      gl_FragColor = vec4(rimColor * uIntensity * (0.9 + fresnel * 0.6), alpha);

      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `
);

extend({ AtmosphereShaderMaterial });
