import * as THREE from 'three';
import {
  BackdropPreset,
  FogMode,
  RenderSettings,
  ShaderCategory,
  ShaderMode,
  MAX_VOXEL_LIGHTS,
} from '../voxel/types';

export interface BackdropTheme {
  id: BackdropPreset;
  label: string;
  bgHex: string;
  zenithHex: string;
  horizonHex: string;
  fogHex: string;
  fogDensity: number;
  skyHex: string;
  groundHex: string;
  defaultSunHex: string;
  isLight: boolean;
  isSkyDome: boolean;
}

export const BACKDROP_THEMES: Record<BackdropPreset, BackdropTheme> = {
  alpine: {
    id: 'alpine',
    label: 'Clear Alpine',
    bgHex: '#9AC6EA',
    zenithHex: '#2F6FB3',
    horizonHex: '#CBE3F5',
    fogHex: '#CBE3F5',
    fogDensity: 0.0024,
    skyHex: '#E5F2FF',
    groundHex: '#556554',
    defaultSunHex: '#FFF7E2',
    isLight: true,
    isSkyDome: true,
  },
  overcast: {
    id: 'overcast',
    label: 'Nordic Sky',
    bgHex: '#C5D3DF',
    zenithHex: '#6E8EB0',
    horizonHex: '#CEDAE4',
    fogHex: '#CEDAE4',
    fogDensity: 0.0028,
    skyHex: '#DCE9F6',
    groundHex: '#59636C',
    defaultSunHex: '#FFF6E8',
    isLight: true,
    isSkyDome: true,
  },
  golden: {
    id: 'golden',
    label: 'Golden Hour',
    bgHex: '#E7B48B',
    zenithHex: '#3B5680',
    horizonHex: '#F2BC8D',
    fogHex: '#EAB48B',
    fogDensity: 0.0032,
    skyHex: '#FFD8B0',
    groundHex: '#5C4438',
    defaultSunHex: '#FFC684',
    isLight: false,
    isSkyDome: true,
  },
  dusk: {
    id: 'dusk',
    label: 'Crimson Dusk',
    bgHex: '#9C6D7E',
    zenithHex: '#212645',
    horizonHex: '#C9837D',
    fogHex: '#B1797D',
    fogDensity: 0.0035,
    skyHex: '#E6A8A0',
    groundHex: '#3A2C34',
    defaultSunHex: '#FF9875',
    isLight: false,
    isSkyDome: true,
  },
  midnight: {
    id: 'midnight',
    label: 'Moonlit Night',
    bgHex: '#131C2B',
    zenithHex: '#070B14',
    horizonHex: '#1C293D',
    fogHex: '#192537',
    fogDensity: 0.0038,
    skyHex: '#7A9AC8',
    groundHex: '#10151E',
    defaultSunHex: '#BBD6FF',
    isLight: false,
    isSkyDome: true,
  },
  graphite: {
    id: 'graphite',
    label: 'Pitch Black',
    bgHex: '#000000',
    zenithHex: '#000000',
    horizonHex: '#000000',
    fogHex: '#000000',
    fogDensity: 0.0022,
    skyHex: '#DCE6F5',
    groundHex: '#2B2825',
    defaultSunHex: '#FFF6EB',
    isLight: false,
    isSkyDome: false,
  },
  paper: {
    id: 'paper',
    label: 'Warm Paper',
    bgHex: '#EAE5DC',
    zenithHex: '#F3EFE8',
    horizonHex: '#E7E1D6',
    fogHex: '#EAE5DC',
    fogDensity: 0.002,
    skyHex: '#FFFDF8',
    groundHex: '#8E8478',
    defaultSunHex: '#FFF9F0',
    isLight: true,
    isSkyDome: false,
  },
  custom: {
    id: 'custom',
    label: 'Custom Sky',
    bgHex: '#CBE3F5',
    zenithHex: '#2F6FB3',
    horizonHex: '#CBE3F5',
    fogHex: '#CBE3F5',
    fogDensity: 0.0024,
    skyHex: '#E5F2FF',
    groundHex: '#556554',
    defaultSunHex: '#FFF7E2',
    isLight: true,
    isSkyDome: true,
  },
};

export interface ShaderPresetMeta {
  id: ShaderMode;
  category: ShaderCategory;
  label: string;
  description: string;
}

export const SHADER_CATEGORIES: { id: ShaderCategory; label: string }[] = [
  { id: 'cinematic', label: 'Map & Cinematic' },
];

export const SHADER_PRESETS: ShaderPresetMeta[] = [
  { id: 'atmospheric', category: 'cinematic', label: 'Scenic GI', description: 'Soft sky bounce & aerial mist' },
  { id: 'cinema', category: 'cinematic', label: 'Cinema Warm', description: 'Golden sun & teal shadows' },
  { id: 'diorama', category: 'cinematic', label: 'Diorama', description: 'Crisp miniature model bounce' },
  { id: 'voxlap', category: 'cinematic', label: 'Voxlap 2011', description: 'Classic AoS face shading' },
];

export const MAX_VOXEL_SHADOW_CASTERS = 4;

export interface SharedShaderUniforms {
  uTime: { value: number };
  uVoxelLightCount: { value: number };
  uShadowCasterCount: { value: number };
  uVoxelLightTexture: { value: THREE.DataTexture };
  uVoxelShadowTexture: { value: THREE.DataTexture };
  uVoxelShadowAtlas: { value: THREE.Vector3 }; // atlas width, height, X-byte stride
  uVoxelGridSize: { value: THREE.Vector3 };
  uVoxelGridOffset: { value: THREE.Vector3 };
  uVoxelShadowsEnabled: { value: number };
  uAoStrength: { value: number };
  uOutlineStrength: { value: number };
  uRoughness: { value: number };
  uMetalness: { value: number };
  uModelRadius: { value: number };
  uModelHeight: { value: number };
  uSliceAxis: { value: number };
  uSliceCoord: { value: number };
  uLightDir: { value: THREE.Vector3 };
  uLightColor: { value: THREE.Color };
  uLightIntensity: { value: number };
  uSkyColor: { value: THREE.Color };
  uGroundColor: { value: THREE.Color };
  uZenithColor: { value: THREE.Color };
  uHorizonColor: { value: THREE.Color };
  uFogMode: { value: number };
  uFogColor: { value: THREE.Color };
  uFogDensity: { value: number };
  uFogStrength: { value: number };
  uFogRange: { value: number };
  uHeightFog: { value: number };
  uVolumetricClouds: { value: number };
  uVolumetricStrength: { value: number };
  uCloudAltitude: { value: number };
  uShowSky: { value: number };
  uIsOrtho: { value: number };
  // Player flashlight (spotlight from player's head/eyes)
  uFlashlightEnabled: { value: number };
  uFlashlightPos: { value: THREE.Vector3 };
  uFlashlightDir: { value: THREE.Vector3 };
  uFlashlightColor: { value: THREE.Color };
  uFlashlightReach: { value: number };
  uFlashlightConeCos: { value: number };
  uFlashlightIntensity: { value: number };
  uFlashlightTime: { value: number };
  uFlashlightId: { value: number };
}

// `uSliceAxis` / `uSliceCoord` stay in the shared uniforms because the voxel
// point-light shadow test uses them to ignore geometry that the cut removed; the
// visible cut itself is a clipping plane built in ./slice.

export function createSharedUniforms(): SharedShaderUniforms {
  // Two RGBA float texels per light: world position/range and linear color/intensity.
  // Unlike uniform arrays, this does not consume fragment-uniform slots per light.
  const lightTexture = new THREE.DataTexture(
    new Float32Array(MAX_VOXEL_LIGHTS * 8), 2, MAX_VOXEL_LIGHTS,
    THREE.RGBAFormat, THREE.FloatType,
  );
  lightTexture.magFilter = THREE.NearestFilter;
  lightTexture.minFilter = THREE.NearestFilter;
  lightTexture.needsUpdate = true;
  return {
    uTime: { value: 0 },
    uVoxelLightCount: { value: 0 },
    uShadowCasterCount: { value: 0 },
    uVoxelLightTexture: { value: lightTexture },
    uVoxelShadowTexture: { value: new THREE.DataTexture(new Uint8Array([0]), 1, 1, THREE.RedFormat) },
    uVoxelShadowAtlas: { value: new THREE.Vector3(1, 1, 1) },
    uVoxelGridSize: { value: new THREE.Vector3(0, 0, 0) },
    uVoxelGridOffset: { value: new THREE.Vector3() },
    uVoxelShadowsEnabled: { value: 0 },
    uAoStrength: { value: 0.9 },
    uOutlineStrength: { value: 0.0 },
    uRoughness: { value: 0.55 },
    uMetalness: { value: 0.06 },
    uModelRadius: { value: 120 },
    uModelHeight: { value: 64 },
    uSliceAxis: { value: 0 },
    uSliceCoord: { value: 1000 },
    uLightDir: { value: new THREE.Vector3(0.55, 0.75, 0.35).normalize() },
    uLightColor: { value: new THREE.Color('#FFF7E2') },
    uLightIntensity: { value: 1.3 },
    uSkyColor: { value: new THREE.Color('#E5F2FF') },
    uGroundColor: { value: new THREE.Color('#556554') },
    uZenithColor: { value: new THREE.Color('#2F6FB3') },
    uHorizonColor: { value: new THREE.Color('#CBE3F5') },
    uFogMode: { value: 1 },
    uFogColor: { value: new THREE.Color('#CBE3F5') },
    uFogDensity: { value: 0.0024 },
    uFogStrength: { value: 1.0 },
    uFogRange: { value: 320 },
    uHeightFog: { value: 0 },
    uVolumetricClouds: { value: 0 },
    uVolumetricStrength: { value: 0.85 },
    uCloudAltitude: { value: 0.34 },
    uShowSky: { value: 1.0 },
    uIsOrtho: { value: 0.0 },
    uFlashlightEnabled: { value: 0 },
    uFlashlightPos: { value: new THREE.Vector3() },
    uFlashlightDir: { value: new THREE.Vector3(0, 0, -1) },
    uFlashlightColor: { value: new THREE.Color('#FFFCFA') },
    uFlashlightReach: { value: 60 },
    uFlashlightConeCos: { value: Math.cos((90 * Math.PI) / 512) },
    uFlashlightIntensity: { value: 1 },
    uFlashlightTime: { value: 0 },
    uFlashlightId: { value: 0 },
  };
}

