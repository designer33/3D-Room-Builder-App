import type { CanvasObject } from '../types';

// ─── SKU family detection ─────────────────────────────────────────────────────
function family(obj: CanvasObject): string {
  const sku = (obj.sku ?? '').toUpperCase();
  if (sku.startsWith('SOF')) return 'sofa';
  if (sku.startsWith('CHR')) return 'armchair';
  if (sku.startsWith('DCH')) return 'dining-chair';
  if (sku.startsWith('TBL') || sku.startsWith('DIN')) return 'table';
  if (sku.startsWith('BED')) return 'bed';
  if (sku.startsWith('RUG')) return 'rug';
  if (sku.startsWith('LMP')) return 'lamp';
  if (sku.startsWith('TVU')) return 'tv';
  if (sku.startsWith('WRD')) return 'wardrobe';
  if (sku.startsWith('SID')) return 'side-table';
  return 'accessory';
}

// ─── Clamp helper ─────────────────────────────────────────────────────────────
function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

// ─── Sizing rules (fraction of canvas width / height) ─────────────────────────
const SIZE_RULES: Record<string, { wFrac: number; hFrac: number }> = {
  sofa:         { wFrac: 0.38, hFrac: 0.20 },
  armchair:     { wFrac: 0.18, hFrac: 0.18 },
  'dining-chair': { wFrac: 0.12, hFrac: 0.14 },
  table:        { wFrac: 0.28, hFrac: 0.22 },
  bed:          { wFrac: 0.40, hFrac: 0.30 },
  rug:          { wFrac: 0.55, hFrac: 0.32 },
  lamp:         { wFrac: 0.10, hFrac: 0.18 },
  tv:           { wFrac: 0.32, hFrac: 0.14 },
  wardrobe:     { wFrac: 0.22, hFrac: 0.36 },
  'side-table': { wFrac: 0.12, hFrac: 0.12 },
  accessory:    { wFrac: 0.10, hFrac: 0.12 },
};

function sizedObj(obj: CanvasObject, cw: number, ch: number): CanvasObject {
  const f = family(obj);
  const rule = SIZE_RULES[f] ?? SIZE_RULES['accessory'];
  return { ...obj, width: cw * rule.wFrac, height: ch * rule.hFrac };
}

// ─── Layouts ──────────────────────────────────────────────────────────────────

function layoutLivingRoom(objects: CanvasObject[], cw: number, ch: number): CanvasObject[] {
  const result: CanvasObject[] = objects.map(o => sizedObj(o, cw, ch));
  const pad = 24;

  for (const o of result) {
    const f = family(o);
    switch (f) {
      case 'tv':
        o.x = cw / 2 - o.width / 2;
        o.y = pad;
        o.rotation = 0;
        break;
      case 'rug':
        o.x = cw / 2 - o.width / 2;
        o.y = ch * 0.42 - o.height / 2;
        o.rotation = 0;
        break;
      case 'sofa':
        o.x = cw / 2 - o.width / 2;
        o.y = ch * 0.56 - o.height / 2;
        o.rotation = 0;
        break;
      case 'table':
        o.x = cw / 2 - o.width / 2;
        o.y = ch * 0.42 - o.height / 2;
        o.rotation = 0;
        break;
      case 'armchair': {
        // Alternate left / right of sofa
        const sofa = result.find(x => family(x) === 'sofa');
        const sofaY = sofa ? sofa.y : ch * 0.56;
        const chairs = result.filter(x => family(x) === 'armchair');
        const idx = chairs.indexOf(o);
        if (idx % 2 === 0) {
          o.x = pad;
          o.y = sofaY - 10;
        } else {
          o.x = cw - o.width - pad;
          o.y = sofaY - 10;
        }
        o.rotation = idx % 2 === 0 ? 15 : -15;
        break;
      }
      case 'lamp': {
        const lamps = result.filter(x => family(x) === 'lamp');
        const idx = lamps.indexOf(o);
        if (idx % 2 === 0) {
          o.x = pad;
          o.y = ch * 0.5 - o.height / 2;
        } else {
          o.x = cw - o.width - pad;
          o.y = ch * 0.5 - o.height / 2;
        }
        o.rotation = 0;
        break;
      }
      case 'side-table': {
        const sts = result.filter(x => family(x) === 'side-table');
        const idx = sts.indexOf(o);
        const sofa = result.find(x => family(x) === 'sofa');
        const sofaY = sofa ? sofa.y + sofa.height * 0.1 : ch * 0.6;
        if (idx % 2 === 0) {
          o.x = pad + 60;
          o.y = sofaY;
        } else {
          o.x = cw - o.width - pad - 60;
          o.y = sofaY;
        }
        o.rotation = 0;
        break;
      }
      case 'wardrobe':
        o.x = pad;
        o.y = ch * 0.1;
        o.rotation = 0;
        break;
      default:
        // Accessories — scatter decoratively
        {
          const accs = result.filter(x => family(x) === 'accessory');
          const idx = accs.indexOf(o);
          o.x = clamp(cw * 0.15 + idx * 70, pad, cw - o.width - pad);
          o.y = clamp(ch * 0.65 + (idx % 2) * 30, pad, ch - o.height - pad);
          o.rotation = 0;
        }
        break;
    }
    // Clamp to canvas
    o.x = clamp(o.x, pad, cw - o.width - pad);
    o.y = clamp(o.y, pad, ch - o.height - pad);
  }
  return result;
}

