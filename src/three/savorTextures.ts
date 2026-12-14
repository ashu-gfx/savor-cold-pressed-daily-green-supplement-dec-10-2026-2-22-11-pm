import * as THREE from 'three';

function drawPaperGrain(ctx: CanvasRenderingContext2D, width: number, height: number, intensity = 14): void {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < data.length; i += 4) {
    const noise = (rand() - 0.5) * intensity;
    const fleck = rand() > 0.996 ? -18 : 0;
    data[i] = Math.min(255, Math.max(0, data[i] + noise + fleck));
    data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + noise + fleck));
    data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + noise + fleck));
  }
  ctx.putImageData(imageData, 0, 0);
}

function drawQrCode(ctx: CanvasRenderingContext2D, x: number, y: number, size: number): void {
  const cells = 15;
  const cell = size / cells;
  ctx.fillStyle = '#1d201d';
  const isCorner = (r: number, c: number) =>
    (r < 5 && c < 5) || (r < 5 && c >= cells - 5) || (r >= cells - 5 && c < 5);

  let hash = 491;
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      hash = (hash * 48271) % 2147483647;
      let fill = false;
      if (isCorner(r, c)) {
        const lr = r >= cells - 5 ? r - (cells - 5) : r;
        const lc = c >= cells - 5 ? c - (cells - 5) : c;
        fill = lr === 0 || lr === 4 || lc === 0 || lc === 4 || (lr === 2 && lc === 2);
      } else {
        fill = hash % 3 !== 0;
      }
      if (fill) {
        ctx.fillRect(x + c * cell, y + r * cell, Math.ceil(cell), Math.ceil(cell));
      }
    }
  }
}

export interface CartonTextureSet {
  front: THREE.CanvasTexture;
  side: THREE.CanvasTexture;
  back: THREE.CanvasTexture;
  plain: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
}