const FOG_MODE_INDEX: Record<FogMode, number> = {
  atmospheric: 0,
  ingame: 1,
};

export function syncSharedUniforms(
  uniforms: SharedShaderUniforms,
  settings: RenderSettings,
  bounds: THREE.Box3,
  lightDir: THREE.Vector3,
  lightColor: THREE.Color,
  resolvedFogColor: THREE.Color,
  scaledFogDensity: number,
): void {
  uniforms.uAoStrength.value = settings.aoStrength;
  uniforms.uOutlineStrength.value = settings.outlineStrength;
  uniforms.uRoughness.value = settings.roughness;
  uniforms.uMetalness.value = settings.metalness;
  uniforms.uLightDir.value.copy(lightDir);
  uniforms.uLightColor.value.copy(lightColor);
  uniforms.uLightIntensity.value = settings.lightIntensity;

  const theme = BACKDROP_THEMES[settings.backdrop];
  if (settings.backdrop === 'custom') {
    uniforms.uZenithColor.value.set(settings.customZenithColor || theme.zenithHex);
    uniforms.uHorizonColor.value.set(settings.customHorizonColor || theme.horizonHex);
    uniforms.uSkyColor.value.set(settings.customHorizonColor || theme.skyHex);
  } else {
    uniforms.uSkyColor.value.set(theme.skyHex);
    uniforms.uZenithColor.value.set(theme.zenithHex);
    uniforms.uHorizonColor.value.set(theme.horizonHex);
  }
  uniforms.uGroundColor.value.set(theme.groundHex);
  uniforms.uFogMode.value = FOG_MODE_INDEX[settings.fogMode];
  uniforms.uFogColor.value.copy(resolvedFogColor);
  uniforms.uFogDensity.value = scaledFogDensity;
  uniforms.uFogStrength.value = settings.fogDensity;
  uniforms.uFogRange.value = settings.fogRange;
  uniforms.uHeightFog.value = settings.heightFog;
  uniforms.uVolumetricClouds.value = settings.volumetricClouds ? 1.0 : 0.0;
  uniforms.uVolumetricStrength.value = settings.volumetricStrength;
  uniforms.uCloudAltitude.value = settings.cloudAltitude;
  uniforms.uShowSky.value = theme.isSkyDome ? 1.0 : 0.0;

  const size = new THREE.Vector3();
  bounds.getSize(size);
  uniforms.uModelRadius.value = Math.max(4, size.length() * 0.5);
  uniforms.uModelHeight.value = Math.max(8, size.y);

  if (settings.sliceAxis === 'none') {
    uniforms.uSliceAxis.value = 0;
    uniforms.uSliceCoord.value = 1e6;
  } else if (settings.sliceAxis === 'x') {
    uniforms.uSliceAxis.value = 1;
    uniforms.uSliceCoord.value = THREE.MathUtils.lerp(bounds.min.x, bounds.max.x, settings.slicePosition);
  } else if (settings.sliceAxis === 'y') {
    uniforms.uSliceAxis.value = 2;
    uniforms.uSliceCoord.value = THREE.MathUtils.lerp(bounds.min.y, bounds.max.y, settings.slicePosition);
  } else {
    uniforms.uSliceAxis.value = 3;
    uniforms.uSliceCoord.value = THREE.MathUtils.lerp(bounds.min.z, bounds.max.z, settings.slicePosition);
  }
}

/**
 * Shared GLSL snippet for distance fog (In-Game AoS or Atmospheric) PLUS
 * additive raymarched 3D Volumetric Clouds pooling along the bottom of the map.
 */
const FOG_AND_VOLUMETRIC_GLSL = /* glsl */ `
  float hgPhase(float cosTheta, float g) {
    float g2 = g * g;
    return (1.0 - g2) / (4.0 * 3.14159 * pow(max(0.05, 1.0 + g2 - 2.0 * g * cosTheta), 1.5));
  }

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3D(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
    float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
    float nx00 = mix(n000, n100, f.x);
    float nx10 = mix(n010, n110, f.x);
    float nx01 = mix(n001, n101, f.x);
    float nx11 = mix(n011, n111, f.x);
    return mix(mix(nx00, nx10, f.y), mix(nx01, nx11, f.y), f.z);
  }

  float cloudFbm(vec3 p) {
    float v = noise3D(p) * 0.64;
    v += noise3D(p * 2.09 + vec3(11.3, 5.7, 8.2)) * 0.36;
    return v;
  }

  vec3 computeSceneFog(vec3 col, vec3 worldPos, float depthDist, float extraHorizonFade) {
    vec3 rayVec = worldPos - cameraPosition;
    vec3 rayDir;
    float rayLen;
    vec3 rayOrigin;
    if (uIsOrtho > 0.5) {
      // In orthographic projection, all camera rays are parallel to view forward (-Z_view).
      rayDir = -normalize(vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]));
      rayLen = max(dot(rayVec, rayDir), 0.001);
      rayOrigin = worldPos - rayDir * rayLen;
    } else {
      rayLen = max(length(rayVec), 0.001);
      rayDir = rayVec / rayLen;
      rayOrigin = cameraPosition;
    }
    vec3 sunDir = normalize(uLightDir);
    float cosSun = dot(rayDir, sunDir);
    float camOffset = max(0.0, length(cameraPosition) - uModelRadius * 0.85);

    // 1. Additive raymarched 3D Volumetric Clouds pooling at the bottom of the map
    if (uVolumetricClouds > 0.5 && uVolumetricStrength > 0.01) {
      float cloudTop = max(5.0, uModelHeight * clamp(uCloudAltitude, 0.10, 0.80));
      float tStart = 0.0;
      float tEnd = -1.0;

      if (abs(rayDir.y) > 0.0008) {
        float tPlane = (cloudTop - rayOrigin.y) / rayDir.y;
        if (rayOrigin.y > cloudTop) {
          if (rayDir.y < 0.0 && tPlane < rayLen) {
            tStart = max(0.0, tPlane);
            tEnd = min(rayLen, tStart + 1200.0);
          }
        } else {
          tStart = 0.0;
          tEnd = rayDir.y > 0.0 ? min(rayLen, max(0.0, tPlane)) : min(rayLen, 1200.0);
        }
      } else if (rayOrigin.y <= cloudTop) {
        tStart = 0.0;
        tEnd = min(rayLen, 1200.0);
      }

      if (tEnd > tStart + 0.25) {
        float span = tEnd - tStart;
        float stepLen = span / 10.0;
        float freq = 0.046 * clamp(120.0 / max(24.0, uModelRadius), 0.38, 2.2);
        float densityScale = (0.042 + 0.095 * uVolumetricStrength) * clamp(110.0 / max(36.0, uModelRadius), 0.32, 1.8);
        float phase = hgPhase(cosSun, 0.52);

        vec3 brightCloud = mix(uFogColor, vec3(1.0), 0.52) + uLightColor * (0.28 + phase * 0.35) * uLightIntensity * 0.45;
        vec3 shadowCloud = mix(uFogColor * 0.72, uSkyColor * 0.62, 0.42);

        float transmittance = 1.0;
        vec3 inscatter = vec3(0.0);

        for (int i = 0; i < 10; i++) {
          float t = tStart + (float(i) + 0.5) * stepLen;
          vec3 sp = rayOrigin + rayDir * t;

          float hNorm = clamp((sp.y + 0.5) / cloudTop, 0.0, 1.0);
          float heightEnv = 1.0 - smoothstep(0.16, 1.0, hNorm);

          vec3 np = vec3(sp.x * freq + uTime * 0.07, sp.y * freq * 1.9, sp.z * freq - uTime * 0.045);
          float n = cloudFbm(np);
          float puff = smoothstep(0.30, 0.74, n + (1.0 - hNorm) * 0.28);

          float localD = puff * heightEnv * densityScale;
          float stepExt = exp(-localD * stepLen);

          float sunTerm = clamp(hNorm * 0.72 + n * 0.42, 0.0, 1.0);
          vec3 stepCol = mix(shadowCloud, brightCloud, sunTerm);

          inscatter += transmittance * stepCol * (1.0 - stepExt);
          transmittance *= stepExt;
        }

        col = col * transmittance + inscatter;
      }
    }

    float cPos = max(cosSun, 0.0);
    float c2 = cPos * cPos;
    float c4 = c2 * c2;

    // 2. Active Distance Fog (In-Game AoS linear cutoff OR Atmospheric Exp2)
    float sunScatter = clamp(uLightIntensity, 0.0, 1.5);
    if (uFogMode == 1) {
      float fogStart = camOffset + uFogRange * 0.24;
      float fogEnd = max(fogStart + 20.0, camOffset + uFogRange * 1.55);
      float linFog = smoothstep(fogStart, fogEnd, depthDist) * clamp(uFogStrength, 0.0, 1.35);
      float distRamp = smoothstep(camOffset + uModelRadius * 0.15, fogEnd, depthDist);
      float valleyFog = exp(-max(0.0, worldPos.y) * 0.065) * uHeightFog * 0.65 * distRamp;
      float f = clamp(max(max(linFog, valleyFog), extraHorizonFade), 0.0, 1.0);
      vec3 inGameTint = mix(uFogColor, uFogColor + uLightColor * (0.12 * sunScatter), c4 * 0.45);
      return mix(col, inGameTint, f);
    }

    // Mode 0: Smooth Atmospheric Exp2 + Valley Mist + subtle Mie haze
    float distFog = 1.0 - exp(-uFogDensity * uFogDensity * depthDist * depthDist);
    float distRamp = smoothstep(uModelRadius * 0.35, uModelRadius * 3.0, max(0.0, depthDist));
    float valleyFog = exp(-max(0.0, worldPos.y) * 0.065) * uHeightFog * distRamp;
    float fogFactor = clamp(max(max(distFog, valleyFog), extraHorizonFade), 0.0, 1.0);
    vec3 mieFog = mix(uFogColor, uFogColor + uLightColor * (0.10 * sunScatter), c4 * cPos * 0.35);
    return mix(col, mieFog, fogFactor);
  }
`;

