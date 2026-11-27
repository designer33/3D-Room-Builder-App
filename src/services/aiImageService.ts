/**
 * AI Image Generation Service
 * Uses Gemini Imagen API if VITE_GEMINI_API_KEY is set,
 * otherwise falls back to enhanced canvas composite.
 */

import type { CanvasObject } from '../types';

export interface AIImageResult {
  imageUrl: string;   // base64 data URL or blob URL
  method: 'gemini' | 'canvas-composite';
}

// ── Gemini Imagen 3 ──────────────────────────────────────────────────────────
async function tryGeminiImageGen(
  prompt: string,
  apiKey: string,
): Promise<string | null> {
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=${apiKey}`;
    const body = {
      instances: [{ prompt }],
      parameters: { sampleCount: 1, aspectRatio: '16:9' },
    };
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) return null;
    const json = await res.json();
    const b64 = json?.predictions?.[0]?.bytesBase64Encoded;
    if (!b64) return null;
    return `data:image/png;base64,${b64}`;
  } catch {
    return null;
  }
}

// ── Enhanced canvas post-processing (fallback) ───────────────────────────────
async function enhancedComposite(
  stageDataUrl: string,
): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d')!;

      // Draw base
      ctx.drawImage(img, 0, 0);

      // --- Warm toning overlay (subtle golden hour feel) ---
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.06;
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, '#FFE4A0');
      grad.addColorStop(1, '#FFC06A');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.restore();

      // --- Vignette ---
      ctx.save();
      const vg = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, canvas.height * 0.3,
        canvas.width / 2, canvas.height / 2, canvas.height * 0.75,
      );
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(0,0,0,0.28)');
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.restore();

      // --- Soft top-light bloom ---
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = 0.07;
      const bloom = ctx.createRadialGradient(
        canvas.width / 2, 0, 0,
        canvas.width / 2, 0, canvas.height * 0.6,
      );
      bloom.addColorStop(0, '#FFFFFF');
      bloom.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = bloom;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.restore();

      resolve(canvas.toDataURL('image/jpeg', 0.95));
    };
    img.onerror = () => resolve(stageDataUrl);
    img.src = stageDataUrl;
  });
}

// ── Public API ───────────────────────────────────────────────────────────────
export async function generateAIRoomImage(
  stageDataUrl: string,
  objects: CanvasObject[],
  roomType: string,
): Promise<AIImageResult> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;

  if (apiKey && apiKey.trim() && apiKey !== 'your_key_here') {
    const productNames = objects.map((o) => o.productName).filter(Boolean);
    const roomLabel = roomType.replace(/-/g, ' ');
    const prompt =
      `Professional interior design photograph of a luxury ${roomLabel}. ` +
      `Features: ${productNames.join(', ')}. ` +
      `Photorealistic, well-lit with warm natural daylight, polished hardwood floor, ` +
      `cream walls, furniture arranged professionally by an interior designer, ` +
      `high-end home design magazine quality, 4K, ultra detail.`;

    const geminiUrl = await tryGeminiImageGen(prompt, apiKey);
    if (geminiUrl) {
      return { imageUrl: geminiUrl, method: 'gemini' };
    }
  }

  // Fallback: post-process the canvas export
  const enhanced = await enhancedComposite(stageDataUrl);
  return { imageUrl: enhanced, method: 'canvas-composite' };
}