function layoutBedroom(objects: CanvasObject[], cw: number, ch: number): CanvasObject[] {
  const result = objects.map(o => sizedObj(o, cw, ch));
  const pad = 24;

  for (const o of result) {
    const f = family(o);
    switch (f) {
      case 'bed':
        o.x = cw / 2 - o.width / 2;
        o.y = ch * 0.1;
        o.rotation = 0;
        break;
      case 'rug':
        o.x = cw / 2 - o.width / 2;
        o.y = ch * 0.5;
        o.rotation = 0;
        break;
      case 'wardrobe':
        o.x = pad;
        o.y = ch * 0.1;
        o.rotation = 0;
        break;
      case 'side-table':
      case 'lamp': {
        const bed = result.find(x => family(x) === 'bed');
        const bedY = bed ? bed.y + bed.height * 0.1 : ch * 0.2;
        const bedX = bed ? bed.x : cw / 2 - 100;
        const bedW = bed ? bed.width : 200;
        const items = result.filter(x => family(x) === f);
        const idx = items.indexOf(o);
        if (idx % 2 === 0) {
          o.x = clamp(bedX - o.width - 10, pad, cw - o.width - pad);
          o.y = bedY;
        } else {
          o.x = clamp(bedX + bedW + 10, pad, cw - o.width - pad);
          o.y = bedY;
        }
        o.rotation = 0;
        break;
      }
      default: {
        const accs = result.filter(x => !['bed','rug','wardrobe','side-table','lamp'].includes(family(x)));
        const idx = accs.indexOf(o);
        o.x = clamp(cw * 0.72 + (idx % 2) * (o.width + 10), pad, cw - o.width - pad);
        o.y = clamp(ch * 0.6 + Math.floor(idx / 2) * (o.height + 10), pad, ch - o.height - pad);
        o.rotation = 0;
        break;
      }
    }
    o.x = clamp(o.x, pad, cw - o.width - pad);
    o.y = clamp(o.y, pad, ch - o.height - pad);
  }
  return result;
}

function layoutDining(objects: CanvasObject[], cw: number, ch: number): CanvasObject[] {
  const result = objects.map(o => sizedObj(o, cw, ch));
  const pad = 24;
  const tableObj = result.find(x => family(x) === 'table');

  for (const o of result) {
    const f = family(o);
    if (f === 'table') {
      o.x = cw / 2 - o.width / 2;
      o.y = ch / 2 - o.height / 2;
      o.rotation = 0;
    } else if (f === 'dining-chair') {
      const chairs = result.filter(x => family(x) === 'dining-chair');
      const idx = chairs.indexOf(o);
      const count = chairs.length;
      const tx = tableObj ? tableObj.x : cw / 2 - 60;
      const ty = tableObj ? tableObj.y : ch / 2 - 50;
      const tw = tableObj ? tableObj.width : 120;
      const th = tableObj ? tableObj.height : 100;
      // Distribute chairs around table edges
      if (idx < Math.ceil(count / 2)) {
        // top row
        const spread = tw / Math.ceil(count / 2);
        o.x = clamp(tx + spread * idx + spread / 2 - o.width / 2, pad, cw - o.width - pad);
        o.y = clamp(ty - o.height - 8, pad, ch - o.height - pad);
        o.rotation = 180;
      } else {
        // bottom row
        const bottomIdx = idx - Math.ceil(count / 2);
        const spread = tw / Math.floor(count / 2);
        o.x = clamp(tx + spread * bottomIdx + spread / 2 - o.width / 2, pad, cw - o.width - pad);
        o.y = clamp(ty + th + 8, pad, ch - o.height - pad);
        o.rotation = 0;
      }
    } else if (f === 'lamp') {
      o.x = pad;
      o.y = pad;
      o.rotation = 0;
    } else {
      const accs = result.filter(x => !['table','dining-chair','lamp'].includes(family(x)));
      const idx = accs.indexOf(o);
      o.x = clamp(cw * 0.8 + (idx % 2) * (o.width + 8), pad, cw - o.width - pad);
      o.y = clamp(ch * 0.1 + Math.floor(idx / 2) * (o.height + 8), pad, ch - o.height - pad);
      o.rotation = 0;
    }
    o.x = clamp(o.x, pad, cw - o.width - pad);
    o.y = clamp(o.y, pad, ch - o.height - pad);
  }
  return result;
}

function layoutDefault(objects: CanvasObject[], cw: number, ch: number): CanvasObject[] {
  const result = objects.map(o => sizedObj(o, cw, ch));
  const pad = 24;
  const cols = Math.ceil(Math.sqrt(result.length));
  result.forEach((o, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cellW = (cw - pad * 2) / cols;
    const cellH = (ch - pad * 2) / Math.ceil(result.length / cols);
    o.x = clamp(pad + col * cellW + cellW / 2 - o.width / 2, pad, cw - o.width - pad);
    o.y = clamp(pad + row * cellH + cellH / 2 - o.height / 2, pad, ch - o.height - pad);
    o.rotation = 0;
  });
  return result;
}

// ─── Public API ───────────────────────────────────────────────────────────────
export function aiArrangeProducts(
  objects: CanvasObject[],
  canvasWidth: number,
  canvasHeight: number,
  roomCategory: string
): CanvasObject[] {
  if (objects.length === 0) return objects;

  const cat = roomCategory.toLowerCase();
  if (cat.includes('living')) return layoutLivingRoom(objects, canvasWidth, canvasHeight);
  if (cat.includes('bedroom') || cat.includes('bed')) return layoutBedroom(objects, canvasWidth, canvasHeight);
  if (cat.includes('dining') || cat.includes('kitchen')) return layoutDining(objects, canvasWidth, canvasHeight);
  return layoutDefault(objects, canvasWidth, canvasHeight);
}
