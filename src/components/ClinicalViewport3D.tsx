import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  AnatomicalZoneId,
  ClinicalCase,
  ExamStage,
  ExamTool,
  NineRegionId,
  OverlayGridMode,
  PatientReactionLevel,
} from '../types/clinical';

export type CameraPreset = 'oblique' | 'top' | 'tangential' | 'patient_face';

interface ClinicalViewport3DProps {
  clinicalCase: ClinicalCase;
  activeStage: ExamStage;
  activeTool: ExamTool;
  overlayGrid: OverlayGridMode;
  showOrgans: boolean;
  lang: 'en' | 'ar';
  cameraPreset: CameraPreset;
  reactionLevel: PatientReactionLevel;
  activeZone: AnatomicalZoneId | null;
  isListening: boolean;
  onZoneInteract: (zone: AnatomicalZoneId, hitPoint: { x: number; z: number }) => void;
  onZoneHover?: (zone: AnatomicalZoneId | null) => void;
}

// Reusable module-level math objects (zero GC in animation loop)
const _targetCamPos = new THREE.Vector3();
const _targetCtrl = new THREE.Vector3();
const _pointer = new THREE.Vector2();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

/**
 * Generates a high-resolution (1536x1536) anatomical dermal skin texture
 * with realistic pores/subsurface shading, anatomical rectus & costal contours,
 * clinical pathologies (scars, striae, jaundice, caput medusae, umbilicus),
 * and bilingual 4-quadrant / 9-region overlays.
 */
