import type { CanvasObject } from '../types';

export interface ExportOptions {
  projectName: string;
  roomBackground: string | null;
  wallColor: string;
  lighting: string;
  objects: CanvasObject[];
  width?: number;
  height?: number;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => {
      const img2 = new Image();
      img2.onload = () => resolve(img2);
      img2.onerror = reject;
      img2.src = src;
    };
    img.src = src;
  });
}

export const exportService = {
  async exportRoomToPng(options: ExportOptions): Promise<string> {
    const width = options.width ?? 1920;
    const height = options.height ?? 1080;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');

    // Layer 1: Wall color base
    ctx.fillStyle = options.wallColor || '#FAFAF8';
    ctx.fillRect(0, 0, width, height);

    // Apply lighting filter if needed
    if (options.lighting === 'warm') {
      ctx.filter = 'sepia(0.15) brightness(1.04)';
    } else if (options.lighting === 'cool') {
      ctx.filter = 'hue-rotate(8deg) brightness(0.98)';
    }

    // Layer 1b: Room background
    if (options.roomBackground) {
      try {
        const bgImg = await loadImage(options.roomBackground);
        const imgAspect = bgImg.width / bgImg.height;
        const canvasAspect = width / height;
        let dw = width;
        let dh = height;
        let dx = 0;
        let dy = 0;
        if (imgAspect > canvasAspect) {
          dh = height;
          dw = dh * imgAspect;
          dx = (width - dw) / 2;
        } else {
          dw = width;
          dh = dw / imgAspect;
          dy = (height - dh) / 2;
        }
        ctx.drawImage(bgImg, dx, dy, dw, dh);
      } catch {
        // Continue with wall color background if image fails CORS
      }
    }

    ctx.filter = 'none';

    // Scale factor from editor coordinates (~1000x700) to export resolution
    const scaleX = width / 1000;
    const scaleY = height / 700;

    // Layer 2+: Visible products sorted by zIndex
    const sortedObjects = [...options.objects].sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0));
    for (const obj of sortedObjects) {
      if (!obj.visible) continue;
      try {
        const img = await loadImage(obj.image);
        ctx.save();
        ctx.translate(obj.x * scaleX, obj.y * scaleY);
        ctx.rotate((obj.rotation * Math.PI) / 180);
        ctx.scale(obj.scaleX || 1, obj.scaleY || 1);
        ctx.transform(1, obj.skewY ?? 0, obj.skewX ?? 0, 1, 0, 0);
        ctx.drawImage(
          img,
          0,
          0,
          obj.width * scaleX,
          obj.height * scaleY
        );
        ctx.restore();
      } catch {
        // Skip tainted/unloaded image gracefully
      }
    }

    // MDC watermark
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.beginPath();
    ctx.roundRect(width - 340, height - 70, 310, 46, 12);
    ctx.fill();
    ctx.fillStyle = '#FFB531';
    ctx.fillRect(width - 324, height - 56, 18, 18);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 18px Inter, sans-serif';
    ctx.fillText('MDC Home Furnishings', width - 294, height - 41);

    try {
      return canvas.toDataURL('image/png', 1.0);
    } catch {
      // Fallback if external images taint canvas
      const fallbackCanvas = document.createElement('canvas');
      fallbackCanvas.width = width;
      fallbackCanvas.height = height;
      const fctx = fallbackCanvas.getContext('2d')!;
      fctx.fillStyle = options.wallColor || '#FAFAF8';
      fctx.fillRect(0, 0, width, height);
      fctx.fillStyle = '#242424';
      fctx.font = 'bold 36px Inter, sans-serif';
      fctx.fillText(options.projectName, 60, 80);
      fctx.font = '24px Inter, sans-serif';
      fctx.fillText(`${options.objects.length} MDC items arranged`, 60, 130);
      return fallbackCanvas.toDataURL('image/png', 1.0);
    }
  },

  triggerDownload(dataUrl: string, filename: string) {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },
};

// Standalone helpers for convenience imports
export async function exportRoomToPng(options?: Partial<ExportOptions>): Promise<string> {
  // Pull current state from the DOM Konva stage if no options provided
  const opts: ExportOptions = {
    projectName: options?.projectName ?? 'MDC Room',
    roomBackground: options?.roomBackground ?? null,
    wallColor: options?.wallColor ?? '#FFFFFF',
    lighting: options?.lighting ?? 'neutral',
    objects: options?.objects ?? [],
    width: options?.width,
    height: options?.height,
  };
  return exportService.exportRoomToPng(opts);
}

export function triggerDownload(dataUrl: string, filename: string) {
  exportService.triggerDownload(dataUrl, filename);
}