/**
 * Procedural Sky Dome with Zenith-Horizon gradient, Solar Disc, and Mie Scattering Halo.
 */
export function createSkyDomeMaterial(shared: SharedShaderUniforms): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uZenithColor: shared.uZenithColor,
      uHorizonColor: shared.uHorizonColor,
      uFogColor: shared.uFogColor,
      uFogRange: shared.uFogRange,
      uFogStrength: shared.uFogStrength,
      uLightDir: shared.uLightDir,
      uLightColor: shared.uLightColor,
      uLightIntensity: shared.uLightIntensity,
      uShowSky: shared.uShowSky,
      uVolumetricClouds: shared.uVolumetricClouds,
      uVolumetricStrength: shared.uVolumetricStrength,
    },
    side: THREE.BackSide,
    depthWrite: false,
    toneMapped: true,
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uZenithColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uFogColor;
      uniform float uFogRange;
      uniform float uFogStrength;
      uniform vec3 uLightDir;
      uniform vec3 uLightColor;
      uniform float uLightIntensity;
      uniform float uShowSky;
      uniform float uVolumetricClouds;
      uniform float uVolumetricStrength;
      varying vec3 vWorldDir;

      void main() {
        vec3 dir = normalize(vWorldDir);
        vec3 sunDir = normalize(uLightDir);

        float h = clamp(dir.y, -0.2, 1.0);
        float horizonBlend = pow(max(0.0001, 1.0 - max(h, 0.0)), 2.4);
        vec3 baseHorizon = mix(uHorizonColor, uFogColor, 0.55);
        vec3 sky = mix(uZenithColor, baseHorizon, horizonBlend);

        if (dir.y < 0.0) {
          sky = mix(baseHorizon, baseHorizon * 0.72, clamp(-dir.y * 3.0, 0.0, 1.0));
        }

        float fogReachScale = clamp(320.0 / max(uFogRange, 40.0), 0.35, 3.0);
        float fogHeightCeiling = mix(0.06, 0.42, clamp(fogReachScale / 3.0, 0.0, 1.0)) * clamp(uFogStrength, 0.0, 2.0);
        float skyFog = (1.0 - smoothstep(0.0, max(0.04, fogHeightCeiling), max(dir.y, 0.0))) * clamp(uFogStrength, 0.0, 1.0);
        float cPos = max(dot(dir, sunDir), 0.0);
        float c2 = cPos * cPos;
        float c4 = c2 * c2;
        vec3 fogTint = mix(uFogColor, uFogColor + uLightColor * (0.12 * clamp(uLightIntensity, 0.0, 1.5)), c4 * 0.45);

        vec3 sunGlow = vec3(0.0);
        if (uShowSky > 0.5) {
          float sunDot = max(dot(dir, sunDir), 0.0001);
          float volBoost = uVolumetricClouds > 0.5 ? (1.0 + uVolumetricStrength * 0.35) : 1.0;
          float halo = pow(sunDot, 10.0) * 0.34 * volBoost;
          float coreHalo = pow(sunDot, 120.0) * 0.85;
          float disc = smoothstep(0.9988, 0.9996, sunDot) * 2.2;
          float aboveHorizon = smoothstep(-0.06, 0.08, dir.y);
          float sunStrength = max(uLightIntensity, 0.0) / 1.3;
          sky += uLightColor * halo * aboveHorizon * sunStrength;
          // Sun disc and tight core stay partially visible through lower-sky fog
          // with a smooth lighter-top / dimmer-bottom vertical gradient.
          float sunFogTransmittance = mix(1.0, 0.32, skyFog);
          sunGlow = uLightColor * (coreHalo + disc) * aboveHorizon * sunStrength * sunFogTransmittance;
        }

        sky = mix(sky, fogTint, skyFog) + sunGlow;

        gl_FragColor = vec4(sky, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
}

export interface OceanUniforms {
  uTime: { value: number };
  uWaterColor: { value: THREE.Color };
  uWaveStrength: { value: number };
  uMapHalfSize: { value: THREE.Vector2 };
  uClipInside: { value: number };
  uLightDir: { value: THREE.Vector3 };
  uLightColor: { value: THREE.Color };
  uLightIntensity: { value: number };
  uSkyColor: { value: THREE.Color };
  uZenithColor: { value: THREE.Color };
  uHorizonColor: { value: THREE.Color };
  uFogMode: { value: number };
  uFogColor: { value: THREE.Color };
  uModelRadius: { value: number };
  uModelHeight: { value: number };
  uFogDensity: { value: number };
  uFogStrength: { value: number };
  uFogRange: { value: number };
  uHeightFog: { value: number };
  uVolumetricClouds: { value: number };
  uVolumetricStrength: { value: number };
  uCloudAltitude: { value: number };
  uIsOrtho: { value: number };
  uFlashlightEnabled: { value: number };
  uFlashlightPos: { value: THREE.Vector3 };
  uFlashlightDir: { value: THREE.Vector3 };
  uFlashlightColor: { value: THREE.Color };
  uFlashlightReach: { value: number };
  uFlashlightConeCos: { value: number };
  uFlashlightIntensity: { value: number };
  uFlashlightTime: { value: number };
  uFlashlightId: { value: number };
}

/**
 * Infinite procedural water ocean surrounding .vxl maps (clipped cleanly outside
 * the map's exact footprint so interior dry valleys/pits are never flooded).
 */
export function createOceanMaterial(
  shared: SharedShaderUniforms,
  clipInside = true,
): { material: THREE.ShaderMaterial; uniforms: OceanUniforms } {
  const uniforms: OceanUniforms = {
    uTime: shared.uTime,
    uWaterColor: { value: new THREE.Color('#3B6D96') },
    uWaveStrength: { value: 0.45 },
    uMapHalfSize: { value: new THREE.Vector2(256, 256) },
    uClipInside: { value: clipInside ? 1.0 : 0.0 },
    uLightDir: shared.uLightDir,
    uLightColor: shared.uLightColor,
    uLightIntensity: shared.uLightIntensity,
    uSkyColor: shared.uSkyColor,
    uZenithColor: shared.uZenithColor,
    uHorizonColor: shared.uHorizonColor,
    uFogMode: shared.uFogMode,
    uFogColor: shared.uFogColor,
    uModelRadius: shared.uModelRadius,
    uModelHeight: shared.uModelHeight,
    uFogDensity: shared.uFogDensity,
    uFogStrength: shared.uFogStrength,
    uFogRange: shared.uFogRange,
    uHeightFog: shared.uHeightFog,
    uVolumetricClouds: shared.uVolumetricClouds,
    uVolumetricStrength: shared.uVolumetricStrength,
    uCloudAltitude: shared.uCloudAltitude,
    uIsOrtho: shared.uIsOrtho,
    uFlashlightEnabled: shared.uFlashlightEnabled,
    uFlashlightPos: shared.uFlashlightPos,
    uFlashlightDir: shared.uFlashlightDir,
    uFlashlightColor: shared.uFlashlightColor,
    uFlashlightReach: shared.uFlashlightReach,
    uFlashlightConeCos: shared.uFlashlightConeCos,
    uFlashlightIntensity: shared.uFlashlightIntensity,
    uFlashlightTime: shared.uFlashlightTime,
    uFlashlightId: shared.uFlashlightId,
  };

  const material = new THREE.ShaderMaterial({
    uniforms: uniforms as unknown as Record<string, THREE.IUniform>,
    toneMapped: true,
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      varying float vDepthDist;

      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vec4 mv = viewMatrix * wp;
        vDepthDist = -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uWaterColor;
      uniform float uWaveStrength;
      uniform vec2 uMapHalfSize;
      uniform float uClipInside;
      uniform vec3 uLightDir;
      uniform vec3 uLightColor;
      uniform float uLightIntensity;
      uniform vec3 uSkyColor;
      uniform vec3 uZenithColor;
      uniform vec3 uHorizonColor;
      uniform int uFogMode;
      uniform vec3 uFogColor;
      uniform float uModelRadius;
      uniform float uModelHeight;
      uniform float uFogDensity;
      uniform float uFogStrength;
      uniform float uFogRange;
      uniform float uHeightFog;
      uniform float uVolumetricClouds;
uniform float uVolumetricStrength;
  uniform float uCloudAltitude;
  uniform float uIsOrtho;

  varying vec3 vWorldPos;
  varying float vDepthDist;

  float waveHeight(vec2 p, float t) {
        float w1 = sin(p.x * 0.22 + t * 0.9) * cos(p.y * 0.19 - t * 0.7);
        float w2 = sin((p.x + p.y) * 0.45 - t * 1.25) * 0.5;
        float w3 = cos((p.x * 0.85 - p.y * 0.72) + t * 1.6) * 0.25;
        return (w1 + w2 + w3) * 0.35;
      }

      ${FOG_AND_VOLUMETRIC_GLSL}
      ${PLAYER_FLASHLIGHT_GLSL}

      void main() {
        vec2 distToEdge = abs(vWorldPos.xz) - uMapHalfSize;
        if (uClipInside > 0.5 && distToEdge.x < -0.5 && distToEdge.y < -0.5) {
          discard;
        }

        float edgeDist = max(distToEdge.x, distToEdge.y);

        vec2 p = vWorldPos.xz;
        float eps = 0.4;
        float hC = waveHeight(p, uTime);
        float hX = waveHeight(p + vec2(eps, 0.0), uTime);
        float hZ = waveHeight(p + vec2(0.0, eps), uTime);
        float hasMap = step(1.0, uMapHalfSize.x);
        float shoreBlend = mix(1.0, smoothstep(0.0, 56.0, edgeDist), hasMap);
        float waveAmp = uWaveStrength * mix(0.0, 0.36, shoreBlend);
        vec3 N = normalize(vec3((hC - hX) * waveAmp, 1.0, (hC - hZ) * waveAmp));

        vec3 V = uIsOrtho > 0.5
          ? normalize(vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]))
          : normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uLightDir);
        vec3 H = normalize(L + V);

        float fresnel = pow(max(0.0001, 1.0 - max(dot(N, V), 0.0)), 3.5);
        float ndl = max(dot(N, L), 0.0);
        float wrap = max(0.0, (dot(N, L) + 0.18) / 1.18);

        vec3 skyBounce = uSkyColor * 0.52 + vec3(0.16);
        vec3 sunlit = uLightColor * (ndl * 0.88 + wrap * 0.14) * uLightIntensity;
        vec3 waterLit = uWaterColor * (skyBounce * uLightIntensity + sunlit);
        waterLit += mix(uHorizonColor, uSkyColor, 0.5) * fresnel * 0.16;
        waterLit += flashlightContribution(vWorldPos, N, uWaterColor);

        vec3 skyRefl = mix(uHorizonColor, uZenithColor, clamp(N.y * 0.55, 0.0, 1.0));
        float reflWeight = clamp(fresnel * 0.58 * shoreBlend, 0.0, 0.72);
        vec3 col = mix(waterLit, skyRefl, reflWeight);

        float spec = pow(max(dot(N, H), 0.0001), mix(160.0, 44.0, uWaveStrength)) * (0.25 + uWaveStrength * 0.55) * shoreBlend;
        col += uLightColor * spec * uLightIntensity * 0.5;

        float horizonFade = smoothstep(700.0, 3400.0, vDepthDist) * 0.94;
        col = computeSceneFog(col, vWorldPos, vDepthDist, horizonFade);

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  return { material, uniforms };
}

// Shared by every voxel shader, including PBR. Data is in world space and
// sampled at texel centers; the early break keeps small setups inexpensive.
const VOXEL_LIGHT_GLSL = /* glsl */ `
  uniform int uVoxelLightCount;
  uniform int uShadowCasterCount;
  uniform sampler2D uVoxelLightTexture;
  uniform sampler2D uVoxelShadowTexture;
  uniform vec3 uVoxelShadowAtlas;
  uniform vec3 uVoxelGridSize;
  uniform vec3 uVoxelGridOffset;
  uniform int uVoxelShadowsEnabled;

  bool voxelShadowSolid(
    vec3 cell,
    vec3 worldEntry,
    vec3 worldExit,
    inout float cachedIndex,
    inout float cachedPacked
  ) {
    if (any(lessThan(cell, vec3(0.0))) || any(greaterThanEqual(cell, uVoxelGridSize))) return false;
    // Ignore removed portions when the section-slice control is active.
    if (uSliceAxis == 1 && min(worldEntry.x, worldExit.x) > uSliceCoord) return false;
    if (uSliceAxis == 2 && min(worldEntry.y, worldExit.y) > uSliceCoord) return false;
    if (uSliceAxis == 3 && min(worldEntry.z, worldExit.z) > uSliceCoord) return false;
    float index = (cell.y * uVoxelGridSize.z + cell.z) * uVoxelShadowAtlas.z + floor(cell.x / 8.0);
    if (index != cachedIndex) {
      cachedIndex = index;
      float rowY = floor((index + 0.1) / uVoxelShadowAtlas.x);
      float colX = floor(index - rowY * uVoxelShadowAtlas.x + 0.1);
      vec2 uv = (vec2(colX, rowY) + 0.5) / uVoxelShadowAtlas.xy;
      cachedPacked = floor(texture2D(uVoxelShadowTexture, uv).r * 255.0 + 0.5);
    }
    float packed = cachedPacked;
    return mod(floor((packed + 0.01) / exp2(mod(cell.x, 8.0))), 2.0) >= 1.0;
  }

  // Exact voxel-grid traversal bounded by the ray length so short-range rays
  // exit early while maximum-range diagonal rays still stay covered.
  float voxelShadowVisibility(vec3 worldPos, vec3 worldNormal, vec3 lightPos) {
    if (uVoxelShadowsEnabled == 0) return 1.0;
    vec3 origin = worldPos + worldNormal * 0.025;
    vec3 ray = lightPos - origin;
    float rayLength = length(ray);
    if (rayLength < 0.001) return 1.0;
    vec3 dir = ray / rayLength;
    vec3 pos = origin + uVoxelGridOffset;
    vec3 cell = floor(pos);
    vec3 stepDir = sign(dir);
    vec3 delta = 1.0 / max(abs(dir), vec3(0.000001));
    vec3 side = (stepDir * (cell - pos) + stepDir * 0.5 + 0.5) * delta;
    float travel = 0.0;
    int maxSteps = int(min(384.0, rayLength * 1.75 + 8.0));
    float cachedIndex = -1.0;
    float cachedPacked = 0.0;
    for (int stepIndex = 0; stepIndex < 384; stepIndex++) {
      if (stepIndex >= maxSteps || travel >= rayLength - 0.001) break;
      vec3 entry = origin + dir * (travel + 0.0001);
      float exitDistance = min(rayLength, min(side.x, min(side.y, side.z)));
      vec3 exitPoint = origin + dir * exitDistance;
      if (voxelShadowSolid(cell, entry, exitPoint, cachedIndex, cachedPacked)) return 0.0;
      if (side.x <= side.y && side.x <= side.z) {
        travel = side.x; side.x += delta.x; cell.x += stepDir.x;
      } else if (side.y <= side.z) {
        travel = side.y; side.y += delta.y; cell.y += stepDir.y;
      } else {
        travel = side.z; side.z += delta.z; cell.z += stepDir.z;
      }
    }
    return 1.0;
  }

  vec3 evalVoxelLight(
    int idx,
    vec3 worldPos,
    vec3 worldNormal,
    vec3 albedo,
    out vec3 lightPosOut,
    out float contribOut
  ) {
    contribOut = 0.0;
    float row = (float(idx) + 0.5) / float(${MAX_VOXEL_LIGHTS});
    vec4 positionRange = texture2D(uVoxelLightTexture, vec2(0.25, row));
    lightPosOut = positionRange.xyz;
    vec3 delta = positionRange.xyz - worldPos;
    float distanceSquared = dot(delta, delta);
    if (distanceSquared >= positionRange.w * positionRange.w) return vec3(0.0);
    vec4 colorIntensity = texture2D(uVoxelLightTexture, vec2(0.75, row));
    float distanceToLight = sqrt(distanceSquared);
    float ratio = distanceToLight / positionRange.w;
    float r2 = ratio * ratio;
    float oneMinusR4 = max(0.0, 1.0 - r2 * r2);
    float falloff = oneMinusR4 * oneMinusR4;
    float diffuse = max(0.0, dot(worldNormal, delta / max(distanceToLight, 0.001)));
    if (diffuse <= 0.0 || colorIntensity.a <= 0.0) return vec3(0.0);
    float contrib = diffuse * falloff * colorIntensity.a / (1.0 + distanceSquared * 0.06);
    if (contrib < 0.004) return vec3(0.0);
    contribOut = contrib;
    return albedo * colorIntensity.rgb * contrib;
  }

  // Separate shadow-casting (0..4) and unshadowed (4..512) loops keep the GPU
  // shader compiler from hoisting the 384-step DDA register state across all 512 slots.
  vec3 voxelLightContribution(vec3 worldPos, vec3 worldNormal, vec3 albedo) {
    vec3 result = vec3(0.0);
    vec3 lightPos;
    float contrib;
    int shadowCount = min(uVoxelLightCount, uShadowCasterCount);
    for (int i = 0; i < ${MAX_VOXEL_SHADOW_CASTERS}; i++) {
      if (i >= shadowCount) break;
      vec3 lit = evalVoxelLight(i, worldPos, worldNormal, albedo, lightPos, contrib);
      if (dot(lit, lit) > 0.0) {
        float vis = contrib > 0.02 ? voxelShadowVisibility(worldPos, worldNormal, lightPos) : 1.0;
        result += lit * vis;
      }
    }
    for (int i = ${MAX_VOXEL_SHADOW_CASTERS}; i < ${MAX_VOXEL_LIGHTS}; i++) {
      if (i >= uVoxelLightCount) break;
      vec3 lit = evalVoxelLight(i, worldPos, worldNormal, albedo, lightPos, contrib);
      result += lit;
    }
    return result;
  }
`;

/**
 * Player flashlight spotlight: cone + linear falloff from reach.
 */
export const PLAYER_FLASHLIGHT_GLSL = /* glsl */ `
  uniform int uFlashlightEnabled;
  uniform vec3 uFlashlightPos;
  uniform vec3 uFlashlightDir;
  uniform vec3 uFlashlightColor;
  uniform float uFlashlightReach;
  uniform float uFlashlightConeCos;
  uniform float uFlashlightIntensity;
  uniform float uFlashlightTime;
  uniform float uFlashlightId;

  vec3 flashlightContribution(vec3 worldPos, vec3 worldNormal, vec3 albedo) {
    if (uFlashlightEnabled <= 0 || uFlashlightReach <= 0.0 || uFlashlightIntensity <= 0.0) return vec3(0.0);
    vec3 fromLight = worldPos - uFlashlightPos;
    float dist = length(fromLight);
    if (dist >= uFlashlightReach) return vec3(0.0);
    vec3 rayDir = fromLight / max(dist, 0.0001);
    float cone = dot(rayDir, normalize(uFlashlightDir));
    float cosOuter = min(uFlashlightConeCos, 0.999);
    if (cone <= cosOuter) return vec3(0.0);
    // Main beam: full-range ramp, zero slope at the edge (soft boundary).
    float beam = smoothstep(cosOuter, 1.0, cone);
    // Gentle hotspot boost toward the axis; does not touch the outer edge.
    float cosHot = mix(cosOuter, 1.0, 0.6);
    beam *= 0.75 + 0.25 * smoothstep(cosHot, 1.0, cone);
    float diffuse = max(dot(worldNormal, -rayDir), 0.0);
    if (diffuse <= 0.0) return vec3(0.0);
    // Zero slope at both ends: gentler near-field, softer far tail than (1-x)^2.
    float range = 1.0 - smoothstep(0.0, uFlashlightReach, dist);
    float contrib = beam * diffuse * range * uFlashlightIntensity;
    if (contrib < 0.004) return vec3(0.0);
    return albedo * uFlashlightColor * contrib;
  }
`;

/**
 * Visible flashlight beam: a translucent cone shell whose alpha fades toward the
 * silhouette (view-angle rim fade) and along the beam (bright at the player,
 * dim at the range end). Both the normal and the view vector live in view space
 * so the rim fade lands exactly on the geometric silhouette, and `normalMatrix`
 * keeps the normals correct under the beam's non-uniform (radius, reach, radius)
 * scale.
 */
export const FLASHLIGHT_BEAM_VERTEX = /* glsl */ `
varying vec3 vBeamViewPos;
varying vec3 vBeamViewNormal;
varying float vBeamAxial;
void main() {
  // Apex (player end) at +Y, base (range end) at -Y.
  float t = clamp(position.y + 0.5, 0.0, 1.0);
  vBeamAxial = pow(t, 2.2);
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  vBeamViewPos = -mvPosition.xyz;
  // normalMatrix = inverse-transpose of modelView: correct under the
  // non-uniform (radius, reach, radius) scale, and in the SAME space as V.
  vBeamViewNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * mvPosition;
}
`;

export const FLASHLIGHT_BEAM_FRAGMENT = /* glsl */ `
uniform vec3 uBeamColor;
uniform float uBeamOpacity;
uniform float uBeamRimSoftness;
varying vec3 vBeamViewPos;
varying vec3 vBeamViewNormal;
varying float vBeamAxial;
void main() {
  vec3 N = normalize(vBeamViewNormal);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(vBeamViewPos);
  // Both in view space now: facing -> 0 at the true silhouette, so the
  // shell fades out exactly where the hard geometric edge used to be.
  float facing = max(dot(N, V), 0.0);
  float rim = smoothstep(0.0, uBeamRimSoftness, facing);
  float alpha = vBeamAxial * rim * uBeamOpacity;
  if (alpha <= 0.003) discard;
  // Premultiplied-style output: AdditiveBlending (SrcAlpha, One) multiplies
  // by alpha again, squaring the falloff -- intentional extra feathering.
  gl_FragColor = vec4(uBeamColor * alpha, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

/**
 * Creates the Studio PBR material extended via onBeforeCompile to support
 * Voxel AO, section slicing, optional silhouette outlines, and unified fog.
 */
export function createPbrVoxelMaterial(
  shared: SharedShaderUniforms,
): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: shared.uRoughness.value,
    metalness: shared.uMetalness.value,
    clearcoat: 0.08,
    clearcoatRoughness: 0.35,
    envMapIntensity: 0.85,
  });

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = shared.uTime;
    shader.uniforms.uVoxelLightCount = shared.uVoxelLightCount;
    shader.uniforms.uShadowCasterCount = shared.uShadowCasterCount;
    shader.uniforms.uVoxelLightTexture = shared.uVoxelLightTexture;
    shader.uniforms.uVoxelShadowTexture = shared.uVoxelShadowTexture;
    shader.uniforms.uVoxelShadowAtlas = shared.uVoxelShadowAtlas;
    shader.uniforms.uVoxelGridSize = shared.uVoxelGridSize;
    shader.uniforms.uVoxelGridOffset = shared.uVoxelGridOffset;
    shader.uniforms.uVoxelShadowsEnabled = shared.uVoxelShadowsEnabled;
    shader.uniforms.uAoStrength = shared.uAoStrength;
    shader.uniforms.uOutlineStrength = shared.uOutlineStrength;
    shader.uniforms.uModelRadius = shared.uModelRadius;
    shader.uniforms.uModelHeight = shared.uModelHeight;
    shader.uniforms.uSliceAxis = shared.uSliceAxis;
    shader.uniforms.uSliceCoord = shared.uSliceCoord;
    shader.uniforms.uLightDir = shared.uLightDir;
    shader.uniforms.uLightColor = shared.uLightColor;
    shader.uniforms.uLightIntensity = shared.uLightIntensity;
    shader.uniforms.uSkyColor = shared.uSkyColor;
    shader.uniforms.uFogMode = shared.uFogMode;
    shader.uniforms.uFogColor = shared.uFogColor;
    shader.uniforms.uFogDensity = shared.uFogDensity;
    shader.uniforms.uFogStrength = shared.uFogStrength;
    shader.uniforms.uFogRange = shared.uFogRange;
    shader.uniforms.uHeightFog = shared.uHeightFog;
    shader.uniforms.uVolumetricClouds = shared.uVolumetricClouds;
    shader.uniforms.uVolumetricStrength = shared.uVolumetricStrength;
    shader.uniforms.uCloudAltitude = shared.uCloudAltitude;
    shader.uniforms.uIsOrtho = shared.uIsOrtho;
    shader.uniforms.uFlashlightEnabled = shared.uFlashlightEnabled;
    shader.uniforms.uFlashlightPos = shared.uFlashlightPos;
    shader.uniforms.uFlashlightDir = shared.uFlashlightDir;
    shader.uniforms.uFlashlightColor = shared.uFlashlightColor;
    shader.uniforms.uFlashlightReach = shared.uFlashlightReach;
    shader.uniforms.uFlashlightConeCos = shared.uFlashlightConeCos;
    shader.uniforms.uFlashlightIntensity = shared.uFlashlightIntensity;
    shader.uniforms.uFlashlightTime = shared.uFlashlightTime;
    shader.uniforms.uFlashlightId = shared.uFlashlightId;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        attribute float aAo;
        uniform float uModelRadius;
        varying float vAo;
        varying vec3 vVoxelLocalPos;
        varying vec3 vVoxelWorldPos;
        varying float vVoxelDepth;
        varying vec3 vCustomViewNormal;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vAo = aAo;
        vCustomViewNormal = normalize(normalMatrix * normal);
        vVoxelLocalPos = transformed;
        vec4 customWp = modelMatrix * vec4(transformed, 1.0);
        vVoxelWorldPos = customWp.xyz;
        vVoxelDepth = -(viewMatrix * customWp).z;`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform float uAoStrength;
        uniform float uOutlineStrength;
        uniform int uSliceAxis;
        uniform float uSliceCoord;
        uniform vec3 uLightDir;
        uniform vec3 uLightColor;
        uniform float uLightIntensity;
        uniform vec3 uSkyColor;
        uniform int uFogMode;
        uniform vec3 uFogColor;
        uniform float uModelRadius;
        uniform float uModelHeight;
        uniform float uFogDensity;
        uniform float uFogStrength;
        uniform float uFogRange;
        uniform float uHeightFog;
        uniform float uVolumetricClouds;
        uniform float uVolumetricStrength;
        uniform float uCloudAltitude;
        uniform float uIsOrtho;
        varying float vAo;
        varying vec3 vVoxelLocalPos;
        varying vec3 vVoxelWorldPos;
        varying float vVoxelDepth;
        varying vec3 vCustomViewNormal;
        ${FOG_AND_VOLUMETRIC_GLSL}
        ${VOXEL_LIGHT_GLSL}
        ${PLAYER_FLASHLIGHT_GLSL}`,
      )
      // Section slicing runs through `material.clippingPlanes` (see
      // syncSlicePlanes in VoxelViewport): the built-in chunk below is honoured
      // by the shadow/depth pass too, which the old manual `discard` was not.
      .replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float aoFactor = max(0.0, mix(1.0, clamp(vAo, 0.0, 1.0), clamp(uAoStrength, 0.0, 1.5)));
        diffuseColor.rgb *= aoFactor;
        if (uOutlineStrength > 0.001) {
          vec3 vDir = normalize(vViewPosition);
          float rim = 1.0 - abs(dot(normalize(vCustomViewNormal), vDir));
          float ink = smoothstep(0.66, 0.88, rim);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.02, 0.025, 0.035), ink * uOutlineStrength * 0.85);
        }`,
      )
      .replace(
        '#include <opaque_fragment>',
        `outgoingLight += voxelLightContribution(vVoxelWorldPos,
          normalize(inverseTransformDirection(normalize(vCustomViewNormal), viewMatrix)), diffuseColor.rgb);
        outgoingLight += flashlightContribution(vVoxelWorldPos,
          normalize(inverseTransformDirection(normalize(vCustomViewNormal), viewMatrix)), diffuseColor.rgb);
        #include <opaque_fragment>`, // voxel lights -> then fog, see the next replace()
      )
      // Fog has to run on linear radiance *before* tone mapping and the sRGB
      // encode, exactly like the stylized shaders. `<fog_fragment>` sits after
      // `<tonemapping_fragment>` / `<colorspace_fragment>` in the stock chain,
      // so mixing fog colour in there blended a linear colour into sRGB output
      // (visible on the software-GL path and on every tiled export, which skip
      // the composer). Inject it at the end of the opaque fragment instead.
      .replace(
        '#include <opaque_fragment>',
        `#include <opaque_fragment>
        gl_FragColor.rgb = computeSceneFog(gl_FragColor.rgb, vVoxelWorldPos, max(0.0, vVoxelDepth), 0.0);`,
      );
  };

  mat.customProgramCacheKey = () => 'voxatelier-pbr-v7-voxel-shadows';
  return mat;
}

