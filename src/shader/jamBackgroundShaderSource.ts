export const jamBackgroundShaderSource = `
uniform vec2 uResolution;
uniform float uTime;
uniform float uEnergy;
uniform float uPulse;
uniform float uFlash;
uniform float uBlobCount;
uniform float uBlobScale;
uniform float uColorDrift;
uniform float uJellyStrength;
uniform vec3 uTopColor;
uniform vec3 uBottomColor;
uniform vec3 uPrimaryBlobColor;
uniform vec3 uSecondaryBlobColor;
uniform vec3 uAccentBlobColor;
uniform vec3 uFlashColor;
uniform float uGrainStrength;
uniform float uVignetteStrength;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
}

float pingPong01(float value) {
  return 1.0 - abs(1.0 - 2.0 * fract(value));
}

vec3 pastelize(vec3 color, float amount) {
  return mix(color, vec3(1.0), amount);
}

float blob(vec2 uv, vec2 center, float radius) {
  float normalizedDistance = distance(uv, center) / max(radius, 0.0001);
  float falloff = exp(-normalizedDistance * normalizedDistance * 8.6);
  return pow(falloff, 1.02);
}

float enabledBlob(float blobIndex, float blobCount) {
  return step(blobIndex, blobCount + 0.001);
}

vec3 driftColor(vec3 base, float time, float seed, float amount) {
  float blendA = 0.5 + 0.5 * sin(time * 0.63 + seed);
  float blendB = 0.5 + 0.5 * cos(time * 0.41 + seed * 1.7);
  float brightness = 1.03 + sin(time * 0.58 + seed * 2.1) * 0.03 * amount;

  vec3 shiftedA = mix(base, base.gbr, 0.18 * blendA * amount);
  vec3 shiftedB = mix(shiftedA, base.brg, 0.12 * blendB * amount);

  return clamp(shiftedB * brightness, 0.0, 1.0);
}

vec2 jellyWarp(vec2 uv, float time, float amount) {
  float waveX = sin((uv.y * 13.0) + (time * 1.55)) * 0.010;
  float waveY = cos((uv.x * 11.0) - (time * 1.22)) * 0.012;
  float noiseX = (noise((uv * 5.0) + vec2(time * 0.42, -time * 0.21)) - 0.5) * 0.020;
  float noiseY = (noise((uv * 4.0) + vec2(-time * 0.36, time * 0.31)) - 0.5) * 0.020;

  return vec2(waveX + noiseX, waveY + noiseY) * amount;
}

float jellyRadius(float baseRadius, float pulse, float time, float seed, float amount) {
  float wobble = sin(time * (1.15 + seed * 0.08) + seed) * 0.04;
  float breathe = cos(time * (0.88 + seed * 0.05) - seed) * 0.025;
  return baseRadius * (1.0 + (wobble + breathe) * amount) + pulse * 0.005 * amount;
}

half4 main(vec2 position) {
  vec2 uv = position / uResolution;
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  float energy = uEnergy;
  float pulse = uPulse;
  float blobScale = uBlobScale;
  // Keep spatial motion tied to absolute time so mode changes do not teleport blobs.
  float colorTime = uTime * 0.11;
  float jellyTime = uTime * 0.92;
  float time = uTime * 0.28;
  vec3 topColor = driftColor(uTopColor, colorTime, 0.15, uColorDrift * 0.7);
  vec3 bottomColor = driftColor(uBottomColor, colorTime, 0.85, uColorDrift * 0.8);
  vec3 primaryBlobColor = driftColor(uPrimaryBlobColor, colorTime, 1.25, uColorDrift);
  vec3 secondaryBlobColor = driftColor(uSecondaryBlobColor, colorTime, 2.15, uColorDrift);
  vec3 accentBlobColor = driftColor(uAccentBlobColor, colorTime, 3.05, uColorDrift);
  vec3 skyBlobColor = pastelize(mix(primaryBlobColor, vec3(0.74, 0.94, 1.0), 0.35), 0.14);
  vec3 peachBlobColor = pastelize(mix(accentBlobColor, secondaryBlobColor, 0.22), 0.18);
  vec3 lavenderBlobColor = pastelize(mix(primaryBlobColor, secondaryBlobColor, 0.58), 0.16);
  vec3 mintBlobColor = pastelize(mix(primaryBlobColor, accentBlobColor, 0.34), 0.2);
  vec3 roseBlobColor = pastelize(mix(secondaryBlobColor, accentBlobColor, 0.48), 0.12);
  vec3 butterBlobColor = pastelize(mix(accentBlobColor, vec3(1.0, 0.92, 0.68), 0.42), 0.08);

  vec3 color = mix(topColor, bottomColor, uv.y);

  vec2 warpedUv = uv + jellyWarp(uv, jellyTime, uJellyStrength);
  vec2 scaledUv = vec2(warpedUv.x * aspect, warpedUv.y);
  vec2 primaryCenter = vec2(
    0.22 + 0.16 * sin(time * 0.92) + 0.04 * cos(time * 0.51 + 1.1),
    0.26 + 0.12 * cos(time * 1.08) + 0.03 * sin(time * 0.72)
  );
  vec2 secondaryCenter = vec2(
    0.78 + 0.12 * cos(time * 0.74 + 0.3),
    0.38 + 0.14 * sin(time * 1.22) + 0.03 * cos(time * 0.62)
  );
  vec2 accentCenter = vec2(
    0.52 + 0.17 * sin(time * 1.02 + 0.5),
    0.78 + 0.1 * cos(time * 0.84 + 1.4)
  );
  vec2 fourthCenter = vec2(
    0.14 + 0.13 * cos(time * 1.18 + 0.2),
    0.68 + 0.1 * sin(time * 0.95 + 1.3)
  );
  vec2 fifthCenter = vec2(
    0.86 + 0.1 * sin(time * 0.76 + 2.2),
    0.18 + 0.09 * cos(time * 1.34 + 0.7)
  );
  vec2 sixthCenter = vec2(
    0.72 + 0.16 * cos(time * 0.66 + 1.8),
    0.62 + 0.12 * sin(time * 0.98 + 0.4)
  );
  vec2 seventhCenter = vec2(
    -0.12 + 1.24 * fract(time * 0.058 + 0.18),
    0.24 + 0.16 * sin(time * 0.72 + 1.2)
  );
  vec2 eighthCenter = vec2(
    1.12 - 1.22 * fract(time * 0.052 + 0.41),
    0.72 + 0.14 * cos(time * 0.63 + 0.8)
  );
  vec2 ninthCenter = vec2(
    0.16 + 0.72 * pingPong01(time * 0.038 + 0.64),
    -0.14 + 1.28 * fract(time * 0.044 + 0.15)
  );
  vec2 tenthCenter = vec2(
    0.82 - 0.74 * pingPong01(time * 0.042 + 0.08),
    1.14 - 1.26 * fract(time * 0.047 + 0.53)
  );
  vec2 eleventhCenter = vec2(
    -0.1 + 1.2 * fract(time * 0.05 + 0.72),
    0.54 + 0.18 * cos(time * 0.92 + 2.2)
  );
  vec2 twelfthCenter = vec2(
    1.1 - 1.16 * fract(time * 0.046 + 0.89),
    0.18 + 0.2 * sin(time * 1.06 + 0.6)
  );
  vec2 thirteenthCenter = vec2(
    0.24 + 0.62 * pingPong01(time * 0.035 + 0.37),
    0.12 + 0.26 * sin(time * 0.74 + 1.5)
  );
  vec2 fourteenthCenter = vec2(
    0.72 - 0.58 * pingPong01(time * 0.039 + 0.21),
    0.86 + 0.12 * cos(time * 0.68 + 0.4)
  );
  vec2 fifteenthCenter = vec2(
    0.48 + 0.2 * cos(time * 0.55 + 2.8),
    0.42 + 0.16 * sin(time * 1.18 + 2.1)
  );

  float primaryBlob = blob(
    scaledUv,
    vec2(primaryCenter.x * aspect, primaryCenter.y),
    jellyRadius((0.44 + 0.06 * pulse) * blobScale, pulse, jellyTime, 0.9, uJellyStrength)
  );
  float secondaryBlob = blob(
    scaledUv,
    vec2(secondaryCenter.x * aspect, secondaryCenter.y),
    jellyRadius((0.36 + 0.05 * pulse) * blobScale, pulse, jellyTime, 1.8, uJellyStrength)
  );
  float accentBlob = blob(
    scaledUv,
    vec2(accentCenter.x * aspect, accentCenter.y),
    jellyRadius((0.42 + 0.07 * pulse) * blobScale, pulse, jellyTime, 2.7, uJellyStrength)
  );
  float fourthBlob = blob(
    scaledUv,
    vec2(fourthCenter.x * aspect, fourthCenter.y),
    jellyRadius((0.30 + 0.04 * pulse) * blobScale, pulse, jellyTime, 3.6, uJellyStrength)
  );
  float fifthBlob = blob(
    scaledUv,
    vec2(fifthCenter.x * aspect, fifthCenter.y),
    jellyRadius((0.27 + 0.05 * pulse) * blobScale, pulse, jellyTime, 4.5, uJellyStrength)
  );
  float sixthBlob = blob(
    scaledUv,
    vec2(sixthCenter.x * aspect, sixthCenter.y),
    jellyRadius((0.35 + 0.05 * pulse) * blobScale, pulse, jellyTime, 5.4, uJellyStrength)
  );
  float seventhBlob = blob(
    scaledUv,
    vec2(seventhCenter.x * aspect, seventhCenter.y),
    jellyRadius((0.26 + 0.04 * pulse) * blobScale, pulse, jellyTime, 6.3, uJellyStrength)
  );
  float eighthBlob = blob(
    scaledUv,
    vec2(eighthCenter.x * aspect, eighthCenter.y),
    jellyRadius((0.24 + 0.04 * pulse) * blobScale, pulse, jellyTime, 7.2, uJellyStrength)
  );
  float ninthBlob = blob(
    scaledUv,
    vec2(ninthCenter.x * aspect, ninthCenter.y),
    jellyRadius((0.23 + 0.03 * pulse) * blobScale, pulse, jellyTime, 8.1, uJellyStrength)
  );
  float tenthBlob = blob(
    scaledUv,
    vec2(tenthCenter.x * aspect, tenthCenter.y),
    jellyRadius((0.22 + 0.04 * pulse) * blobScale, pulse, jellyTime, 9.0, uJellyStrength)
  );
  float eleventhBlob = blob(
    scaledUv,
    vec2(eleventhCenter.x * aspect, eleventhCenter.y),
    jellyRadius((0.21 + 0.03 * pulse) * blobScale, pulse, jellyTime, 9.9, uJellyStrength)
  );
  float twelfthBlob = blob(
    scaledUv,
    vec2(twelfthCenter.x * aspect, twelfthCenter.y),
    jellyRadius((0.22 + 0.03 * pulse) * blobScale, pulse, jellyTime, 10.8, uJellyStrength)
  );
  float thirteenthBlob = blob(
    scaledUv,
    vec2(thirteenthCenter.x * aspect, thirteenthCenter.y),
    jellyRadius((0.19 + 0.03 * pulse) * blobScale, pulse, jellyTime, 11.7, uJellyStrength)
  );
  float fourteenthBlob = blob(
    scaledUv,
    vec2(fourteenthCenter.x * aspect, fourteenthCenter.y),
    jellyRadius((0.20 + 0.03 * pulse) * blobScale, pulse, jellyTime, 12.6, uJellyStrength)
  );
  float fifteenthBlob = blob(
    scaledUv,
    vec2(fifteenthCenter.x * aspect, fifteenthCenter.y),
    jellyRadius((0.18 + 0.03 * pulse) * blobScale, pulse, jellyTime, 13.5, uJellyStrength)
  );

  float primaryWeight = primaryBlob * enabledBlob(1.0, uBlobCount);
  float secondaryWeight = secondaryBlob * enabledBlob(2.0, uBlobCount);
  float accentWeight = accentBlob * enabledBlob(3.0, uBlobCount);
  float fourthWeight = fourthBlob * enabledBlob(4.0, uBlobCount);
  float fifthWeight = fifthBlob * enabledBlob(5.0, uBlobCount);
  float sixthWeight = sixthBlob * enabledBlob(6.0, uBlobCount);
  float seventhWeight = seventhBlob * enabledBlob(7.0, uBlobCount);
  float eighthWeight = eighthBlob * enabledBlob(8.0, uBlobCount);
  float ninthWeight = ninthBlob * enabledBlob(9.0, uBlobCount);
  float tenthWeight = tenthBlob * enabledBlob(10.0, uBlobCount);
  float eleventhWeight = eleventhBlob * enabledBlob(11.0, uBlobCount);
  float twelfthWeight = twelfthBlob * enabledBlob(12.0, uBlobCount);
  float thirteenthWeight = thirteenthBlob * enabledBlob(13.0, uBlobCount);
  float fourteenthWeight = fourteenthBlob * enabledBlob(14.0, uBlobCount);
  float fifteenthWeight = fifteenthBlob * enabledBlob(15.0, uBlobCount);
  float totalBlobWeight =
    primaryWeight +
    secondaryWeight +
    accentWeight +
    fourthWeight +
    fifthWeight +
    sixthWeight +
    seventhWeight +
    eighthWeight +
    ninthWeight +
    tenthWeight +
    eleventhWeight +
    twelfthWeight +
    thirteenthWeight +
    fourteenthWeight +
    fifteenthWeight;

  vec3 mergedBlobColor =
    primaryBlobColor * primaryWeight +
    secondaryBlobColor * secondaryWeight +
    accentBlobColor * accentWeight +
    mix(primaryBlobColor, accentBlobColor, 0.38) * fourthWeight +
    mix(secondaryBlobColor, primaryBlobColor, 0.48) * fifthWeight +
    lavenderBlobColor * sixthWeight +
    mintBlobColor * seventhWeight +
    peachBlobColor * eighthWeight +
    skyBlobColor * ninthWeight +
    roseBlobColor * tenthWeight +
    butterBlobColor * eleventhWeight +
    pastelize(mix(primaryBlobColor, skyBlobColor, 0.38), 0.08) * twelfthWeight +
    pastelize(mix(secondaryBlobColor, roseBlobColor, 0.44), 0.06) * thirteenthWeight +
    pastelize(mix(accentBlobColor, mintBlobColor, 0.46), 0.1) * fourteenthWeight +
    pastelize(mix(peachBlobColor, lavenderBlobColor, 0.5), 0.08) * fifteenthWeight;

  if (totalBlobWeight > 0.0001) {
    mergedBlobColor /= totalBlobWeight;
  }

  vec2 fieldGradient =
    (scaledUv - vec2(primaryCenter.x * aspect, primaryCenter.y)) * primaryWeight +
    (scaledUv - vec2(secondaryCenter.x * aspect, secondaryCenter.y)) * secondaryWeight +
    (scaledUv - vec2(accentCenter.x * aspect, accentCenter.y)) * accentWeight +
    (scaledUv - vec2(fourthCenter.x * aspect, fourthCenter.y)) * fourthWeight +
    (scaledUv - vec2(fifthCenter.x * aspect, fifthCenter.y)) * fifthWeight +
    (scaledUv - vec2(sixthCenter.x * aspect, sixthCenter.y)) * sixthWeight +
    (scaledUv - vec2(seventhCenter.x * aspect, seventhCenter.y)) * seventhWeight +
    (scaledUv - vec2(eighthCenter.x * aspect, eighthCenter.y)) * eighthWeight +
    (scaledUv - vec2(ninthCenter.x * aspect, ninthCenter.y)) * ninthWeight +
    (scaledUv - vec2(tenthCenter.x * aspect, tenthCenter.y)) * tenthWeight +
    (scaledUv - vec2(eleventhCenter.x * aspect, eleventhCenter.y)) * eleventhWeight +
    (scaledUv - vec2(twelfthCenter.x * aspect, twelfthCenter.y)) * twelfthWeight +
    (scaledUv - vec2(thirteenthCenter.x * aspect, thirteenthCenter.y)) * thirteenthWeight +
    (scaledUv - vec2(fourteenthCenter.x * aspect, fourteenthCenter.y)) * fourteenthWeight +
    (scaledUv - vec2(fifteenthCenter.x * aspect, fifteenthCenter.y)) * fifteenthWeight;
  vec2 gradientDir = totalBlobWeight > 0.0001
    ? fieldGradient / totalBlobWeight
    : vec2(0.0);
  vec3 jellyNormal = normalize(vec3(-gradientDir.x * 5.2, -gradientDir.y * 5.2, 1.0));

  float jellyBody = smoothstep(0.42, 1.02, totalBlobWeight);
  float jellyCore = smoothstep(0.84, 1.7, totalBlobWeight);
  float jellyEdge = clamp(jellyBody - jellyCore, 0.0, 1.0);
  float jellyMerge = smoothstep(0.98, 1.72, totalBlobWeight) * (0.76 + 0.18 * uJellyStrength);
  float jellyShadow = jellyBody * (1.0 - jellyCore) * (0.05 + 0.03 * uJellyStrength);

  vec3 lightDir = normalize(vec3(-0.48, -0.58, 0.66));
  float diffuse = clamp(dot(jellyNormal, lightDir), 0.0, 1.0);
  float specular = pow(
    clamp(dot(reflect(-lightDir, jellyNormal), vec3(0.0, 0.0, 1.0)), 0.0, 1.0),
    26.0
  );
  float fresnel = pow(1.0 - max(jellyNormal.z, 0.0), 2.6);

  vec2 refractionOffset =
    jellyNormal.xy * (0.024 + 0.016 * jellyCore) * (0.42 + 0.58 * uJellyStrength);
  float refractedMix = clamp(
    uv.y + refractionOffset.y + 0.03 * sin((uv.x + refractionOffset.x) * 4.0 + time * 0.5),
    0.0,
    1.0
  );
  vec3 refractedBase = mix(topColor, bottomColor, refractedMix);
  vec3 jellyTint = mix(refractedBase, mergedBlobColor, 0.62 + 0.06 * energy);
  vec3 jellyInner = mix(jellyTint, mergedBlobColor, 0.22 + 0.18 * diffuse);
  vec3 jellySpecColor = mix(uFlashColor, vec3(1.0), 0.35);
  vec3 jellyRimColor = mix(mergedBlobColor, uFlashColor, 0.22);

  color = mix(color, jellyTint, jellyBody * 0.74);
  color = mix(color, jellyInner, jellyCore * 0.5);
  color += jellySpecColor * specular * jellyBody * (0.22 + 0.1 * jellyEdge);
  color += jellyRimColor * fresnel * jellyEdge * 0.045;
  color = mix(color, mix(jellyTint, jellyInner, 0.4) * 0.94, jellyMerge * 0.18);
  color *= 1.0 - jellyShadow;

  float gooeyField =
    primaryWeight +
    secondaryWeight +
    accentWeight +
    fourthWeight +
    fifthWeight +
    sixthWeight +
    seventhWeight +
    eighthWeight +
    ninthWeight +
    tenthWeight +
    eleventhWeight +
    twelfthWeight +
    thirteenthWeight +
    fourteenthWeight +
    fifteenthWeight;
  float gooeyBridge = (1.0 - exp(-max(gooeyField - 0.72, 0.0) * 1.1)) * uJellyStrength;
  vec3 gooeyTint = mix(jellyTint, mix(primaryBlobColor, accentBlobColor, 0.52), 0.2);
  color = mix(color, gooeyTint, gooeyBridge * 0.05);

  vec3 ambientLift = mix(
    vec3(0.18, 0.12, 0.22),
    vec3(0.07, 0.06, 0.12),
    clamp(uv.y, 0.0, 1.0)
  );
  color += ambientLift * 0.16;

  // Keep a slightly dimmer text-safe pocket near the center so foreground UI remains readable.
  vec2 textSafeOffset = vec2(
    (uv.x - 0.5) * aspect * 0.92,
    (uv.y - 0.48) * 1.28
  );
  float textSafeZone = 1.0 - smoothstep(0.06, 0.4, length(textSafeOffset));
  color *= 1.0 - (0.06 * textSafeZone);

  float grain = noise(uv * (8.0 + pulse * 2.0) + vec2(time * 0.16, -time * 0.11)) - 0.5;
  color += grain * (uGrainStrength * (0.6 + 0.4 * energy)) * (1.0 - jellyBody * 0.78);

  float ripple = 0.5 + 0.5 * sin((uv.y * 18.0) - (time * 3.2));
  color += ripple * 0.014 * pulse;

  color = max(color, vec3(0.0));
  color = color / (vec3(1.0) + color * 0.035);
  color *= 1.08;
  float luminance = dot(color, vec3(0.2126, 0.7152, 0.0722));
  color = mix(vec3(luminance), color, 1.12);
  color = clamp((color - 0.5) * 1.08 + 0.5, 0.0, 1.0);

  float vignette = smoothstep(1.18, 0.28, distance(uv, vec2(0.5, 0.5)));
  color *= mix(1.0, vignette, uVignetteStrength);
  color = mix(color, uFlashColor, min(uFlash * 0.42, 1.0));

  return half4(color, 1.0);
}
`;