function createAbdomenSkinTexture(
  clinicalCase: ClinicalCase,
  gridMode: OverlayGridMode,
  lang: 'en' | 'ar',
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 1536;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const vp = clinicalCase.visualProfile;

  // Base warm human skin tone
  ctx.fillStyle = vp.skinTone;
  ctx.fillRect(0, 0, size, size);

  if (vp.jaundiceTint > 0) {
    ctx.fillStyle = `rgba(218, 178, 52, ${vp.jaundiceTint * 0.36})`;
    ctx.fillRect(0, 0, size, size);
  }

  // Subtle organic skin micro-variation (subsurface warmth & natural mottling)
  for (let i = 0; i < 420; i++) {
    const rx = ((i * 7919) % size);
    const ry = ((i * 6271) % size);
    const rad = 18 + (i % 45);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 224, 200, 0.025)' : 'rgba(120, 68, 46, 0.025)';
    ctx.beginPath();
    ctx.arc(rx, ry, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lateral cylindrical anatomical flank shading
  const lateralGrad = ctx.createLinearGradient(0, 0, size, 0);
  lateralGrad.addColorStop(0, 'rgba(38, 18, 10, 0.32)');
  lateralGrad.addColorStop(0.14, 'rgba(55, 28, 16, 0.14)');
  lateralGrad.addColorStop(0.32, 'rgba(255, 240, 228, 0.05)');
  lateralGrad.addColorStop(0.5, 'rgba(255, 246, 238, 0.09)');
  lateralGrad.addColorStop(0.68, 'rgba(255, 240, 228, 0.05)');
  lateralGrad.addColorStop(0.86, 'rgba(55, 28, 16, 0.14)');
  lateralGrad.addColorStop(1, 'rgba(38, 18, 10, 0.32)');
  ctx.fillStyle = lateralGrad;
  ctx.fillRect(0, 0, size, size);

  // Subtle anatomical linea alba & semilunar lines (rectus abdominis border shading)
  ctx.strokeStyle = 'rgba(115, 70, 52, 0.13)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(size / 2, 135);
  ctx.lineTo(size / 2, 1340);
  ctx.stroke();

  if (vp.distensionFactor < 0.4) {
    // Subtle rectus semilunar shadows on non-distended abdomens
    ctx.strokeStyle = 'rgba(115, 70, 52, 0.08)';
    ctx.lineWidth = 14;
    [-165, 165].forEach((offset) => {
      ctx.beginPath();
      ctx.moveTo(size / 2 + offset, 260);
      ctx.quadraticCurveTo(size / 2 + offset * 1.12, 740, size / 2 + offset * 0.72, 1280);
      ctx.stroke();
    });
  }

  // Subcostal margin shading
  ctx.strokeStyle = 'rgba(100, 60, 42, 0.17)';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(210, 390);
  ctx.quadraticCurveTo(size / 2, 140, size - 210, 390);
  ctx.stroke();

  // Inguinal crease shading at inferior border
  ctx.strokeStyle = 'rgba(95, 55, 38, 0.18)';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(190, 1260);
  ctx.quadraticCurveTo(size / 2, 1440, size - 190, 1260);
  ctx.stroke();

  // Striae (stretch marks)
  if (vp.striaeVisible) {
    ctx.strokeStyle =
      vp.striaeColor === 'purple' ? 'rgba(148, 72, 112, 0.38)' : 'rgba(245, 238, 232, 0.44)';
    ctx.lineWidth = 5;
    for (let i = 0; i < 16; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const xStart = size / 2 + side * (210 + ((i * 29) % 230));
      const yStart = 530 + ((i * 67) % 520);
      ctx.beginPath();
      ctx.moveTo(xStart, yStart);
      ctx.quadraticCurveTo(xStart + side * 42, yStart + 64, xStart + side * 18, yStart + 135);
      ctx.stroke();
    }
  }

  // Caput medusae (ascites)
  if (vp.caputMedusae) {
    ctx.strokeStyle = 'rgba(54, 88, 132, 0.48)';
    ctx.lineWidth = 4.5;
    const angles = [0.2, 0.9, 1.7, 2.5, 3.3, 4.1, 4.9, 5.7];
    angles.forEach((ang, idx) => {
      ctx.beginPath();
      let px = size / 2 + Math.cos(ang) * 38;
      let py = 795 + Math.sin(ang) * 38;
      ctx.moveTo(px, py);
      for (let s = 1; s <= 4; s++) {
        const dist = 38 + s * 62;
        const wiggle = (idx % 2 === 0 ? 1 : -1) * Math.sin(s * 1.4) * 26;
        px = size / 2 + Math.cos(ang) * dist + Math.cos(ang + 1.57) * wiggle;
        py = 795 + Math.sin(ang) * dist + Math.sin(ang + 1.57) * wiggle;
        ctx.lineTo(px, py);
      }
      ctx.stroke();
    });
  }

  // Surgical scars
  if (vp.surgicalScar === 'midline') {
    ctx.strokeStyle = 'rgba(182, 136, 128, 0.88)';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(size / 2, 340);
    ctx.lineTo(size / 2, 1110);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(135, 92, 86, 0.55)';
    ctx.lineWidth = 3.5;
    for (let y = 370; y <= 1080; y += 36) {
      ctx.beginPath();
      ctx.moveTo(size / 2 - 20, y);
      ctx.lineTo(size / 2 + 20, y);
      ctx.stroke();
    }
  } else if (vp.surgicalScar === 'rlq_mcburney') {
    ctx.strokeStyle = 'rgba(182, 136, 128, 0.88)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(460, 930);
    ctx.lineTo(590, 1060);
    ctx.stroke();
  }

  // Realistic Umbilicus (x=size/2, y=795)
  const umbY = 795;
  const umbGrad = ctx.createRadialGradient(size / 2, umbY, 4, size / 2, umbY, 34);
  if (vp.umbilicus === 'everted') {
    umbGrad.addColorStop(0, 'rgba(255, 240, 228, 0.5)');
    umbGrad.addColorStop(0.55, 'rgba(160, 108, 86, 0.32)');
    umbGrad.addColorStop(1, 'rgba(120, 74, 54, 0.0)');
  } else if (vp.umbilicus === 'flat') {
    umbGrad.addColorStop(0, 'rgba(115, 72, 52, 0.35)');
    umbGrad.addColorStop(1, 'rgba(115, 72, 52, 0.0)');
  } else {
    umbGrad.addColorStop(0, 'rgba(56, 30, 20, 0.78)');
    umbGrad.addColorStop(0.55, 'rgba(98, 60, 44, 0.34)');
    umbGrad.addColorStop(1, 'rgba(98, 60, 44, 0.0)');
  }
  ctx.fillStyle = umbGrad;
  ctx.beginPath();
  ctx.arc(size / 2, umbY, 34, 0, Math.PI * 2);
  ctx.fill();

  // Clinical Overlay Grid (4 Quadrants or 9 Regions)
  if (gridMode === 'quadrants') {
    ctx.save();
    ctx.strokeStyle = 'rgba(14, 116, 144, 0.78)';
    ctx.lineWidth = 5;
    ctx.setLineDash([22, 16]);
    ctx.beginPath();
    ctx.moveTo(size / 2, 160);
    ctx.lineTo(size / 2, 1365);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(160, umbY);
    ctx.lineTo(size - 160, umbY);
    ctx.stroke();
    ctx.restore();

    ctx.font = '700 38px "Plus Jakarta Sans", "Cairo", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    const labels =
      lang === 'ar'
        ? { ruq: 'علوي أيمن (RUQ)', luq: 'علوي أيسر (LUQ)', rlq: 'سفلي أيمن (RLQ)', llq: 'سفلي أيسر (LLQ)' }
        : { ruq: 'RUQ', luq: 'LUQ', rlq: 'RLQ', llq: 'LLQ' };
    ctx.fillText(labels.ruq, 465, 495);
    ctx.fillText(labels.luq, 1071, 495);
    ctx.fillText(labels.rlq, 465, 1095);
    ctx.fillText(labels.llq, 1071, 1095);
  } else if (gridMode === 'regions') {
    ctx.save();
    ctx.strokeStyle = 'rgba(14, 116, 144, 0.75)';
    ctx.lineWidth = 4.5;
    ctx.setLineDash([20, 14]);
    [540, 996].forEach((x) => {
      ctx.beginPath();
      ctx.moveTo(x, 180);
      ctx.lineTo(x, 1350);
      ctx.stroke();
    });
    [555, 1005].forEach((y) => {
      ctx.beginPath();
      ctx.moveTo(180, y);
      ctx.lineTo(size - 180, y);
      ctx.stroke();
    });
    ctx.restore();

    ctx.font = '700 24px "Plus Jakarta Sans", "Cairo", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    const cols = [360, size / 2, 1176];
    const rows = [375, 780, 1185];
    const labels =
      lang === 'ar'
        ? [
            ['مراق أيمن', 'شرسوفية', 'مراق أيسر'],
            ['قطنية يمنى', 'سرية', 'قطنية يسرى'],
            ['حرقفية يمنى', 'فوق العانة', 'حرقفية يسرى'],
          ]
        : [
            ['R. Hypo', 'Epigastric', 'L. Hypo'],
            ['R. Lumbar', 'Umbilical', 'L. Lumbar'],
            ['R. Iliac', 'Hypogastric', 'L. Iliac'],
          ];
    rows.forEach((ry, r) => {
      cols.forEach((cx, c) => {
        ctx.fillText(labels[r][c], cx, ry);
      });
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createMonitorScreenTexture(clinicalCase: ClinicalCase): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#09111d';
  ctx.fillRect(0, 0, 512, 320);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.1)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 512; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 320);
    ctx.stroke();
  }
  for (let y = 0; y < 320; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  ctx.strokeStyle = '#22c55e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 16; x < 310; x += 2) {
    const phase = (x % 72) / 72;
    let y = 86;
    if (phase > 0.18 && phase < 0.25) y -= 8;
    else if (phase >= 0.3 && phase < 0.34) y += 10;
    else if (phase >= 0.34 && phase < 0.39) y -= 46;
    else if (phase >= 0.39 && phase < 0.44) y += 18;
    else if (phase > 0.56 && phase < 0.72) y -= 12;
    if (x === 16) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let x = 16; x < 310; x += 2) {
    const phase = (x % 72) / 72;
    const y = 195 - Math.sin(phase * Math.PI) * 24 - (phase > 0.45 && phase < 0.65 ? 8 : 0);
    if (x === 16) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  ctx.font = 'bold 42px monospace';
  ctx.fillStyle = '#4ade80';
  ctx.fillText(`${clinicalCase.vitals.hr}`, 355, 86);
  ctx.font = '14px sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('HR bpm', 355, 42);

  ctx.font = 'bold 34px monospace';
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('98%', 355, 165);
  ctx.font = '14px sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('SpO2', 355, 128);

  ctx.font = 'bold 26px monospace';
  ctx.fillStyle = '#fbbf24';
  ctx.fillText(clinicalCase.vitals.bp.replace(' mmHg', ''), 355, 245);
  ctx.font = '14px sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('NIBP mmHg', 355, 210);

  ctx.font = '16px monospace';
  ctx.fillStyle = '#e2e8f0';
  ctx.fillText(`TEMP ${clinicalCase.vitals.tempC}   RR ${clinicalCase.vitals.rr}`, 20, 290);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createFloorTileTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#dce4ec';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.32)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 24, 128, 128, 124);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.42)');
  grad.addColorStop(0.6, 'rgba(15, 23, 42, 0.16)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Evaluates sculpted anatomical abdomen heightfield:
 * u in [-1, 1] (patient right = -1, patient left = +1)
 * v in [-1, 1] (superior xiphoid = -1, inferior pubis = +1)
 */
function evaluateAbdomenProfile(u: number, v: number, clinicalCase: ClinicalCase): number {
  const vp = clinicalCase.visualProfile;

  // Natural cylindrical anatomical torso cross-section + waist taper + costal margin arch
  const waistTaper = 1 - 0.08 * Math.exp(-(v * v * 4));
  const effU = THREE.MathUtils.clamp(u / waistTaper, -1, 1);
  const lateralFalloff = Math.max(0, 1 - Math.pow(Math.abs(effU), 2.2));
  const ribArch = v < -0.5 ? Math.pow(Math.max(0, (-v - 0.5) / 0.5), 1.35) * 0.048 : 0;
  const iliacCrest = v > 0.58 && Math.abs(u) > 0.55 ? 0.015 * Math.exp(-Math.pow(v - 0.72, 2) * 20) : 0;

  let height = 0.105 * Math.pow(lateralFalloff, 0.65) + ribArch * (1 - 0.35 * Math.abs(u)) + iliacCrest;

  // Subtle rectus muscle tone when flat
  if (vp.distensionFactor < 0.35) {
    const rectus = Math.exp(-Math.pow(Math.abs(u) - 0.22, 2) * 22) * (1 - v * v * 0.4) * 0.008;
    height += rectus;
  }

  // Generalized distension (gas or ascites)
  if (vp.contour === 'rounded') {
    height += 0.032 * Math.exp(-(u * u * 1.6 + v * v * 1.4));
  } else if (vp.contour === 'distended_gas') {
    height += vp.distensionFactor * 0.09 * Math.exp(-(u * u * 1.35 + v * v * 1.25));
  } else if (vp.contour === 'protuberant_ascites') {
    const flankBulge = Math.exp(-Math.pow(Math.abs(u) - 0.62, 2) * 5.2) * Math.exp(-(v * v) * 1.3);
    height += vp.distensionFactor * (0.074 * Math.exp(-(u * u * 0.9 + v * v * 1.1)) + 0.05 * flankBulge);
  }

  // Hepatomegaly bulge (RUQ)
  if (vp.ruqMassBulge > 0) {
    const dx = u + 0.34;
    const dz = v + 0.36;
    height += vp.ruqMassBulge * 0.044 * Math.exp(-(dx * dx * 8.5 + dz * dz * 7.5));
  }

  // Splenomegaly bulge (LUQ)
  if (vp.luqMassBulge > 0) {
    const dx = u - 0.36;
    const dz = v + 0.34;
    height += vp.luqMassBulge * 0.044 * Math.exp(-(dx * dx * 8.5 + dz * dz * 7.5));
  }

  // Suprapubic bladder bulge
  if (vp.suprapubicBulge > 0) {
    const dx = u;
    const dz = v - 0.56;
    height += vp.suprapubicBulge * 0.056 * Math.exp(-(dx * dx * 6.0 + dz * dz * 8.0));
  }

  // Umbilical hernia bulge
  if (vp.herniaBulge > 0) {
    const dx = u;
    const dz = v - 0.04;
    height += vp.herniaBulge * 0.054 * Math.exp(-(dx * dx * 32.0 + dz * dz * 32.0));
  }

  // AAA midline epigastric prominence
  if (vp.visiblePulsation) {
    const dx = u;
    const dz = v + 0.3;
    height += 0.03 * Math.exp(-(dx * dx * 18.0 + dz * dz * 14.0));
  }

  // Umbilicus dimple
  if (vp.umbilicus === 'inverted') {
    const du = u;
    const dv = v - 0.04;
    height -= 0.013 * Math.exp(-(du * du * 95 + dv * dv * 95));
  }

  return Number.isFinite(height) ? height : 0.08;
}

export const ClinicalViewport3D: React.FC<ClinicalViewport3DProps> = ({
  clinicalCase,
  activeStage,
  activeTool,
  overlayGrid,
  showOrgans,
  lang,
  cameraPreset,
  reactionLevel,
  activeZone,
  isListening,
  onZoneInteract,
  onZoneHover,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  const propsRef = useRef({
    clinicalCase,
    activeStage,
    activeTool,
    overlayGrid,
    showOrgans,
    lang,
    cameraPreset,
    reactionLevel,
    activeZone,
    isListening,
    onZoneInteract,
    onZoneHover,
  });
  propsRef.current = {
    clinicalCase,
    activeStage,
    activeTool,
    overlayGrid,
    showOrgans,
    lang,
    cameraPreset,
    reactionLevel,
    activeZone,
    isListening,
    onZoneInteract,
    onZoneHover,
  };

  const sceneHandlesRef = useRef<{
    abdomenGeo?: THREE.PlaneGeometry;
    abdomenBaseY?: Float32Array;
    abdomenMat?: THREE.MeshPhysicalMaterial;
    skinHeadMat?: THREE.MeshStandardMaterial;
    monitorMat?: THREE.MeshBasicMaterial;
    tangentialLight?: THREE.SpotLight;
    organsGroup?: THREE.Group;
    liverMesh?: THREE.Group;
    spleenMesh?: THREE.Mesh;
    gallbladderMesh?: THREE.Mesh;
    appendixMesh?: THREE.Mesh;
    bladderMesh?: THREE.Mesh;
    aortaAneurysmMesh?: THREE.Mesh;
    maxAnisotropy: number;
    targetToolPos: THREE.Vector3;
    toolPressDepth: number;
    toolTapTimer: number;
    pulseRingTimer: number;
    cameraGoalPending: boolean;
    activeIndentPoint: THREE.Vector2 | null;
    indentStrength: number;
    updateLandmarksVisibility?: (stage: ExamStage, tool: ExamTool) => void;
    updateHighlightMarker?: (x: number, z: number, visible: boolean, colorHex?: number) => void;
  }>({
    maxAnisotropy: 1,
    targetToolPos: new THREE.Vector3(0.35, 0.94, 0.06),
    toolPressDepth: 0,
    toolTapTimer: 0,
    pulseRingTimer: 0,
    cameraGoalPending: false,
    activeIndentPoint: null,
    indentStrength: 0,
  });

  // Update abdomen morphology, skin textures, & anatomical organs dynamically per case / grid / language / X-ray overlay
  useEffect(() => {
    const h = sceneHandlesRef.current;
    if (!h.abdomenGeo || !h.abdomenBaseY || !h.abdomenMat) return;

    const pos = h.abdomenGeo.attributes.position as THREE.BufferAttribute;
    const count = pos.count;
    for (let i = 0; i < count; i++) {
      const lx = pos.getX(i);
      const lz = pos.getZ(i);
      const u = lx / 0.23;
      const v = lz / 0.25;
      const y = evaluateAbdomenProfile(u, v, clinicalCase);
      h.abdomenBaseY[i] = y;
      pos.setY(i, y);
    }
    pos.needsUpdate = true;
    h.abdomenGeo.computeVertexNormals();
    h.abdomenGeo.computeBoundingSphere();

    const oldMap = h.abdomenMat.map;
    h.abdomenMat.map = createAbdomenSkinTexture(clinicalCase, overlayGrid, lang, h.maxAnisotropy);
    h.abdomenMat.transparent = showOrgans;
    h.abdomenMat.opacity = showOrgans ? 0.36 : 1.0;
    h.abdomenMat.depthWrite = !showOrgans;
    h.abdomenMat.needsUpdate = true;
    oldMap?.dispose();

    if (h.organsGroup) {
      h.organsGroup.visible = showOrgans;
    }

    // Pathology-specific organ scaling/coloring
    if (h.liverMesh) {
      const s = clinicalCase.id === 'hepatomegaly' ? 1.36 : 1.0;
      h.liverMesh.scale.set(s, s, s * (clinicalCase.id === 'hepatomegaly' ? 1.15 : 1));
    }
    if (h.spleenMesh) {
      const s = clinicalCase.id === 'splenomegaly' ? 1.65 : 1.0;
      h.spleenMesh.scale.set(s, s, s);
    }
    if (h.gallbladderMesh) {
      const mat = h.gallbladderMesh.material as THREE.MeshStandardMaterial;
      if (clinicalCase.id === 'cholecystitis') {
        mat.color.set('#b91c1c');
        mat.emissive.set('#7f1d1d');
        h.gallbladderMesh.scale.set(1.45, 1.45, 1.45);
      } else {
        mat.color.set('#2f855a');
        mat.emissive.set('#000000');
        h.gallbladderMesh.scale.set(1, 1, 1);
      }
    }
    if (h.appendixMesh) {
      const mat = h.appendixMesh.material as THREE.MeshStandardMaterial;
      if (clinicalCase.id === 'appendicitis') {
        mat.color.set('#dc2626');
        mat.emissive.set('#991b1b');
        h.appendixMesh.scale.set(1.8, 1.4, 1.8);
      } else {
        mat.color.set('#d48b78');
        mat.emissive.set('#000000');
        h.appendixMesh.scale.set(1, 1, 1);
      }
    }
    if (h.bladderMesh) {
      const s = clinicalCase.id === 'bladder_distension' ? 1.85 : 1.0;
      h.bladderMesh.scale.set(s, s * 0.9, s * 1.15);
    }
    if (h.aortaAneurysmMesh) {
      h.aortaAneurysmMesh.visible = clinicalCase.id === 'aaa';
    }

    if (h.skinHeadMat) {
      h.skinHeadMat.color.set(clinicalCase.visualProfile.skinTone);
      if (clinicalCase.visualProfile.jaundiceTint > 0) {
        h.skinHeadMat.color.lerp(new THREE.Color('#d8b44c'), clinicalCase.visualProfile.jaundiceTint * 0.35);
      }
    }

    if (h.monitorMat) {
      const oldScreen = h.monitorMat.map;
      h.monitorMat.map = createMonitorScreenTexture(clinicalCase);
      h.monitorMat.needsUpdate = true;
      oldScreen?.dispose();
    }
  }, [clinicalCase, overlayGrid, showOrgans, lang]);

  useEffect(() => {
    const h = sceneHandlesRef.current;
    if (h.tangentialLight) {
      h.tangentialLight.intensity = activeTool === 'inspect_light' ? 7.5 : 0.0;
    }
    h.updateLandmarksVisibility?.(activeStage, activeTool);
    if (!activeZone) {
      h.targetToolPos.set(0.35, 0.94, 0.06);
      h.activeIndentPoint = null;
      h.indentStrength = 0;
      h.updateHighlightMarker?.(0, 0, false);
    }
  }, [activeStage, activeTool, activeZone]);

  useEffect(() => {
    sceneHandlesRef.current.cameraGoalPending = true;
  }, [cameraPreset]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#e6edf4');
    scene.fog = new THREE.Fog('#e6edf4', 5.5, 13.5);

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 640;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 30);
    camera.position.set(0.74, 1.5, 0.54);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    sceneHandlesRef.current.maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(0, 0.87, 0.04);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 0.45;
    controls.maxDistance = 3.2;
    controls.minPolarAngle = 0.08;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.update();

    controls.addEventListener('start', () => {
      sceneHandlesRef.current.cameraGoalPending = false;
    });

    // Studio & Clinical Lighting
    const hemiLight = new THREE.HemisphereLight('#f0f7ff', '#cbd5e1', 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff8ed', 1.68);
    keyLight.position.set(1.8, 3.2, 1.6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 8;
    keyLight.shadow.camera.left = -2.2;
    keyLight.shadow.camera.right = 2.2;
    keyLight.shadow.camera.top = 2.2;
    keyLight.shadow.camera.bottom = -2.2;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#bae6fd', 0.65);
    rimLight.position.set(-2.0, 2.0, -1.8);
    scene.add(rimLight);

    const tangentialLight = new THREE.SpotLight('#fffbeb', 0, 5, Math.PI / 7, 0.45, 1.5);
    tangentialLight.position.set(0.75, 1.12, 0.04);
    tangentialLight.target.position.set(0, 0.94, 0.04);
    scene.add(tangentialLight);
    scene.add(tangentialLight.target);
    sceneHandlesRef.current.tangentialLight = tangentialLight;

    // =================== CLINICAL ROOM ===================
    const roomGroup = new THREE.Group();
    scene.add(roomGroup);

    const floorTex = createFloorTileTexture(sceneHandlesRef.current.maxAnisotropy);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 14),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.72, metalness: 0.04 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    roomGroup.add(floor);

    const shadowTex = createContactShadowTexture();
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 3.2),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.65 })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.01;
    roomGroup.add(contactShadow);

    const wallMat = new THREE.MeshStandardMaterial({ color: '#eef3f8', roughness: 0.88, metalness: 0 });
    const wainscotMat = new THREE.MeshStandardMaterial({ color: '#cfdbe6', roughness: 0.68, metalness: 0.05 });

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(10, 3.6, 0.14), wallMat);
    backWall.position.set(0, 1.8, -2.1);
    backWall.receiveShadow = true;
    roomGroup.add(backWall);

    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.6, 8), wallMat);
    sideWall.position.set(-2.6, 1.8, 0.6);
    sideWall.receiveShadow = true;
    roomGroup.add(sideWall);

    const backWainscot = new THREE.Mesh(new THREE.BoxGeometry(10, 1.0, 0.16), wainscotMat);
    backWainscot.position.set(0, 0.5, -2.09);
    roomGroup.add(backWainscot);

    // Privacy Curtain
    const chromeMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.88, roughness: 0.18 });
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.5, 16), chromeMat);
    rail.rotation.x = Math.PI / 2;
    rail.position.set(-1.35, 2.35, 0);
    roomGroup.add(rail);

    const curtainMat = new THREE.MeshPhysicalMaterial({
      color: '#cfe3ea',
      roughness: 0.85,
      sheen: 0.5,
      sheenColor: new THREE.Color('#ffffff'),
    });
    for (let i = 0; i < 6; i++) {
      const pleat = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 1.95, 12), curtainMat);
      pleat.position.set(-1.35 + (i % 2) * 0.02, 1.35, -1.05 + i * 0.1);
      roomGroup.add(pleat);
    }

    // Vital Signs Monitor Stand
    const monitorStand = new THREE.Group();
    monitorStand.position.set(-0.92, 0, -0.75);
    const baseDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.04, 24), chromeMat);
    baseDisc.position.y = 0.02;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 1.38, 16), chromeMat);
    pole.position.y = 0.71;
    const monitorHousing = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.26, 0.08),
      new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.42, metalness: 0.25 })
    );
    monitorHousing.position.set(0, 1.44, 0);
    monitorHousing.rotation.y = 0.45;
    const screenTex = createMonitorScreenTexture(propsRef.current.clinicalCase);
    const monitorMat = new THREE.MeshBasicMaterial({ map: screenTex });
    sceneHandlesRef.current.monitorMat = monitorMat;
    const screenPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.33, 0.21), monitorMat);
    screenPlane.position.set(0, 0, 0.042);
    monitorHousing.add(screenPlane);
    monitorStand.add(baseDisc, pole, monitorHousing);
    roomGroup.add(monitorStand);

    // Mayo Tray
    const mayoStand = new THREE.Group();
    mayoStand.position.set(0.92, 0, 0.35);
    const mayoBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.36), chromeMat);
    mayoBase.position.y = 0.025;
    const mayoPole = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.84, 14), chromeMat);
    mayoPole.position.y = 0.44;
    const mayoTray = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.024, 0.3),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.82, roughness: 0.24 })
    );
    mayoTray.position.y = 0.87;
    mayoStand.add(mayoBase, mayoPole, mayoTray);
    roomGroup.add(mayoStand);

    // =================== CLINICAL EXAMINATION BED ===================
    const bedGroup = new THREE.Group();
    scene.add(bedGroup);

    const frameMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.48, metalness: 0.45 });
    const mattressMat = new THREE.MeshStandardMaterial({ color: '#6488a3', roughness: 0.65, metalness: 0.05 });
    const linenMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.88, metalness: 0 });
    const drapeMat = new THREE.MeshStandardMaterial({ color: '#d8e8f2', roughness: 0.86, metalness: 0 });

    const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.48, 1.35), frameMat);
    pedestal.position.set(0, 0.24, 0);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 2.02), frameMat);
    deck.position.set(0, 0.54, 0);
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.16, 1.96), mattressMat);
    mattress.position.set(0, 0.66, 0);
    mattress.receiveShadow = true;
    const fittedSheet = new THREE.Mesh(new THREE.BoxGeometry(0.87, 0.03, 1.97), linenMat);
    fittedSheet.position.set(0, 0.745, 0);
    fittedSheet.receiveShadow = true;
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.09, 0.28), linenMat);
    pillow.position.set(0, 0.79, -0.78);
    bedGroup.add(pedestal, deck, mattress, fittedSheet, pillow);

    [-0.47, 0.47].forEach((x) => {
      const sideRail = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.82, 12), chromeMat);
      sideRail.rotation.x = Math.PI / 2;
      sideRail.position.set(x, 0.72, -0.15);
      bedGroup.add(sideRail);
    });

    // =================== REALISTIC ANATOMICAL 3D PATIENT ===================
    const patientGroup = new THREE.Group();
    scene.add(patientGroup);

    const initialCase = propsRef.current.clinicalCase;
    const headSkinMat = new THREE.MeshStandardMaterial({
      color: initialCase.visualProfile.skinTone,
      roughness: 0.56,
      metalness: 0.02,
    });
    sceneHandlesRef.current.skinHeadMat = headSkinMat;

    const gownMat = new THREE.MeshPhysicalMaterial({
      color: '#8bbcd4',
      roughness: 0.86,
      sheen: 0.35,
      sheenColor: new THREE.Color('#e0f2fe'),
    });
    const hairMat = new THREE.MeshStandardMaterial({ color: '#2b211c', roughness: 0.84 });

    // 1. Sculpted Head, Jawline, Nose, Ears, Neck & Clavicles
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.895, -0.74);

    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.106, 32, 26), headSkinMat);
    cranium.scale.set(0.88, 0.94, 1.08);
    cranium.castShadow = true;

    const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.082, 24, 20), headSkinMat);
    jaw.position.set(0, -0.008, 0.045);
    jaw.scale.set(0.84, 0.82, 0.95);

    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.109, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat
    );
    hairCap.rotation.x = -Math.PI * 0.56;
    hairCap.scale.set(0.9, 0.96, 1.1);

    // Nose bridge + tip
    const nose = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.028, 6, 12), headSkinMat);
    nose.rotation.x = Math.PI / 2 - 0.18;
    nose.position.set(0, 0.098, 0.022);

    // Ears
    [-0.095, 0.095].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 10), headSkinMat);
      ear.scale.set(0.45, 0.8, 1.1);
      ear.position.set(ex, 0.01, 0.01);
      headGroup.add(ear);
    });

    // Neck & Sternocleidomastoid ridges
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.06, 0.14, 24), headSkinMat);
    neck.rotation.x = Math.PI / 2;
    neck.position.set(0, -0.02, 0.14);

    // Facial Expression Features
    const featureMat = new THREE.MeshStandardMaterial({ color: '#33221a', roughness: 0.7 });
    const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.25 });
    const irisMat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.2 });
    const mouthMat = new THREE.MeshStandardMaterial({ color: '#a35b54', roughness: 0.6 });

    const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.012, 14, 12), eyeWhiteMat);
    leftEye.position.set(0.036, 0.09, 0.008);
    const rightEye = leftEye.clone();
    rightEye.position.x = -0.036;

    const leftPupil = new THREE.Mesh(new THREE.SphereGeometry(0.007, 12, 10), irisMat);
    leftPupil.position.set(0.036, 0.098, 0.009);
    const rightPupil = leftPupil.clone();
    rightPupil.position.x = -0.036;

    const leftBrow = new THREE.Mesh(new THREE.CapsuleGeometry(0.004, 0.026, 4, 8), featureMat);
    leftBrow.rotation.z = Math.PI / 2;
    leftBrow.position.set(0.036, 0.097, -0.014);
    const rightBrow = leftBrow.clone();
    rightBrow.position.x = -0.036;

    const mouthMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.006, 0.032, 6, 10), mouthMat);
    mouthMesh.rotation.z = Math.PI / 2;
    mouthMesh.position.set(0, 0.088, 0.068);

    headGroup.add(
      cranium,
      jaw,
      hairCap,
      nose,
      neck,
      leftEye,
      rightEye,
      leftPupil,
      rightPupil,
      leftBrow,
      rightBrow,
      mouthMesh
    );
    patientGroup.add(headGroup);

    // 2. Sculpted Thorax, Shoulders, Clavicles & Folded Hospital Gown
    const chestGroup = new THREE.Group();
    chestGroup.position.set(0, 0.805, -0.37);

    // Upper chest skin (clavicle/suprasternal area exposed cleanly above gown neckline)
    const upperNeckChest = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.14, 24), headSkinMat);
    upperNeckChest.rotation.x = Math.PI / 2;
    upperNeckChest.scale.set(1.15, 0.65, 1);
    upperNeckChest.position.set(0, 0.01, -0.13);

    // Clavicles
    [-1, 1].forEach((side) => {
      const clavCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.02, 0.065, -0.17),
        new THREE.Vector3(side * 0.1, 0.072, -0.15),
        new THREE.Vector3(side * 0.18, 0.052, -0.13),
      ]);
      const clav = new THREE.Mesh(new THREE.TubeGeometry(clavCurve, 12, 0.008, 8, false), headSkinMat);
      chestGroup.add(clav);
    });

    const ribcage = new THREE.Mesh(new THREE.CapsuleGeometry(0.185, 0.24, 14, 28), gownMat);
    ribcage.rotation.z = Math.PI / 2;
    ribcage.scale.set(0.68, 1.0, 1.08);
    ribcage.castShadow = true;
    ribcage.receiveShadow = true;

    chestGroup.add(upperNeckChest, ribcage);
    patientGroup.add(chestGroup);

    // 3. Sculpted Articulated Arms & Hands (capable of slight guarding movement)
    const makeArm = (side: -1 | 1) => {
      const armGrp = new THREE.Group();
      armGrp.position.set(side * 0.265, 0.825, -0.46);

      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.064, 18, 16), gownMat);
      const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.22, 10, 18), headSkinMat);
      upperArm.rotation.x = Math.PI / 2;
      upperArm.position.set(side * 0.02, -0.02, 0.15);
      upperArm.castShadow = true;

      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.22, 10, 18), headSkinMat);
      forearm.rotation.x = Math.PI / 2;
      forearm.rotation.z = -side * 0.06;
      forearm.position.set(side * 0.015, -0.022, 0.41);
      forearm.castShadow = true;

      const hand = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.026, 0.09), headSkinMat);
      hand.position.set(side * 0.008, -0.028, 0.56);

      armGrp.add(shoulder, upperArm, forearm, hand);
      return armGrp;
    };

    const leftArmGrp = makeArm(1);
    const rightArmGrp = makeArm(-1);
    patientGroup.add(leftArmGrp, rightArmGrp);

    // 4. High-Resolution Sculpted Deformable Abdomen Mesh (Width 0.46m, Length 0.50m)
    const abdomenGeo = new THREE.PlaneGeometry(0.46, 0.5, 56, 64);
    abdomenGeo.rotateX(-Math.PI / 2);
    const posAttr = abdomenGeo.attributes.position as THREE.BufferAttribute;
    const baseY = new Float32Array(posAttr.count);
    for (let i = 0; i < posAttr.count; i++) {
      const lx = posAttr.getX(i);
      const lz = posAttr.getZ(i);
      const y = evaluateAbdomenProfile(lx / 0.23, lz / 0.25, initialCase);
      baseY[i] = y;
      posAttr.setY(i, y);
    }
    abdomenGeo.computeVertexNormals();
    abdomenGeo.computeBoundingSphere();

    const abdomenTex = createAbdomenSkinTexture(
      initialCase,
      propsRef.current.overlayGrid,
      propsRef.current.lang,
      sceneHandlesRef.current.maxAnisotropy
    );
    const abdomenMat = new THREE.MeshPhysicalMaterial({
      map: abdomenTex,
      roughness: 0.56,
      metalness: 0.02,
      clearcoat: 0.08,
      clearcoatRoughness: 0.62,
      transparent: propsRef.current.showOrgans,
      opacity: propsRef.current.showOrgans ? 0.36 : 1.0,
      depthWrite: !propsRef.current.showOrgans,
    });

    const abdomenMesh = new THREE.Mesh(abdomenGeo, abdomenMat);
    abdomenMesh.position.set(0, 0.77, 0.05);
    abdomenMesh.castShadow = true;
    abdomenMesh.receiveShadow = true;
    abdomenMesh.layers.enable(1);
    abdomenMesh.renderOrder = 5;
    patientGroup.add(abdomenMesh);

    sceneHandlesRef.current.abdomenGeo = abdomenGeo;
    sceneHandlesRef.current.abdomenBaseY = baseY;
    sceneHandlesRef.current.abdomenMat = abdomenMat;

    // Lateral body bed cradle beneath abdomen
    const torsoCore = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.08, 0.51),
      new THREE.MeshStandardMaterial({ color: initialCase.visualProfile.skinTone, roughness: 0.68 })
    );
    torsoCore.position.set(0, 0.76, 0.05);
    patientGroup.add(torsoCore);

    // 5. ANATOMICAL INTERNAL ORGANS LAYER (Visible when Anatomy Overlay is toggled ON)
    const organsGroup = new THREE.Group();
    organsGroup.position.set(0, 0.785, 0.05);
    organsGroup.visible = propsRef.current.showOrgans;
    sceneHandlesRef.current.organsGroup = organsGroup;
    patientGroup.add(organsGroup);

    // Liver (Right Upper Quadrant & Epigastrium: u < 0, v < 0 -> x < 0, z < 0)
    const liverGroup = new THREE.Group();
    liverGroup.position.set(-0.075, 0.055, -0.125);
    const liverMainMat = new THREE.MeshStandardMaterial({ color: '#8b2e2e', roughness: 0.42 });
    const liverRightLobe = new THREE.Mesh(new THREE.SphereGeometry(0.068, 22, 18), liverMainMat);
    liverRightLobe.scale.set(1.2, 0.65, 0.95);
    const liverLeftLobe = new THREE.Mesh(new THREE.SphereGeometry(0.044, 18, 14), liverMainMat);
    liverLeftLobe.position.set(0.068, 0.005, -0.01);
    liverLeftLobe.scale.set(1.15, 0.5, 0.72);
    liverGroup.add(liverRightLobe, liverLeftLobe);
    organsGroup.add(liverGroup);
    sceneHandlesRef.current.liverMesh = liverGroup;

    // Gallbladder (inferior margin of liver in RUQ)
    const gallbladder = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.013, 0.025, 8, 14),
      new THREE.MeshStandardMaterial({ color: '#2f855a', roughness: 0.35 })
    );
    gallbladder.rotation.x = Math.PI / 2;
    gallbladder.position.set(-0.075, 0.045, -0.078);
    organsGroup.add(gallbladder);
    sceneHandlesRef.current.gallbladderMesh = gallbladder;

    // Stomach (LUQ / Epigastrium: x > 0, z < 0)
    const stomachCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.025, 0.05, -0.17),
      new THREE.Vector3(0.085, 0.055, -0.115),
      new THREE.Vector3(0.05, 0.045, -0.065),
      new THREE.Vector3(-0.01, 0.04, -0.08),
    ]);
    const stomach = new THREE.Mesh(
      new THREE.TubeGeometry(stomachCurve, 22, 0.028, 12, false),
      new THREE.MeshStandardMaterial({ color: '#d67e72', roughness: 0.55 })
    );
    organsGroup.add(stomach);

    // Spleen (Left Upper Quadrant lateral: x > 0.12, z < -0.1)
    const spleen = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 18, 16),
      new THREE.MeshStandardMaterial({ color: '#6b2748', roughness: 0.45 })
    );
    spleen.scale.set(0.78, 0.68, 1.32);
    spleen.position.set(0.135, 0.05, -0.115);
    organsGroup.add(spleen);
    sceneHandlesRef.current.spleenMesh = spleen;

    // Large Intestine (Colon frame: Cecum -> Ascending -> Transverse -> Descending -> Sigmoid)
    const colonMat = new THREE.MeshStandardMaterial({ color: '#c48a78', roughness: 0.62 });
    const colonPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.125, 0.035, 0.105), // Cecum (RLQ)
      new THREE.Vector3(-0.135, 0.038, -0.05), // Ascending
      new THREE.Vector3(-0.06, 0.048, -0.035), // Hepatic flexure
      new THREE.Vector3(0.0, 0.052, -0.015), // Transverse
      new THREE.Vector3(0.125, 0.045, -0.045), // Splenic flexure
      new THREE.Vector3(0.135, 0.035, 0.08), // Descending
      new THREE.Vector3(0.075, 0.03, 0.145), // Sigmoid (LLQ)
    ]);
    const colonMesh = new THREE.Mesh(new THREE.TubeGeometry(colonPath, 44, 0.022, 12, false), colonMat);
    organsGroup.add(colonMesh);

    // Appendix (RLQ McBurney location)
    const appendix = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.0065, 0.032, 6, 10),
      new THREE.MeshStandardMaterial({ color: '#d48b78', roughness: 0.48 })
    );
    appendix.rotation.z = 0.7;
    appendix.rotation.x = Math.PI / 2;
    appendix.position.set(-0.108, 0.032, 0.115);
    organsGroup.add(appendix);
    sceneHandlesRef.current.appendixMesh = appendix;

    // Small Intestine Coils (Umbilical / Central)
    const smallIntMat = new THREE.MeshStandardMaterial({ color: '#e29e8d', roughness: 0.62 });
    const smallPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.06, 0.042, 0.01),
      new THREE.Vector3(0.06, 0.046, 0.025),
      new THREE.Vector3(-0.05, 0.044, 0.06),
      new THREE.Vector3(0.05, 0.046, 0.085),
      new THREE.Vector3(-0.04, 0.04, 0.11),
      new THREE.Vector3(-0.09, 0.035, 0.095),
    ]);
    const smallIntMesh = new THREE.Mesh(new THREE.TubeGeometry(smallPath, 40, 0.015, 10, false), smallIntMat);
    organsGroup.add(smallIntMesh);

    // Abdominal Aorta + Renal + Iliac Arteries (Midline retroperitoneal)
    const arteryMat = new THREE.MeshStandardMaterial({ color: '#b91c1c', roughness: 0.38 });
    const aorta = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.01, 0.24, 14), arteryMat);
    aorta.rotation.x = Math.PI / 2;
    aorta.position.set(0, 0.022, -0.06);
    const lIliac = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.14, 10), arteryMat);
    lIliac.rotation.x = Math.PI / 2;
    lIliac.rotation.z = 0.42;
    lIliac.position.set(0.03, 0.02, 0.12);
    const rIliac = lIliac.clone();
    rIliac.rotation.z = -0.42;
    rIliac.position.x = -0.03;
    organsGroup.add(aorta, lIliac, rIliac);

    // Fusiform Aortic Aneurysm bulge (visible for AAA case)
    const aaaBulge = new THREE.Mesh(
      new THREE.SphereGeometry(0.034, 18, 16),
      new THREE.MeshStandardMaterial({ color: '#dc2626', emissive: '#7f1d1d', emissiveIntensity: 0.4, roughness: 0.32 })
    );
    aaaBulge.scale.set(0.95, 0.85, 1.45);
    aaaBulge.position.set(0, 0.032, -0.075);
    aaaBulge.visible = initialCase.id === 'aaa';
    organsGroup.add(aaaBulge);
    sceneHandlesRef.current.aortaAneurysmMesh = aaaBulge;

    // Urinary Bladder (Suprapubic Hypogastric)
    const bladder = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 18, 16),
      new THREE.MeshStandardMaterial({ color: '#d97757', roughness: 0.5 })
    );
    bladder.scale.set(1.15, 0.78, 1.0);
    bladder.position.set(0, 0.032, 0.165);
    organsGroup.add(bladder);
    sceneHandlesRef.current.bladderMesh = bladder;

    // 6. Draped Pelvis & Lower Extremities
    const lowerDrapeGroup = new THREE.Group();
    lowerDrapeGroup.position.set(0, 0.76, 0.56);
    const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.15, 0.66), drapeMat);
    blanket.position.set(0, 0.055, 0);
    blanket.castShadow = true;
    blanket.receiveShadow = true;

    const kneeHump = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.155, 0.5, 20), drapeMat);
    kneeHump.rotation.z = Math.PI / 2;
    kneeHump.position.set(0, 0.11, -0.04);

    // Feet silhouette under sheet end
    [-0.12, 0.12].forEach((fx) => {
      const footBump = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.09, 8, 12), drapeMat);
      footBump.position.set(fx, 0.13, 0.31);
      lowerDrapeGroup.add(footBump);
    });

    lowerDrapeGroup.add(blanket, kneeHump);
    patientGroup.add(lowerDrapeGroup);

    // =================== INTERACTIVE 3D LANDMARKS ===================
    const landmarkGroup = new THREE.Group();
    landmarkGroup.position.set(0, 0.77, 0.05);
    patientGroup.add(landmarkGroup);

    interface LandmarkDef {
      id: AnatomicalZoneId;
      u: number;
      v: number;
      color: number;
      stages: ExamStage[];
    }

    const landmarkDefs: LandmarkDef[] = [
      { id: 'AORTIC', u: 0.0, v: -0.34, color: 0xdc2626, stages: ['auscultation'] },
      { id: 'R_RENAL', u: -0.22, v: -0.22, color: 0xea580c, stages: ['auscultation'] },
      { id: 'L_RENAL', u: 0.22, v: -0.22, color: 0xea580c, stages: ['auscultation'] },
      { id: 'R_ILIAC_VASC', u: -0.22, v: 0.34, color: 0xd97706, stages: ['auscultation'] },
      { id: 'L_ILIAC_VASC', u: 0.22, v: 0.34, color: 0xd97706, stages: ['auscultation'] },
      { id: 'R_FEMORAL', u: -0.26, v: 0.85, color: 0xb91c1c, stages: ['auscultation'] },
      { id: 'L_FEMORAL', u: 0.26, v: 0.85, color: 0xb91c1c, stages: ['auscultation'] },
      { id: 'LIVER_SPAN', u: -0.45, v: -0.42, color: 0x0284c7, stages: ['percussion'] },
      { id: 'SHIFTING_DULLNESS', u: -0.78, v: 0.05, color: 0x0ea5e9, stages: ['percussion'] },
      { id: 'FLUID_WAVE', u: 0.78, v: 0.05, color: 0x0ea5e9, stages: ['percussion'] },
      { id: 'CVA_R', u: -0.88, v: -0.35, color: 0x7c3aed, stages: ['percussion'] },
      { id: 'CVA_L', u: 0.88, v: -0.35, color: 0x7c3aed, stages: ['percussion'] },
      { id: 'MURPHY', u: -0.38, v: -0.5, color: 0x059669, stages: ['palpation'] },
      { id: 'MCBURNEY', u: -0.46, v: 0.44, color: 0x059669, stages: ['palpation'] },
      { id: 'REBOUND', u: -0.34, v: 0.32, color: 0x10b981, stages: ['palpation'] },
    ];

    const landmarkMeshes: { mesh: THREE.Mesh; def: LandmarkDef }[] = [];
    const pinGeo = new THREE.SphereGeometry(0.015, 16, 12);
    const ringGeo = new THREE.RingGeometry(0.019, 0.025, 24);
    ringGeo.rotateX(-Math.PI / 2);

    landmarkDefs.forEach((def) => {
      const mat = new THREE.MeshStandardMaterial({
        color: def.color,
        emissive: def.color,
        emissiveIntensity: 0.3,
        roughness: 0.3,
      });
      const pin = new THREE.Mesh(pinGeo, mat);
      pin.position.set(def.u * 0.23, evaluateAbdomenProfile(def.u, def.v, initialCase) + 0.016, def.v * 0.25);
      pin.userData.zoneId = def.id;
      pin.layers.enable(1);

      const halo = new THREE.Mesh(
        ringGeo,
        new THREE.MeshBasicMaterial({ color: def.color, transparent: true, opacity: 0.68, side: THREE.DoubleSide })
      );
      halo.position.y = -0.008;
      pin.add(halo);

      landmarkGroup.add(pin);
      landmarkMeshes.push({ mesh: pin, def });
    });

    const updateLandmarksVisibility = (stage: ExamStage) => {
      const c = propsRef.current.clinicalCase;
      landmarkMeshes.forEach(({ mesh, def }) => {
        mesh.visible = def.stages.includes(stage);
        mesh.position.y = evaluateAbdomenProfile(def.u, def.v, c) + 0.016;
      });
    };
    sceneHandlesRef.current.updateLandmarksVisibility = updateLandmarksVisibility;
    updateLandmarksVisibility(propsRef.current.activeStage);

    // Visual Feedback: Active Marker Ring + Expanding Action Pulse Ring
    const activeRing = new THREE.Mesh(
      new THREE.RingGeometry(0.026, 0.035, 32),
      new THREE.MeshBasicMaterial({ color: 0x0284c7, transparent: true, opacity: 0.92, side: THREE.DoubleSide })
    );
    activeRing.rotation.x = -Math.PI / 2;
    activeRing.visible = false;
    patientGroup.add(activeRing);

    const pulseRingMat = new THREE.MeshBasicMaterial({
      color: 0x0ea5e9,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    const pulseRing = new THREE.Mesh(new THREE.RingGeometry(0.02, 0.028, 32), pulseRingMat);
    pulseRing.rotation.x = -Math.PI / 2;
    pulseRing.visible = false;
    patientGroup.add(pulseRing);

    sceneHandlesRef.current.updateHighlightMarker = (x: number, z: number, visible: boolean, colorHex = 0x0284c7) => {
      activeRing.visible = visible;
      if (visible) {
        const u = THREE.MathUtils.clamp(x / 0.23, -0.98, 0.98);
        const v = THREE.MathUtils.clamp((z - 0.05) / 0.25, -0.98, 0.98);
        const y = 0.77 + evaluateAbdomenProfile(u, v, propsRef.current.clinicalCase) + 0.008;
        activeRing.position.set(x, y, z);
        (activeRing.material as THREE.MeshBasicMaterial).color.setHex(colorHex);

        pulseRing.position.set(x, y + 0.002, z);
        pulseRing.scale.set(1, 1, 1);
        pulseRing.visible = true;
        pulseRingMat.color.setHex(colorHex);
        sceneHandlesRef.current.pulseRingTimer = 0.7;
      }
    };

    // =================== 3D EXAMINATION TOOLS ===================
    const toolRoot = new THREE.Group();
    scene.add(toolRoot);

    const stethoscopeGroup = new THREE.Group();
    const steelMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.92, roughness: 0.16 });
    const rubberMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.78 });
    const chestpiece = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.016, 24), steelMat);
    const bellTop = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.022, 0.014, 20), steelMat);
    bellTop.position.y = 0.014;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.04, 12), steelMat);
    stem.rotation.z = -Math.PI / 3;
    stem.position.set(0.028, 0.022, 0);
    const tubeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.04, 0.032, 0),
      new THREE.Vector3(0.14, 0.14, 0.04),
      new THREE.Vector3(0.24, 0.26, 0.09),
    ]);
    const tubeMesh = new THREE.Mesh(new THREE.TubeGeometry(tubeCurve, 20, 0.0055, 8, false), rubberMat);
    stethoscopeGroup.add(chestpiece, bellTop, stem, tubeMesh);
    toolRoot.add(stethoscopeGroup);

    const percussionGroup = new THREE.Group();
    const gloveMat = new THREE.MeshStandardMaterial({
      color: '#bae6fd',
      roughness: 0.48,
      metalness: 0.04,
      transparent: true,
      opacity: 0.78,
    });
    const pleximeterFinger = new THREE.Mesh(new THREE.CapsuleGeometry(0.0085, 0.065, 6, 12), gloveMat);
    pleximeterFinger.rotation.z = Math.PI / 2;
    pleximeterFinger.position.set(0, 0.01, 0);
    const plexorHand = new THREE.Group();
    const plexorFinger = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.055, 6, 12), gloveMat);
    plexorFinger.rotation.x = Math.PI / 4;
    plexorFinger.position.set(0, 0.045, 0.03);
    plexorHand.add(plexorFinger);
    percussionGroup.add(pleximeterFinger, plexorHand);
    toolRoot.add(percussionGroup);

    const palpationGroup = new THREE.Group();
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.018, 0.075), gloveMat);
    palm.position.set(0, 0.028, 0.045);
    palm.rotation.x = -0.22;
    for (let f = -1.5; f <= 1.5; f += 1) {
      const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.0085, 0.055, 6, 10), gloveMat);
      finger.rotation.x = Math.PI / 2 + 0.18;
      finger.position.set(f * 0.019, 0.012, -0.012);
      palpationGroup.add(finger);
    }
    palpationGroup.add(palm);
    toolRoot.add(palpationGroup);

    const penlightGroup = new THREE.Group();
    const penBody = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.11, 14), steelMat);
    penBody.rotation.z = Math.PI / 2;
    const penBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.007, 10, 10),
      new THREE.MeshBasicMaterial({ color: '#fef08a' })
    );
    penBulb.position.x = -0.058;
    penlightGroup.add(penBody, penBulb);
    penlightGroup.position.set(0.38, 1.02, 0.05);
    toolRoot.add(penlightGroup);

    // =================== RAYCASTING & POINTER HANDLERS ===================
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);

    let pointerDownPos = { x: 0, y: 0 };
    let lastHoverTime = 0;

    function resolveHitZone(hit: THREE.Intersection): AnatomicalZoneId {
      if (hit.object.userData.zoneId) {
        return hit.object.userData.zoneId as AnatomicalZoneId;
      }
      const localPt = abdomenMesh.worldToLocal(hit.point.clone());
      const u = localPt.x / 0.23;
      const v = localPt.z / 0.25;

      if (propsRef.current.overlayGrid === 'regions') {
        const col = u < -0.33 ? 0 : u > 0.33 ? 2 : 1;
        const row = v < -0.33 ? 0 : v > 0.33 ? 2 : 1;
        const map: NineRegionId[][] = [
          ['R_HYPOCHONDRIAC', 'EPIGASTRIC', 'L_HYPOCHONDRIAC'],
          ['R_LUMBAR', 'UMBILICAL', 'L_LUMBAR'],
          ['R_ILIAC', 'HYPOGASTRIC', 'L_ILIAC'],
        ];
        return map[row][col];
      }

      if (u < 0 && v < 0) return 'RUQ';
      if (u >= 0 && v < 0) return 'LUQ';
      if (u < 0 && v >= 0) return 'RLQ';
      return 'LLQ';
    }

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 8) return;

      const rect = canvas.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(_pointer, camera);
      const targets = [
        abdomenMesh,
        ...landmarkMeshes.filter((m) => m.mesh.visible).map((m) => m.mesh),
      ];
      const intersects = raycaster.intersectObjects(targets, false);

      if (intersects.length > 0) {
        const hit = intersects[0];
        const zone = resolveHitZone(hit);
        const h = sceneHandlesRef.current;

        h.targetToolPos.set(hit.point.x, hit.point.y + 0.008, hit.point.z);

        const stage = propsRef.current.activeStage;
        const tool = propsRef.current.activeTool;
        const stageColor =
          stage === 'inspection'
            ? 0x0284c7
            : stage === 'auscultation'
            ? 0x0ea5e9
            : stage === 'percussion'
            ? 0x7c3aed
            : 0x059669;

        h.updateHighlightMarker?.(hit.point.x, hit.point.z, true, stageColor);

        if (stage === 'percussion') {
          h.toolTapTimer = 0.52;
          h.activeIndentPoint = new THREE.Vector2(hit.point.x, hit.point.z - 0.05);
          h.indentStrength = 0.013;
        } else if (stage === 'palpation') {
          h.toolPressDepth = tool === 'palpate_deep' || tool === 'palpate_rebound' ? 0.038 : 0.017;
          h.activeIndentPoint = new THREE.Vector2(hit.point.x, hit.point.z - 0.05);
          h.indentStrength = h.toolPressDepth;
        } else {
          h.toolPressDepth = 0.004;
          h.activeIndentPoint = null;
          h.indentStrength = 0;
        }

        propsRef.current.onZoneInteract(zone, { x: hit.point.x, z: hit.point.z });
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverTime < 45) return;
      lastHoverTime = now;

      const rect = canvas.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(_pointer, camera);
      const targets = [
        abdomenMesh,
        ...landmarkMeshes.filter((m) => m.mesh.visible).map((m) => m.mesh),
      ];
      const intersects = raycaster.intersectObjects(targets, false);
      if (intersects.length > 0) {
        canvas.style.cursor = 'pointer';
        propsRef.current.onZoneHover?.(resolveHitZone(intersects[0]));
      } else {
        canvas.style.cursor = 'grab';
        propsRef.current.onZoneHover?.(null);
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointermove', onPointerMove);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 640;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const resizeObserver = new ResizeObserver(() => onResize());
    resizeObserver.observe(container);

    const onContextLost = (ev: Event) => {
      ev.preventDefault();
    };
    canvas.addEventListener('webglcontextlost', onContextLost, false);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();
      const {
        clinicalCase: cCase,
        activeStage: stage,
        activeTool: tool,
        cameraPreset: camPreset,
        reactionLevel: react,
        isListening: listening,
      } = propsRef.current;
      const h = sceneHandlesRef.current;

      // 1. Smooth Camera Preset Glide
      if (h.cameraGoalPending) {
        if (camPreset === 'top') {
          _targetCamPos.set(0.0, 1.66, 0.06);
          _targetCtrl.set(0, 0.85, 0.05);
        } else if (camPreset === 'tangential') {
          _targetCamPos.set(0.98, 1.03, 0.06);
          _targetCtrl.set(0, 0.88, 0.04);
        } else if (camPreset === 'patient_face') {
          _targetCamPos.set(0.56, 1.38, -0.78);
          _targetCtrl.set(0, 0.9, -0.45);
        } else {
          _targetCamPos.set(0.74, 1.5, 0.54);
          _targetCtrl.set(0, 0.87, 0.04);
        }
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, 5.5, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, 5.5, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, 5.5, delta);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetCtrl.x, 5.5, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetCtrl.y, 5.5, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetCtrl.z, 5.5, delta);
        if (camera.position.distanceTo(_targetCamPos) < 0.012) {
          h.cameraGoalPending = false;
        }
      }

      controls.update();

      // 2. Physiological Breathing, AAA Pulsation, Visible Peristalsis, & Palpation Tissue Indent
      const breathRate = cCase.vitals.rr / 60;
      const breathAmp = cCase.id === 'tenderness' || react === 'severe_pain' ? 0.004 : 0.012;
      const breathWave = Math.sin(elapsed * breathRate * Math.PI * 2) * breathAmp;

      chestGroup.position.y = 0.805 + breathWave * 1.15;
      chestGroup.scale.y = 1 + breathWave * 1.45;

      const hrFreq = (cCase.vitals.hr / 60) * Math.PI * 2;
      const pulseBeat = cCase.visualProfile.visiblePulsation
        ? Math.pow(Math.max(0, Math.sin(elapsed * hrFreq)), 4) * 0.017
        : 0;

      if (h.aortaAneurysmMesh && h.aortaAneurysmMesh.visible) {
        const s = 1 + pulseBeat * 6.5;
        h.aortaAneurysmMesh.scale.set(0.95 * s, 0.85 * s, 1.45);
      }

      if (h.abdomenBaseY) {
        const pos = abdomenGeo.attributes.position as THREE.BufferAttribute;
        const hasPeristalsis = cCase.visualProfile.visiblePeristalsis;
        const indentPt = h.activeIndentPoint;

        if (stage !== 'palpation' && h.indentStrength > 0.0005) {
          h.indentStrength = THREE.MathUtils.damp(h.indentStrength, 0, 4.0, delta);
        }

        for (let i = 0; i < pos.count; i++) {
          const lx = pos.getX(i);
          const lz = pos.getZ(i);
          const u = lx / 0.23;
          const v = lz / 0.25;
          let y = h.abdomenBaseY[i] + breathWave * (1 - Math.abs(u)) * (v < 0.3 ? 0.85 : 0.45);

          if (pulseBeat > 0) {
            const du = u;
            const dv = v + 0.3;
            y += pulseBeat * Math.exp(-(du * du * 20 + dv * dv * 16));
          }

          if (hasPeristalsis) {
            const wave = Math.sin(u * 5.2 - elapsed * 2.8) * 0.0075 * Math.exp(-(v * v * 3.5));
            y += Math.max(0, wave);
          }

          if (indentPt && h.indentStrength > 0.0005) {
            const dx = lx - indentPt.x;
            const dz = lz - indentPt.y;
            const d2 = dx * dx + dz * dz;
            y -= h.indentStrength * Math.exp(-d2 * 380);
          }

          pos.setY(i, y);
        }
        pos.needsUpdate = true;
        abdomenGeo.computeVertexNormals();
      }

      // 3. Patient Facial & Body Guarding Reaction
      const inPain = react === 'moderate_pain' || react === 'severe_pain';
      const mildPain = react === 'mild_discomfort';
      const browTilt = inPain ? 0.35 : mildPain ? 0.15 : 0;
      const browDrop = inPain ? -0.008 : 0;
      leftBrow.rotation.z = THREE.MathUtils.damp(leftBrow.rotation.z, -browTilt, 8, delta);
      rightBrow.rotation.z = THREE.MathUtils.damp(rightBrow.rotation.z, browTilt, 8, delta);
      leftBrow.position.z = THREE.MathUtils.damp(leftBrow.position.z, -0.014 + browDrop, 8, delta);
      rightBrow.position.z = THREE.MathUtils.damp(rightBrow.position.z, -0.014 + browDrop, 8, delta);

      const eyeSquint = inPain ? 0.35 : mildPain ? 0.72 : 1.0;
      leftEye.scale.z = THREE.MathUtils.damp(leftEye.scale.z, eyeSquint, 8, delta);
      rightEye.scale.z = THREE.MathUtils.damp(rightEye.scale.z, eyeSquint, 8, delta);
      mouthMesh.scale.x = THREE.MathUtils.damp(mouthMesh.scale.x, inPain ? 1.3 : 1.0, 8, delta);
      mouthMesh.scale.y = THREE.MathUtils.damp(mouthMesh.scale.y, inPain ? 2.1 : 1.0, 8, delta);
      headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, inPain ? 0.09 : 0, 6, delta);

      // Guarding arm movement & knee flexion during pain
      const guardRot = inPain ? 0.18 : mildPain ? 0.06 : 0;
      leftArmGrp.rotation.z = THREE.MathUtils.damp(leftArmGrp.rotation.z, guardRot, 5, delta);
      rightArmGrp.rotation.z = THREE.MathUtils.damp(rightArmGrp.rotation.z, -guardRot, 5, delta);

      const targetKneeY = cCase.visualProfile.kneesFlexedPreference || inPain ? 0.165 : 0.11;
      kneeHump.position.y = THREE.MathUtils.damp(kneeHump.position.y, targetKneeY, 4, delta);

      // 4. Visual Pulse Ring Feedback
      if (h.pulseRingTimer > 0) {
        h.pulseRingTimer = Math.max(0, h.pulseRingTimer - delta);
        const progress = 1 - h.pulseRingTimer / 0.7;
        const s = 1 + progress * 2.4;
        pulseRing.scale.set(s, s, 1);
        pulseRingMat.opacity = (1 - progress) * 0.75;
        if (h.pulseRingTimer === 0) pulseRing.visible = false;
      }

      // 5. Examination Tool Positioning & Animation
      stethoscopeGroup.visible = stage === 'auscultation';
      percussionGroup.visible = stage === 'percussion';
      palpationGroup.visible = stage === 'palpation';
      penlightGroup.visible = stage === 'inspection' && tool === 'inspect_light';

      if (stage === 'auscultation') {
        const hoverBob = listening ? Math.sin(elapsed * 5.0) * 0.0015 : Math.sin(elapsed * 2.0) * 0.006 + 0.015;
        stethoscopeGroup.position.x = THREE.MathUtils.damp(stethoscopeGroup.position.x, h.targetToolPos.x, 9, delta);
        stethoscopeGroup.position.y = THREE.MathUtils.damp(stethoscopeGroup.position.y, h.targetToolPos.y + hoverBob, 9, delta);
        stethoscopeGroup.position.z = THREE.MathUtils.damp(stethoscopeGroup.position.z, h.targetToolPos.z, 9, delta);
        chestpiece.rotation.x = tool === 'stethoscope_bell' ? Math.PI : 0;
      } else if (stage === 'percussion') {
        percussionGroup.position.x = THREE.MathUtils.damp(percussionGroup.position.x, h.targetToolPos.x, 10, delta);
        percussionGroup.position.y = THREE.MathUtils.damp(percussionGroup.position.y, h.targetToolPos.y, 10, delta);
        percussionGroup.position.z = THREE.MathUtils.damp(percussionGroup.position.z, h.targetToolPos.z, 10, delta);
        if (h.toolTapTimer > 0) {
          h.toolTapTimer = Math.max(0, h.toolTapTimer - delta);
          plexorHand.rotation.x = Math.abs(Math.sin(h.toolTapTimer * Math.PI * 4)) * 0.55;
        } else {
          plexorHand.rotation.x = THREE.MathUtils.damp(plexorHand.rotation.x, 0.25, 8, delta);
        }
      } else if (stage === 'palpation') {
        const pressOffset = -h.toolPressDepth * 0.55;
        palpationGroup.position.x = THREE.MathUtils.damp(palpationGroup.position.x, h.targetToolPos.x, 10, delta);
        palpationGroup.position.y = THREE.MathUtils.damp(palpationGroup.position.y, h.targetToolPos.y + pressOffset, 10, delta);
        palpationGroup.position.z = THREE.MathUtils.damp(palpationGroup.position.z, h.targetToolPos.z, 10, delta);
      }

      if (tool === 'inspect_light') {
        tangentialLight.position.z = 0.05 + Math.sin(elapsed * 0.7) * 0.14;
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      window.removeEventListener('resize', onResize);
      resizeObserver.disconnect();
      controls.dispose();
      envTex.dispose();
      floorTex.dispose();
      shadowTex.dispose();
      screenTex.dispose();
      abdomenTex.dispose();
      abdomenGeo.dispose();
      abdomenMat.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="w-full h-full relative select-none"
      aria-label="Interactive 3D abdominal physical examination scene"
    />
  );
};