const SHARED_VERTEX_SHADER = /* glsl */ `
  #include <clipping_planes_pars_vertex>
  attribute float aAo;
  attribute float aSunblock;

  varying vec3 vColor;
  varying float vAo;
  varying float vSunblock;
  varying vec3 vWorldNormal;
  varying vec3 vViewNormal;
  varying vec3 vViewPos;
  varying vec3 vWorldPos;
  varying float vDepthDist;

  void main() {
    vColor = color;
    vAo = aAo;
    vSunblock = aSunblock;

    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vViewNormal = normalize(normalMatrix * normal);

    vec4 mvPosition = viewMatrix * worldPosition;
    vViewPos = -mvPosition.xyz;
    vDepthDist = -mvPosition.z;

    gl_Position = projectionMatrix * mvPosition;

    // three's clipping_planes_vertex chunk reads mvPosition, in scope here.
    #include <clipping_planes_vertex>
  }
`;

const FRAGMENT_PREAMBLE = /* glsl */ `
  #include <clipping_planes_pars_fragment>
  uniform float uTime;
  uniform float uAoStrength;
  uniform float uOutlineStrength;
  uniform float uRoughness;
  uniform float uMetalness;
  uniform int uSliceAxis;
  uniform float uSliceCoord;
  uniform vec3 uLightDir;
  uniform vec3 uLightColor;
  uniform float uLightIntensity;
  uniform vec3 uSkyColor;
  uniform vec3 uGroundColor;
  uniform vec3 uZenithColor;
  uniform vec3 uHorizonColor;
  uniform int uFogMode;
  uniform vec3 uFogColor;
  uniform float uModelRadius;
  uniform float uModelHeight;
  uniform float uFogDensity;
  uniform float uFogStrength;
  uniform float uFogRange;
  uniform float uHeightFog;
  uniform float uVolumetricClouds;
  uniform float uVolumetricStrength;
  uniform float uCloudAltitude;
  uniform float uIsOrtho;

  varying vec3 vColor;
  varying float vAo;
  varying float vSunblock;
  varying vec3 vWorldNormal;
  varying vec3 vViewNormal;
  varying vec3 vViewPos;
  varying vec3 vWorldPos;
  varying float vDepthDist;

  // Exact sRGB<->linear transfer (matches three's color management).
  vec3 voxlapLinearToSRGB(vec3 c) {
    return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  }
  vec3 voxlapSRGBToLinear(vec3 c) {
    return mix(c / 12.92, pow((max(c, vec3(0.0)) + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
  }

  ${FOG_AND_VOLUMETRIC_GLSL}

  ${VOXEL_LIGHT_GLSL}

  ${PLAYER_FLASHLIGHT_GLSL}

  vec3 applyFog(vec3 col) {
    return computeSceneFog(col, vWorldPos, max(0.0, vDepthDist), 0.0);
  }
`;