export function createCartonTextures(maxAnisotropy: number): CartonTextureSet {
  // 1. Front panel (512 x 1024)
  const frontCanvas = document.createElement('canvas');
  frontCanvas.width = 512;
  frontCanvas.height = 1024;
  const fctx = frontCanvas.getContext('2d')!;

  fctx.fillStyle = '#DBD6CD';
  fctx.fillRect(0, 0, 512, 1024);
  drawPaperGrain(fctx, 512, 1024, 15);

  // Subtle top crease shadow
  const topGrad = fctx.createLinearGradient(0, 0, 0, 120);
  topGrad.addColorStop(0, 'rgba(0,0,0,0.08)');
  topGrad.addColorStop(1, 'rgba(0,0,0,0)');
  fctx.fillStyle = topGrad;
  fctx.fillRect(0, 0, 512, 120);

  // Organic olive circle botanical emblem
  fctx.save();
  fctx.translate(256, 395);
  fctx.fillStyle = '#5B6950';
  fctx.beginPath();
  fctx.arc(0, 0, 98, 0, Math.PI * 2);
  fctx.fill();

  // Soft leaf botanical highlight inside emblem
  fctx.fillStyle = '#4B5841';
  fctx.beginPath();
  fctx.ellipse(18, 12, 52, 28, -0.5, 0, Math.PI * 2);
  fctx.fill();
  fctx.strokeStyle = 'rgba(235, 232, 224, 0.35)';
  fctx.lineWidth = 3;
  fctx.beginPath();
  fctx.moveTo(-40, 26);
  fctx.quadraticCurveTo(0, -10, 44, -22);
  fctx.stroke();
  fctx.restore();

  // Horizontal "Savor" wordmark rotated/styled cleanly like the carton in screenshot
  fctx.save();
  fctx.translate(205, 580);
  fctx.rotate(-Math.PI / 2);
  fctx.fillStyle = '#171917';
  fctx.font = '600 96px "Plus Jakarta Sans", sans-serif';
  fctx.fillText('Savor', -140, 0);
  fctx.font = '500 18px "DM Sans", sans-serif';
  fctx.fillText('TM', 135, -48);
  fctx.restore();

  // Vertical micro-copy next to Savor
  fctx.save();
  fctx.translate(278, 705);
  fctx.rotate(-Math.PI / 2);
  fctx.fillStyle = '#252825';
  fctx.font = '600 20px "DM Sans", sans-serif';
  fctx.fillText('Daily Green Supplement Juice', 0, 0);
  fctx.font = '500 17px "DM Sans", sans-serif';
  fctx.fillText('Supplement Currents 15', 0, 26);
  fctx.fillStyle = '#424742';
  fctx.font = '400 16px "DM Sans", sans-serif';
  fctx.fillText('Cold Pressed. Zero Additives', 0, 52);
  fctx.restore();

  // Bottom 0.5L label
  fctx.fillStyle = '#1d201d';
  fctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
  fctx.fillText('0.5L', 38, 976);

  // Small QR on bottom-right
  drawQrCode(fctx, 392, 900, 74);

  // 2. Side / Nutritional panel (512 x 1024)
  const sideCanvas = document.createElement('canvas');
  sideCanvas.width = 512;
  sideCanvas.height = 1024;
  const sctx = sideCanvas.getContext('2d')!;
  sctx.fillStyle = '#D5CFC5';
  sctx.fillRect(0, 0, 512, 1024);
  drawPaperGrain(sctx, 512, 1024, 15);

  sctx.fillStyle = '#1c1f1c';
  sctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
  sctx.fillText('Cold-Pressed Formula', 46, 170);

  sctx.fillStyle = '#424742';
  sctx.font = '400 18px "DM Sans", sans-serif';
  const lines = [
    'Organic Kale · Spirulina · Wheatgrass',
    'Cold-pressed within 4 hours of harvest.',
    'Zero added sugar. Zero preservatives.',
    '',
    'PACKAGING METRICS',
    '· 97% Plant-based FSC® paperboard',
    '· 65% Lower carbon footprint',
    '· Bio-based Nordic tall-oil cap',
    '· 100% Recyclable fiber stream',
  ];
  lines.forEach((line, idx) => {
    sctx.fillStyle = line.startsWith('PACKAGING') ? '#1c1f1c' : '#3d413d';
    sctx.font = line.startsWith('PACKAGING')
      ? '600 18px "Plus Jakarta Sans", sans-serif'
      : '400 17px "DM Sans", sans-serif';
    sctx.fillText(line, 46, 230 + idx * 38);
  });

  drawQrCode(sctx, 46, 780, 110);
  sctx.fillStyle = '#252825';
  sctx.font = '500 16px "DM Sans", sans-serif';
  sctx.fillText('Scan for harvest batch', 176, 830);
  sctx.fillText('& carbon ledger', 176, 856);

  // 3. Back panel (512 x 1024)
  const backCanvas = document.createElement('canvas');
  backCanvas.width = 512;
  backCanvas.height = 1024;
  const bctx = backCanvas.getContext('2d')!;
  bctx.fillStyle = '#DAD4CA';
  bctx.fillRect(0, 0, 512, 1024);
  drawPaperGrain(bctx, 512, 1024, 15);

  bctx.fillStyle = '#171917';
  bctx.font = '600 54px "Plus Jakarta Sans", sans-serif';
  bctx.fillText('Savor™', 48, 175);

  bctx.fillStyle = '#3f443f';
  bctx.font = '400 18px "DM Sans", sans-serif';
  const backCopy = [
    'Crafted daily from cold-pressed greens,',
    'botanical minerals, and natural citrus.',
    '',
    'Shake gently before pouring.',
    'Keep chilled below 4°C once opened.',
    'Best enjoyed within 48 hours.',
  ];
  backCopy.forEach((line, i) => bctx.fillText(line, 48, 250 + i * 34));

  bctx.strokeStyle = 'rgba(23,25,23,0.22)';
  bctx.lineWidth = 2;
  bctx.strokeRect(48, 520, 416, 240);
  bctx.fillStyle = '#171917';
  bctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  bctx.fillText('NUTRITION FACTS · PER 250ML', 70, 560);
  bctx.font = '400 16px "DM Sans", sans-serif';
  const facts = [
    ['Energy', '42 kcal'],
    ['Vitamin C', '180% DV'],
    ['Chlorophyll', '120 mg'],
    ['Added Sugar', '0 g'],
  ];
  facts.forEach(([k, v], i) => {
    const y = 606 + i * 36;
    bctx.fillText(k, 70, y);
    bctx.fillText(v, 360, y);
  });

  bctx.fillStyle = '#1d201d';
  bctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  bctx.fillText('0.5L · PLANT-BASED', 48, 960);

  // 4. Plain kraft gable/flap texture (256 x 256)
  const plainCanvas = document.createElement('canvas');
  plainCanvas.width = 256;
  plainCanvas.height = 256;
  const pctx = plainCanvas.getContext('2d')!;
  pctx.fillStyle = '#D9D3CA';
  pctx.fillRect(0, 0, 256, 256);
  drawPaperGrain(pctx, 256, 256, 16);

  // Subtle neck stamp
  pctx.fillStyle = 'rgba(26, 29, 26, 0.72)';
  pctx.font = '500 12px "DM Sans", sans-serif';
  pctx.fillText('100% PLANT-BASED CARTON', 38, 134);

  // 5. Paperboard Bump Texture (linear, NoColorSpace)
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 256;
  bumpCanvas.height = 256;
  const bmctx = bumpCanvas.getContext('2d')!;
  bmctx.fillStyle = '#808080';
  bmctx.fillRect(0, 0, 256, 256);
  drawPaperGrain(bmctx, 256, 256, 26);

  const mkTex = (canvas: HTMLCanvasElement, isColor = true) => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.anisotropy = Math.min(8, maxAnisotropy);
    t.needsUpdate = true;
    return t;
  };

  return {
    front: mkTex(frontCanvas, true),
    side: mkTex(sideCanvas, true),
    back: mkTex(backCanvas, true),
    plain: mkTex(plainCanvas, true),
    bump: mkTex(bumpCanvas, false),
  };
}

export function createDieCutPanelTexture(
  label: string,
  subLabel: string,
  width = 256,
  height = 512,
  withLogo = false,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#E5E2DC';
  ctx.fillRect(0, 0, width, height);
  drawPaperGrain(ctx, width, height, 10);

  // Crisp blueprint fold borders
  ctx.strokeStyle = 'rgba(95, 100, 94, 0.25)';
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, width - 8, height - 8);

  if (withLogo) {
    ctx.fillStyle = 'rgba(91, 105, 80, 0.16)';
    ctx.beginPath();
    ctx.arc(width / 2, height * 0.42, width * 0.26, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#252825';
    ctx.font = '600 32px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Savor', width / 2, height * 0.56);
  }

  if (label) {
    ctx.fillStyle = 'rgba(21, 23, 21, 0.45)';
    ctx.font = '600 13px "DM Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, width / 2, height - 32);
  }
  if (subLabel) {
    ctx.fillStyle = 'rgba(21, 23, 21, 0.30)';
    ctx.font = '400 11px "DM Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(subLabel, width / 2, height - 16);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