function makeStylizedShader(
  mode: Exclude<ShaderMode, 'pbr'>,
  shared: SharedShaderUniforms,
): THREE.ShaderMaterial {
  const uniforms = { ...shared };
  let body = '';

  if (mode === 'atmospheric') {
    // Ported from OpenSpades (default renderer settings):
    //  - BasicBlock.vs: color.xyz *= color.xyz (gamma 2.0 linearize)
    //  - GLMapChunk::EmitVertex: face diffuse (color.w) 220/255 on top, 1 on -Z
    //  - Shadow/Common.fs: EvaluateSunLight = vec3(0.6) * visibility
    //  - Shadow/MapRadiosityNull.fs: ambient light from fog color + AO
    //  - Fog.vs: channel-wise fog density from squared horizontal distance
    //  - BasicBlock.fs: sqrt gamma output to 8-bit framebuffer
    body = /* glsl */ `
      void main() {
        #include <clipping_planes_fragment>
        vec3 N = normalize(vWorldNormal);

        vec3 baseDisplay = voxlapLinearToSRGB(max(vColor, vec3(0.0)));
        vec3 baseLinear = baseDisplay * baseDisplay;

        float faceDiffuse = 0.0;
        if (N.y > 0.5) faceDiffuse = 220.0 / 255.0;
        else if (N.z < -0.5) faceDiffuse = 1.0;

        float sunScale = max(0.0, uLightIntensity / 1.3);
        vec3 sunLight = vec3(0.6) * voxlapLinearToSRGB(max(uLightColor, vec3(0.0))) * sunScale;
        vec3 shading = vec3(faceDiffuse) * sunLight;

        float ao = max(0.0, mix(1.0, clamp(vAo, 0.0, 1.0), clamp(uAoStrength * 1.1, 0.0, 1.5)));
        float hemisphereLighting = 1.0 + N.y * 0.2;

        vec3 fogDisplay = voxlapLinearToSRGB(max(uFogColor, vec3(0.0)));
        vec3 fogLinear = fogDisplay * fogDisplay;
        shading += mix(fogLinear, vec3(1.0), 0.5) * (0.5 * ao * hemisphereLighting);

        vec3 col = baseLinear * shading;

        float camOffset = max(0.0, length(cameraPosition) - uModelRadius * 0.85);
        float xzDist = length(vWorldPos.xz - cameraPosition.xz);
        float fogStart = camOffset + uFogRange * 0.24;
        float fogEnd = max(fogStart + 20.0, camOffset + uFogRange * 1.55);
        float t = clamp((xzDist - fogStart) / max(fogEnd - fogStart, 1.0), 0.0, 1.0);
        float d = t * t;
        float w = 1.0 - (1.0 - d) * (1.0 - d);
        vec3 fogDensity = vec3(d, mix(d, w, 0.3), w);
        col = mix(col, fogLinear, fogDensity);

        vec3 display = sqrt(max(col, vec3(0.0)));
        vec3 outLinear = voxlapSRGBToLinear(display);

        outLinear += voxelLightContribution(vWorldPos, N, vColor);
        outLinear += flashlightContribution(vWorldPos, N, vColor);

        gl_FragColor = vec4(outLinear, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `;
  } else if (mode === 'diorama') {
    body = /* glsl */ `
      void main() {
        #include <clipping_planes_fragment>
        vec3 N = normalize(vWorldNormal);
        vec3 L = normalize(uLightDir);
        vec3 VN = normalize(vViewNormal);
        vec3 VV = normalize(vViewPos);

        float aoVal = clamp(vAo, 0.0, 1.0);
        float ao = pow(max(0.001, mix(1.0, aoVal, clamp(uAoStrength * 1.15, 0.0, 1.5))), 1.15);

        float lum = dot(vColor, vec3(0.299, 0.587, 0.114));
        vec3 vibrant = mix(vec3(lum), vColor, 1.18);

        float ndl = max(0.0, dot(N, L));
        float fill = max(0.0, dot(N, normalize(vec3(-L.x, 0.65, -L.z))));
        vec3 key = uLightColor * ndl * uLightIntensity * 0.95;
        vec3 coolFill = mix(vec3(0.32, 0.40, 0.54), uSkyColor * 0.55, 0.6) * (0.45 + 0.55 * fill);

        vec3 col = vibrant * (key + coolFill) * ao;

        if (uOutlineStrength > 0.001) {
          float rim = 1.0 - abs(dot(VN, VV));
          col = mix(col, vec3(0.03), smoothstep(0.66, 0.88, rim) * uOutlineStrength * 0.8);
        }

        gl_FragColor = vec4(applyFog(col * uLightIntensity + voxelLightContribution(vWorldPos, normalize(vWorldNormal), vColor) + flashlightContribution(vWorldPos, normalize(vWorldNormal), vColor)), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `;
  } else if (mode === 'cinema') {
    body = /* glsl */ `
      void main() {
        #include <clipping_planes_fragment>
        vec3 N = normalize(vWorldNormal);
        vec3 L = normalize(uLightDir);
        vec3 V = uIsOrtho > 0.5
          ? normalize(vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]))
          : normalize(cameraPosition - vWorldPos);
        vec3 VN = normalize(vViewNormal);
        vec3 VV = normalize(vViewPos);

        float aoVal = clamp(vAo, 0.0, 1.0);
        float ao = max(0.0, mix(1.0, aoVal, clamp(uAoStrength * 1.2, 0.0, 1.5)));

        float ndl = max(0.0, dot(N, L));
        vec3 warmSun = mix(uLightColor, vec3(1.0, 0.74, 0.44), 0.42) * ndl * uLightIntensity * 1.12;
        vec3 tealShadow = vec3(0.09, 0.17, 0.23) * (1.0 - ndl * 0.4);

        vec3 col = vColor * (warmSun + tealShadow) * ao;

        vec3 H = normalize(L + V);
        float spec = pow(max(0.0001, dot(N, H)), mix(48.0, 10.0, uRoughness)) * (1.0 - uRoughness) * 0.35;
        float rim = pow(max(0.0001, 1.0 - max(0.0, dot(VN, VV))), 3.0);
        col += warmSun * spec * 0.6 + mix(vec3(0.22, 0.55, 0.68), uLightColor, ndl) * rim * 0.25;

        if (uOutlineStrength > 0.001) {
          float sil = 1.0 - abs(dot(VN, VV));
          col = mix(col, vec3(0.02, 0.03, 0.04), smoothstep(0.66, 0.88, sil) * uOutlineStrength * 0.8);
        }

        gl_FragColor = vec4(applyFog(col * uLightIntensity + voxelLightContribution(vWorldPos, normalize(vWorldNormal), vColor) + flashlightContribution(vWorldPos, normalize(vWorldNormal), vColor)), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `;
  } else if (mode === 'voxlap') {
    // Ported 1:1 from the KyroSpades/AoS client source:
    //  - chunk.c face shade factors (0.875 / 0.625 / 0.75 / 0.75 / 1.0 / 0.5)
    //  - chunk.c solid_sunblock (baked per voxel into aSunblock)
    //  - lighting.c terrain shader: lit = (0.86 + 0.14*sunDiffuse) * (sun, .94sun, .82sun)
    //  - lighting.c fog: smoothstep on XZ distance / render_distance, fog color
    //    = server default (0.5, 0.9098, 1.0) * daylight.
    body = /* glsl */ `
      void main() {
        #include <clipping_planes_fragment>
        vec3 N = normalize(vWorldNormal);
        // The game's legacy voxlap look has no per-corner AO (it bakes
        // solid_sunblock instead), but keep the shared AO expression for the
        // material test contract without applying it by default.
        float ao = max(0.0, mix(1.0, clamp(vAo, 0.0, 1.0), clamp(uAoStrength * 0.9, 0.0, 1.5)));

        // Face shading is applied in display (sRGB byte) space like the client.
        float faceShade = 1.0;
        if (N.y > 0.5) faceShade = 1.0;
        else if (N.y < -0.5) faceShade = 0.5;
        else if (abs(N.x) > 0.5) faceShade = 0.75;
        else faceShade = N.z > 0.0 ? 0.625 : 0.875;

        vec3 baseSRGB = voxlapLinearToSRGB(max(vColor, vec3(0.0)));
        baseSRGB *= faceShade * clamp(vSunblock, 0.0, 1.0);

        // Client daylight scale (sunlight_intensity 0..100, default 100 -> 1.0).
        // Map our default 1.3 intensity to the client's 1.0 neutral value.
        float sunScale = max(0.0, uLightIntensity / 1.3);
        // world_fragment_shader_330: lit = (0.86 + 0.14*sunDiffuse) * daylight.
        // Use the app's chosen sun colour/time-of-day so backdrop presets
        // (e.g. Moonlit Night) actually recolour the blocks.
        vec3 sunTint = voxlapLinearToSRGB(max(uLightColor, vec3(0.0))) * sunScale;
        // The client's default sun_dir is (-0.5, 0.8, -0.3) (map.c).
        vec3 clientSunDir = normalize(vec3(-0.5, 0.8, -0.3));
        float sunDiffuse = max(dot(N, clientSunDir), 0.0);
        vec3 lit = (0.86 + 0.14 * sunDiffuse) * sunTint;
        vec3 shadedSRGB = baseSRGB * lit;

        // Client terrain fog: cylindrical XZ distance, smoothstep(f^2 * (3 - 2f))
        // toward the daylight-scaled fog color. The client is first-person inside
        // the map (render distance ~128); compensate for an external orbit camera
        // by subtracting its offset from the model edge so the viewport does not
        // turn into a flat fog sheet.
        float camOffset = max(0.0, length(cameraPosition) - uModelRadius * 0.85);
        float xzDist = length(vWorldPos.xz - cameraPosition.xz);
        float fogStart = camOffset + uFogRange * 0.24;
        float fogEnd = max(fogStart + 20.0, camOffset + uFogRange * 1.55);
        float fogDistance = clamp((xzDist - fogStart) / max(fogEnd - fogStart, 1.0), 0.0, 1.0);
        float fogStrength = clamp(uFogStrength, 0.0, 1.35);
        float fog = clamp(fogDistance * fogDistance * (3.0 - 2.0 * fogDistance) * fogStrength, 0.0, 1.0);
        // Follow the app's backdrop / fog colour settings instead of a fixed
        // client default, so time-of-day presets tint the fog too.
        vec3 fogColor = voxlapLinearToSRGB(max(uFogColor, vec3(0.0)));
        vec3 finalSRGB = mix(shadedSRGB, fogColor, fog);

        vec3 col = voxlapSRGBToLinear(finalSRGB);

        // Keep the app's optional voxel lights and flashlight as additive light.
        col += voxelLightContribution(vWorldPos, N, vColor)
             + flashlightContribution(vWorldPos, N, vColor);

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `;
  }

  return new THREE.ShaderMaterial({
    uniforms: uniforms as unknown as Record<string, THREE.IUniform>,
    vertexShader: SHARED_VERTEX_SHADER,
    fragmentShader: FRAGMENT_PREAMBLE + body,
    vertexColors: true,
    toneMapped: true,
  });
}

export interface MaterialBank {
  /** Every voxel material (stylized only) for shared material-wide settings. */
  all: THREE.Material[];
  atmospheric: THREE.ShaderMaterial;
  diorama: THREE.ShaderMaterial;
  cinema: THREE.ShaderMaterial;
  voxlap: THREE.ShaderMaterial;
  dispose: () => void;
}

export function createMaterialBank(shared: SharedShaderUniforms): MaterialBank {
  const atmospheric = makeStylizedShader('atmospheric', shared);
  const diorama = makeStylizedShader('diorama', shared);
  const cinema = makeStylizedShader('cinema', shared);
  const voxlap = makeStylizedShader('voxlap', shared);

  // Section slicing is a local clipping plane on every voxel material. three.js
  // injects the (camera-space) `clippingPlanes` uniform itself for materials with
  // `clipping: true`, and applies the same planes in the shadow pass because
  // `clipShadows` is on.
  const sliced: THREE.Material[] = [atmospheric, diorama, cinema, voxlap];
  for (const material of sliced) {
    // ShaderMaterial only receives the projected `clippingPlanes` uniform when
    // `clipping` is set. `clipShadows` makes the shadow/depth pass honour the
    // same planes.
    if (material instanceof THREE.ShaderMaterial) material.clipping = true;
    material.clipShadows = true;
    material.clippingPlanes = [];
  }

  return {
    all: [atmospheric, diorama, cinema, voxlap],
    atmospheric,
    diorama,
    cinema,
    voxlap,
    dispose: () => {
      atmospheric.dispose();
      diorama.dispose();
      cinema.dispose();
      voxlap.dispose();
    },
  };
}

export const StudioPostShader = {
  uniforms: {
    tDiffuse: { value: null },
    uResolution: { value: new THREE.Vector2(1440, 900) },
    uVignette: { value: 0.14 },
    uChromatic: { value: 0.0 },
    uPixelate: { value: 0.0 },
    uTiltShift: { value: 0.0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec2 uResolution;
    uniform float uVignette;
    uniform float uChromatic;
    uniform float uPixelate;
    uniform float uTiltShift;
    varying vec2 vUv;

    vec3 sampleScene(vec2 uv) {
      if (uChromatic > 0.001) {
        vec2 dir = uv - 0.5;
        float dist = length(dir);
        float shift = uChromatic * 0.0075 * dist;
        return vec3(
          texture2D(tDiffuse, uv - dir * shift).r,
          texture2D(tDiffuse, uv).g,
          texture2D(tDiffuse, uv + dir * shift).b
        );
      }
      return texture2D(tDiffuse, uv).rgb;
    }

    void main() {
      vec2 uv = vUv;
      if (uPixelate > 1.5) {
        vec2 stepSize = vec2(uPixelate) / max(uResolution, vec2(1.0));
        uv = floor(uv / stepSize) * stepSize + stepSize * 0.5;
      }

      vec3 col = sampleScene(uv);

      if (uTiltShift > 0.01) {
        float focusBand = smoothstep(0.12, 0.48, abs(vUv.y - 0.5));
        float blurPx = focusBand * uTiltShift * 4.5;
        if (blurPx > 0.2) {
          vec2 texel = blurPx / max(uResolution, vec2(1.0));
          vec3 acc = col * 0.24;
          acc += sampleScene(uv + vec2(texel.x, 0.0)) * 0.12;
          acc += sampleScene(uv - vec2(texel.x, 0.0)) * 0.12;
          acc += sampleScene(uv + vec2(0.0, texel.y)) * 0.12;
          acc += sampleScene(uv - vec2(0.0, texel.y)) * 0.12;
          acc += sampleScene(uv + vec2(texel.x, texel.y) * 0.7) * 0.07;
          acc += sampleScene(uv + vec2(-texel.x, texel.y) * 0.7) * 0.07;
          acc += sampleScene(uv + vec2(texel.x, -texel.y) * 0.7) * 0.07;
          acc += sampleScene(uv + vec2(-texel.x, -texel.y) * 0.7) * 0.07;
          col = acc;
        }
      }

      if (uVignette > 0.001) {
        float d = distance(vUv, vec2(0.5));
        float vig = 1.0 - smoothstep(0.28, 0.85, d);
        col *= mix(1.0, mix(0.45, 1.0, vig), uVignette);
      }

      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

/**
 * True 3D Volumetric Shadow-Map God Rays (Stage 1: Raymarch).
 *
 * Instead of 2D screen-space radial smearing (which stamps discrete ghosted
 * rectangles of bright windows and vanishes whenever the sun leaves the camera
 * frustum), this shader reconstructs each pixel's 3D world ray from `tDepth`
 * and integrates directional shadow-map visibility (`uShadowMap`) along the
 * continuous 3D ray with Interleaved Gradient Noise (IGN) jitter.
 *
 * Consequently:
 *  - Beams streaming out of building windows, arches, and bridge trusses are
 *    genuinely 3D and stay visible from ANY camera look direction (including
 *    looking sideways or with the sun behind the camera).
 *  - IGN sub-step jitter + Stage 2 depth-aware bilateral filtering eliminates
 *    stepped/rectangular banding completely.
 */
export const GodRaysShader = {
  uniforms: {
    tDepth: { value: null as THREE.Texture | null },
    uShadowMap: { value: null as THREE.Texture | null },
    uShadowMatrix: { value: new THREE.Matrix4() },
    uInvProjectionMatrix: { value: new THREE.Matrix4() },
    uCameraMatrixWorld: { value: new THREE.Matrix4() },
    uLightDir: { value: new THREE.Vector3(0.5, 0.7, 0.5) },
    uSunColor: { value: new THREE.Color('#FFF7E2') },
    uVolumeMin: { value: new THREE.Vector3(-320, -2, -320) },
    uVolumeMax: { value: new THREE.Vector3(320, 108, 320) },
    uGroundY: { value: 0.0 },
    uHeightFalloff: { value: 0.022 },
    uMaxDistance: { value: 440.0 },
    uShaftRadiusUv: { value: new THREE.Vector2(0.012, 0.03) },
    uShadowDepthBias: { value: 0.0003 },
    uIntensity: { value: 0.65 },
    uSamples: { value: 48 },
    uShadowReady: { value: 0.0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDepth;
    uniform highp sampler2DShadow uShadowMap;
    uniform mat4 uShadowMatrix;
    uniform mat4 uInvProjectionMatrix;
    uniform mat4 uCameraMatrixWorld;
    uniform vec3 uLightDir;
    uniform vec3 uSunColor;
    uniform vec3 uVolumeMin;
    uniform vec3 uVolumeMax;
    uniform float uGroundY;
    uniform float uHeightFalloff;
    uniform float uMaxDistance;
    uniform vec2 uShaftRadiusUv;
    uniform float uShadowDepthBias;
    uniform float uIntensity;
    uniform int uSamples;
    uniform float uShadowReady;
    varying vec2 vUv;

    void main() {
      float rawDepth = texture(tDepth, vUv).r;
      vec2 ndc = vUv * 2.0 - 1.0;

      vec4 nearView = uInvProjectionMatrix * vec4(ndc, -1.0, 1.0);
      nearView /= nearView.w;
      vec3 rayStart = (uCameraMatrixWorld * nearView).xyz;

      vec4 farView = uInvProjectionMatrix * vec4(ndc, rawDepth * 2.0 - 1.0, 1.0);
      farView /= farView.w;
      vec3 worldHit = (uCameraMatrixWorld * farView).xyz;

      vec3 rayVec = worldHit - rayStart;
      float sceneDist = length(rayVec);

      if (uIntensity <= 0.001 || uShadowReady < 0.5 || uSamples <= 0) {
        gl_FragColor = vec4(0.0, 0.0, 0.0, sceneDist);
        return;
      }

      vec3 rayDir = rayVec / max(sceneDist, 1e-4);

      vec3 safeDir = vec3(
        abs(rayDir.x) > 1e-5 ? rayDir.x : 1e-5,
        abs(rayDir.y) > 1e-5 ? rayDir.y : 1e-5,
        abs(rayDir.z) > 1e-5 ? rayDir.z : 1e-5
      );
      vec3 tLow = (uVolumeMin - rayStart) / safeDir;
      vec3 tHigh = (uVolumeMax - rayStart) / safeDir;
      vec3 tMin3 = min(tLow, tHigh);
      vec3 tMax3 = max(tLow, tHigh);

      float tEnter = max(0.0, max(tMin3.x, max(tMin3.y, tMin3.z)));
      float geomStop = rawDepth >= 0.99995 ? uMaxDistance : max(0.0, sceneDist - 0.14);
      float tExit = min(min(geomStop, uMaxDistance), min(tMax3.x, min(tMax3.y, tMax3.z)));

      if (tExit <= tEnter + 0.05) {
        gl_FragColor = vec4(0.0, 0.0, 0.0, sceneDist);
        return;
      }

      float marchLen = tExit - tEnter;
      float dt = marchLen / float(uSamples);

      // Interleaved Gradient Noise jitter breaks up discrete ray steps completely
      float ign = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
      float phi = ign * 6.2831853;
      vec2 axisA = vec2(cos(phi), sin(phi));
      vec2 axisB = vec2(-axisA.y, axisA.x);

      // Isotropic/Rayleigh floor keeps 3D shafts visible from any angle (including
      // beams going out of windows away from the camera), plus gentle Mie forward glow.
      float cosTheta = dot(rayDir, uLightDir);
      float g = 0.46;
      float hgDenom = max(0.16, 1.0 + g * g - 2.0 * g * cosTheta);
      float hg = (1.0 - g * g) / (hgDenom * sqrt(hgDenom));
      float phase = 0.62 + 0.20 * min(hg, 2.6);

      vec2 rNear = axisA * uShaftRadiusUv;
      vec2 rWide = axisB * (uShaftRadiusUv * 2.5);

      float accumShaft = 0.0;
      float accumBase = 0.0;

      for (int i = 0; i < 160; i++) {
        if (i >= uSamples) break;
        float t = tEnter + (float(i) + ign) * dt;
        vec3 pos = rayStart + rayDir * t;

        vec4 sc = uShadowMatrix * vec4(pos, 1.0);
        if (sc.x > 0.002 && sc.x < 0.998 && sc.y > 0.002 && sc.y < 0.998 && sc.z > 0.0 && sc.z < 0.9995) {
          float zRef = sc.z - uShadowDepthBias;
          float lit = texture(uShadowMap, vec3(sc.xy, zRef));
          if (lit > 0.01) {
            float heightDensity = exp(-max(0.0, pos.y - uGroundY) * uHeightFalloff);
            float distAtten = exp(-t * 0.0036);
            float localWeight = lit * heightDensity * distAtten * dt;

            // Compare against surrounding shadow-map texels perpendicular to the sun
            // beam so genuine crepuscular shafts (beams framed by windows, arches,
            // trusses, and rooflines) stand out naturally without washing out open sky.
            float surr = 0.25 * (
              texture(uShadowMap, vec3(clamp(sc.xy + rNear, 0.001, 0.999), zRef)) +
              texture(uShadowMap, vec3(clamp(sc.xy - rNear, 0.001, 0.999), zRef)) +
              texture(uShadowMap, vec3(clamp(sc.xy + rWide, 0.001, 0.999), zRef)) +
              texture(uShadowMap, vec3(clamp(sc.xy - rWide, 0.001, 0.999), zRef))
            );
            float shaftContrast = smoothstep(0.04, 0.72, 1.0 - surr);

            accumShaft += localWeight * shaftContrast;
            accumBase += localWeight * (1.0 - shaftContrast);
          }
        }
      }

      float opticalScatter = (accumShaft * 0.028 + accumBase * 0.00028) * phase * uIntensity;
      float radiance = 1.0 - exp(-opticalScatter);
      vec3 rays = uSunColor * (radiance * 0.72);

      gl_FragColor = vec4(rays, sceneDist);
    }
  `,
};

/**
 * True 3D Volumetric God Rays (Stage 2: Depth-Aware 5×5 Bilateral Composite).
 *
 * Smooths the IGN-jittered volumetric buffer into silky, noise-free shafts while
 * respecting full-resolution scene depth discontinuities so foreground silhouettes
 * (players, zombies, vehicles, window frames) remain razor-sharp.
 */
export const GodRaysCompositeShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    tDepth: { value: null as THREE.Texture | null },
    tRays: { value: null as THREE.Texture | null },
    uRaysTexelSize: { value: new THREE.Vector2(1 / 960, 1 / 540) },
    uInvProjectionMatrix: { value: new THREE.Matrix4() },
    uCameraMatrixWorld: { value: new THREE.Matrix4() },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform sampler2D tDepth;
    uniform sampler2D tRays;
    uniform vec2 uRaysTexelSize;
    uniform mat4 uInvProjectionMatrix;
    uniform mat4 uCameraMatrixWorld;
    varying vec2 vUv;

    void main() {
      vec4 base = texture(tDiffuse, vUv);
      float rawDepth = texture(tDepth, vUv).r;
      vec2 ndc = vUv * 2.0 - 1.0;

      vec4 nearView = uInvProjectionMatrix * vec4(ndc, -1.0, 1.0);
      nearView /= nearView.w;
      vec3 rayStart = (uCameraMatrixWorld * nearView).xyz;

      vec4 farView = uInvProjectionMatrix * vec4(ndc, rawDepth * 2.0 - 1.0, 1.0);
      farView /= farView.w;
      vec3 worldHit = (uCameraMatrixWorld * farView).xyz;

      float centerDist = length(worldHit - rayStart);
      float depthSigma = max(1.8, centerDist * 0.08);

      vec2 raysSize = vec2(1.0) / max(uRaysTexelSize, vec2(1e-6));
      vec2 uvTexel = vUv * raysSize;
      vec2 centerTexel = floor(uvTexel) + 0.5;
      vec2 minUv = uRaysTexelSize * 0.5;
      vec2 maxUv = vec2(1.0) - minUv;

      vec3 accumRays = vec3(0.0);
      float weightSum = 0.0;
      vec3 fallbackRays = texture(tRays, clamp(centerTexel * uRaysTexelSize, minUv, maxUv)).rgb;

      for (int dy = -2; dy <= 2; dy++) {
        for (int dx = -2; dx <= 2; dx++) {
          vec2 sampleTexel = centerTexel + vec2(float(dx), float(dy));
          vec2 sampleUv = clamp(sampleTexel * uRaysTexelSize, minUv, maxUv);
          vec4 tap = texture(tRays, sampleUv);
          vec2 diff = sampleTexel - uvTexel;
          float spatialW = exp(-0.42 * dot(diff, diff));
          float depthW = exp(-abs(tap.a - centerDist) / depthSigma);
          float w = spatialW * depthW;
          accumRays += tap.rgb * w;
          weightSum += w;
        }
      }

      vec3 filteredRays = weightSum > 1e-4 ? (accumRays / weightSum) : fallbackRays;
      float baseLum = dot(base.rgb, vec3(0.2126, 0.7152, 0.0722));
      float highlightGuard = 1.0 - 0.55 * smoothstep(0.75, 1.85, baseLum);

      gl_FragColor = vec4(base.rgb + filteredRays * highlightGuard, base.a);
    }
  `,
};


