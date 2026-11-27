/**
 * Studio-grade transparent-background vector furniture cutouts (SVG data URIs).
 * Every asset has a 100% transparent background, soft drop shadow, realistic shading,
 * and supports dynamic variant coloring without CORS issues.
 */

function toSvgUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

function shadeColor(hex: string, percent: number): string {
  const clean = hex.replace('#', '');
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean.padEnd(6, '8');
  const num = parseInt(full, 16);
  const r = Math.min(255, Math.max(0, ((num >> 16) & 0xff) + percent));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + percent));
  const b = Math.min(255, Math.max(0, (num & 0xff) + percent));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export function getFurnitureAsset(sku: string, color = '#D4B896'): string {
  const base = color;
  const dark = shadeColor(base, -28);
  const darker = shadeColor(base, -48);
  const light = shadeColor(base, 22);

  // L-SHAPE SOFA
  if (sku === 'SOF-002') {
    return toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240" width="400" height="240">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${light}"/>
            <stop offset="100%" stop-color="${dark}"/>
          </linearGradient>
        </defs>
        <ellipse cx="200" cy="218" rx="175" ry="14" fill="rgba(0,0,0,0.16)"/>
        <rect x="35" y="185" width="12" height="28" rx="3" fill="#4A3525"/>
        <rect x="230" y="185" width="12" height="28" rx="3" fill="#4A3525"/>
        <rect x="352" y="195" width="12" height="22" rx="3" fill="#4A3525"/>
        <!-- Backrest -->
        <rect x="28" y="48" width="344" height="82" rx="18" fill="${dark}"/>
        <rect x="44" y="58" width="102" height="64" rx="12" fill="url(#g)" stroke="${darker}" stroke-width="1.5"/>
        <rect x="150" y="58" width="102" height="64" rx="12" fill="url(#g)" stroke="${darker}" stroke-width="1.5"/>
        <rect x="256" y="58" width="102" height="64" rx="12" fill="url(#g)" stroke="${darker}" stroke-width="1.5"/>
        <!-- Main seat -->
        <rect x="24" y="116" width="352" height="72" rx="14" fill="${base}" stroke="${dark}" stroke-width="2"/>
        <!-- Chaise extension -->
        <rect x="254" y="116" width="122" height="92" rx="14" fill="${light}" stroke="${dark}" stroke-width="2"/>
        <!-- Armrests -->
        <rect x="18" y="88" width="28" height="96" rx="12" fill="${dark}"/>
        <rect x="354" y="88" width="28" height="96" rx="12" fill="${dark}"/>
        <!-- Accent pillows -->
        <rect x="52" y="76" width="36" height="34" rx="8" transform="rotate(-8 70 93)" fill="#FFB531"/>
        <rect x="312" y="76" width="36" height="34" rx="8" transform="rotate(8 330 93)" fill="#EC6B1F"/>
      </svg>
    `);
  }

  // SOFAS
  if (sku.startsWith('SOF-')) {
    return toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 210" width="380" height="210">
        <defs>
          <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${light}"/>
            <stop offset="100%" stop-color="${base}"/>
          </linearGradient>
        </defs>
        <ellipse cx="190" cy="190" rx="165" ry="12" fill="rgba(0,0,0,0.16)"/>
        <rect x="42" y="158" width="12" height="28" rx="3" fill="#4A3525"/>
        <rect x="326" y="158" width="12" height="28" rx="3" fill="#4A3525"/>
        <!-- Back -->
        <rect x="34" y="34" width="312" height="84" rx="20" fill="${dark}"/>
        <rect x="48" y="44" width="90" height="66" rx="12" fill="url(#sg)" stroke="${darker}" stroke-width="1.5"/>
        <rect x="145" y="44" width="90" height="66" rx="12" fill="url(#sg)" stroke="${darker}" stroke-width="1.5"/>
        <rect x="242" y="44" width="90" height="66" rx="12" fill="url(#sg)" stroke="${darker}" stroke-width="1.5"/>
        <!-- Seat cushions -->
        <rect x="36" y="106" width="308" height="58" rx="12" fill="${base}" stroke="${dark}" stroke-width="2"/>
        <line x1="140" y1="108" x2="140" y2="162" stroke="${dark}" stroke-width="2"/>
        <line x1="240" y1="108" x2="240" y2="162" stroke="${dark}" stroke-width="2"/>
        <!-- Armrests -->
        <rect x="16" y="76" width="34" height="88" rx="14" fill="${dark}" stroke="${darker}" stroke-width="1.5"/>
        <rect x="330" y="76" width="34" height="88" rx="14" fill="${dark}" stroke="${darker}" stroke-width="1.5"/>
        <!-- Throw pillows -->
        <rect x="54" y="68" width="34" height="34" rx="8" transform="rotate(-10 71 85)" fill="#FFB531"/>
        <rect x="292" y="68" width="34" height="34" rx="8" transform="rotate(10 309 85)" fill="#FAF5EB"/>
      </svg>
    `);
  }

  // ARMCHAIRS & DINING CHAIRS
  if (sku.startsWith('CHR-') || sku.startsWith('DCH-')) {
    const isEgg = sku === 'CHR-005';
    if (isEgg) {
      return toSvgUri(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 240" width="220" height="240">
          <ellipse cx="110" cy="222" rx="68" ry="10" fill="rgba(0,0,0,0.16)"/>
          <path d="M110 175 L110 215 M75 215 L145 215 M85 218 L135 218" stroke="#9CA3AF" stroke-width="8" stroke-linecap="round"/>
          <path d="M52 135 C42 60, 72 22, 110 22 C148 22, 178 60, 168 135 C164 168, 144 182, 110 182 C76 182, 56 168, 52 135 Z" fill="${dark}"/>
          <path d="M64 132 C56 72, 80 38, 110 38 C140 38, 164 72, 156 132 C152 158, 136 170, 110 170 C84 170, 68 158, 64 132 Z" fill="${light}"/>
          <ellipse cx="110" cy="144" rx="44" ry="18" fill="${base}" stroke="${darker}" stroke-width="1.5"/>
        </svg>
      `);
    }
    return toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 230" width="220" height="230">
        <ellipse cx="110" cy="212" rx="74" ry="10" fill="rgba(0,0,0,0.16)"/>
        <line x1="62" y1="158" x2="52" y2="206" stroke="#5C3A21" stroke-width="9" stroke-linecap="round"/>
        <line x1="158" y1="158" x2="168" y2="206" stroke="#5C3A21" stroke-width="9" stroke-linecap="round"/>
        <line x1="72" y1="156" x2="68" y2="196" stroke="#422815" stroke-width="7" stroke-linecap="round"/>
        <line x1="148" y1="156" x2="152" y2="196" stroke="#422815" stroke-width="7" stroke-linecap="round"/>
        <!-- Backrest -->
        <rect x="48" y="34" width="124" height="92" rx="22" fill="${dark}" stroke="${darker}" stroke-width="2"/>
        <rect x="60" y="46" width="100" height="72" rx="14" fill="${light}"/>
        <!-- Seat -->
        <rect x="44" y="114" width="132" height="48" rx="14" fill="${base}" stroke="${dark}" stroke-width="2"/>
        <!-- Arms -->
        <rect x="34" y="88" width="24" height="70" rx="11" fill="${dark}"/>
        <rect x="162" y="88" width="24" height="70" rx="11" fill="${dark}"/>
      </svg>
    `);
  }

  // COFFEE TABLES & SIDE TABLES & DINING TABLES
  if (sku.startsWith('TBL-') || sku.startsWith('SID-') || sku.startsWith('DIN-')) {
    return toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 190" width="320" height="190">
        <ellipse cx="160" cy="172" rx="135" ry="11" fill="rgba(0,0,0,0.15)"/>
        <!-- Legs -->
        <rect x="52" y="78" width="12" height="86" rx="4" fill="#3C2A1E"/>
        <rect x="256" y="78" width="12" height="86" rx="4" fill="#3C2A1E"/>
        <rect x="86" y="74" width="10" height="76" rx="3" fill="#2A1C12"/>
        <rect x="224" y="74" width="10" height="76" rx="3" fill="#2A1C12"/>
        <!-- Apron -->
        <rect x="46" y="68" width="228" height="16" rx="4" fill="${darker}"/>
        <!-- Table top -->
        <ellipse cx="160" cy="64" rx="138" ry="30" fill="${dark}"/>
        <ellipse cx="160" cy="58" rx="138" ry="28" fill="${light}" stroke="${dark}" stroke-width="2"/>
        <ellipse cx="160" cy="56" rx="118" ry="18" fill="${base}" opacity="0.5"/>
      </svg>
    `);
  }

  // BEDS
  if (sku.startsWith('BED-')) {
    return toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 260" width="380" height="260">
        <ellipse cx="190" cy="240" rx="165" ry="13" fill="rgba(0,0,0,0.16)"/>
        <!-- Legs -->
        <rect x="46" y="210" width="14" height="24" rx="3" fill="#4A3525"/>
        <rect x="320" y="210" width="14" height="24" rx="3" fill="#4A3525"/>
        <!-- Headboard -->
        <rect x="42" y="24" width="296" height="118" rx="16" fill="${dark}" stroke="${darker}" stroke-width="2"/>
        <rect x="58" y="38" width="126" height="84" rx="10" fill="${light}" opacity="0.6"/>
        <rect x="196" y="38" width="126" height="84" rx="10" fill="${light}" opacity="0.6"/>
        <!-- Pillows -->
        <rect x="68" y="96" width="106" height="44" rx="12" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="2"/>
        <rect x="206" y="96" width="106" height="44" rx="12" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="2"/>
        <!-- Mattress & Duvet -->
        <rect x="36" y="132" width="308" height="84" rx="14" fill="#F9FAFB" stroke="#D1D5DB" stroke-width="2"/>
        <rect x="36" y="156" width="308" height="60" rx="12" fill="${base}" stroke="${dark}" stroke-width="2"/>
        <!-- Throw blanket -->
        <rect x="42" y="182" width="296" height="26" rx="8" fill="${darker}" opacity="0.65"/>
      </svg>
    `);
  }

  // LAMPS
  if (sku.startsWith('LMP-')) {
    if (sku === 'LMP-001') {
      return toSvgUri(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 300" width="180" height="300">
          <ellipse cx="70" cy="284" rx="44" ry="8" fill="rgba(0,0,0,0.16)"/>
          <ellipse cx="70" cy="280" rx="36" ry="7" fill="${dark}"/>
          <path d="M70 278 L70 110 Q70 34 128 46" fill="none" stroke="${darker}" stroke-width="6" stroke-linecap="round"/>
          <path d="M104 68 L152 68 L162 112 L94 112 Z" fill="${light}" stroke="${dark}" stroke-width="2"/>
          <ellipse cx="128" cy="112" rx="34" ry="6" fill="#FFE28A" opacity="0.85"/>
        </svg>
      `);
    }
    return toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 240" width="160" height="240">
        <ellipse cx="80" cy="224" rx="44" ry="8" fill="rgba(0,0,0,0.16)"/>
        <rect x="58" y="142" width="44" height="78" rx="16" fill="${base}" stroke="${dark}" stroke-width="2"/>
        <rect x="74" y="114" width="12" height="32" fill="#D4AF37"/>
        <path d="M40 44 L120 44 L138 118 L22 118 Z" fill="#FFF8E7" stroke="#E5D5B5" stroke-width="2"/>
        <ellipse cx="80" cy="118" rx="58" ry="8" fill="#FFE49E" opacity="0.7"/>
      </svg>
    `);
  }

  // RUGS
  if (sku.startsWith('RUG-')) {
    return toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 160" width="380" height="160">
        <ellipse cx="190" cy="146" rx="172" ry="10" fill="rgba(0,0,0,0.12)"/>
        <polygon points="48,30 332,30 368,136 12,136" fill="${base}" stroke="${dark}" stroke-width="3"/>
        <polygon points="72,44 308,44 336,122 44,122" fill="${light}" opacity="0.55" stroke="${darker}" stroke-width="2" stroke-dasharray="8 6"/>
        <polygon points="140,62 240,62 254,104 126,104" fill="${dark}" opacity="0.35"/>
      </svg>
    `);
  }

  // TV UNITS & WARDROBES
  if (sku.startsWith('TVU-') || sku.startsWith('WRD-')) {
    const isWardrobe = sku.startsWith('WRD-');
    if (isWardrobe) {
      return toSvgUri(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 320" width="280" height="320">
          <ellipse cx="140" cy="304" rx="115" ry="10" fill="rgba(0,0,0,0.16)"/>
          <rect x="28" y="20" width="224" height="278" rx="8" fill="${base}" stroke="${dark}" stroke-width="3"/>
          <line x1="140" y1="22" x2="140" y2="296" stroke="${darker}" stroke-width="3"/>
          <rect x="44" y="36" width="84" height="246" rx="4" fill="${light}" opacity="0.5"/>
          <rect x="152" y="36" width="84" height="246" rx="4" fill="${light}" opacity="0.5"/>
          <rect x="122" y="140" width="8" height="36" rx="3" fill="#4A3525"/>
          <rect x="150" y="140" width="8" height="36" rx="3" fill="#4A3525"/>
        </svg>
      `);
    }
    return toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150" width="360" height="150">
        <ellipse cx="180" cy="136" rx="158" ry="9" fill="rgba(0,0,0,0.16)"/>
        <rect x="34" y="110" width="10" height="24" rx="2" fill="#2C2C2C"/>
        <rect x="316" y="110" width="10" height="24" rx="2" fill="#2C2C2C"/>
        <rect x="20" y="30" width="320" height="82" rx="10" fill="${base}" stroke="${dark}" stroke-width="2.5"/>
        <rect x="34" y="44" width="90" height="54" rx="6" fill="${light}" stroke="${dark}" stroke-width="1.5"/>
        <rect x="135" y="44" width="90" height="54" rx="6" fill="${darker}" opacity="0.25"/>
        <rect x="236" y="44" width="90" height="54" rx="6" fill="${light}" stroke="${dark}" stroke-width="1.5"/>
      </svg>
    `);
  }

  // MIRRORS
  if (sku === 'DCO-003') {
    return toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220" width="220" height="220">
        <defs>
          <linearGradient id="mg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FFFFFF"/>
            <stop offset="50%" stop-color="#DBEAFE"/>
            <stop offset="100%" stop-color="#BFDBFE"/>
          </linearGradient>
        </defs>
        <circle cx="110" cy="114" r="92" fill="rgba(0,0,0,0.14)"/>
        <circle cx="110" cy="110" r="90" fill="${base}" stroke="${dark}" stroke-width="4"/>
        <circle cx="110" cy="110" r="80" fill="url(#mg)"/>
        <line x1="65" y1="65" x2="105" y2="105" stroke="white" stroke-width="5" stroke-linecap="round" opacity="0.7"/>
      </svg>
    `);
  }

  // WALL ART
  if (sku === 'DCO-002') {
    return toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 250" width="200" height="250">
        <rect x="24" y="24" width="156" height="206" rx="6" fill="rgba(0,0,0,0.14)"/>
        <rect x="18" y="18" width="156" height="206" rx="4" fill="${base}" stroke="${dark}" stroke-width="4"/>
        <rect x="30" y="30" width="132" height="182" fill="#FAFAF8"/>
        <circle cx="96" cy="96" r="38" fill="#FFB531" opacity="0.85"/>
        <path d="M50 182 Q96 120 142 182 Z" fill="#EC6B1F" opacity="0.85"/>
        <circle cx="128" cy="70" r="14" fill="#242424"/>
      </svg>
    `);
  }

  // VASES
  if (sku === 'DCO-001') {
    return toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 220" width="160" height="220">
        <ellipse cx="80" cy="204" rx="46" ry="8" fill="rgba(0,0,0,0.15)"/>
        <path d="M64 46 L96 46 L92 78 C118 96, 122 158, 102 198 L58 198 C38 158, 42 96, 68 78 Z" fill="${base}" stroke="${dark}" stroke-width="2.5"/>
        <ellipse cx="80" cy="46" rx="16" ry="5" fill="${dark}"/>
        <path d="M74 44 Q62 18 52 12 M84 44 Q92 14 106 10" stroke="#4D7C52" stroke-width="3" fill="none" stroke-linecap="round"/>
      </svg>
    `);
  }

  // CUSHIONS
  if (sku === 'DCO-004') {
    return toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 160" width="180" height="160">
        <ellipse cx="90" cy="144" rx="68" ry="9" fill="rgba(0,0,0,0.15)"/>
        <path d="M28 32 Q90 18 152 32 Q164 82 152 132 Q90 146 28 132 Q16 82 28 32 Z" fill="${base}" stroke="${dark}" stroke-width="2.5"/>
        <path d="M48 48 Q90 40 132 48 Q138 82 132 116 Q90 124 48 116 Q42 82 48 48 Z" fill="${light}" opacity="0.55"/>
      </svg>
    `);
  }

  // CURTAINS
  if (sku.startsWith('CUR-')) {
    return toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 340" width="240" height="340">
        <rect x="16" y="18" width="208" height="8" rx="4" fill="#374151"/>
        <path d="M24 26 L108 26 L98 322 L20 322 Z" fill="${base}" opacity="0.88" stroke="${dark}" stroke-width="1.5"/>
        <path d="M132 26 L216 26 L220 322 L142 322 Z" fill="${base}" opacity="0.88" stroke="${dark}" stroke-width="1.5"/>
        <line x1="48" y1="26" x2="42" y2="322" stroke="${dark}" stroke-width="1.5" opacity="0.4"/>
        <line x1="76" y1="26" x2="70" y2="322" stroke="${dark}" stroke-width="1.5" opacity="0.4"/>
        <line x1="164" y1="26" x2="170" y2="322" stroke="${dark}" stroke-width="1.5" opacity="0.4"/>
        <line x1="192" y1="26" x2="198" y2="322" stroke="${dark}" stroke-width="1.5" opacity="0.4"/>
      </svg>
    `);
  }

  // INDOOR PLANT / DEFAULT ACCESSORY
  return toSvgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 260" width="180" height="260">
      <ellipse cx="90" cy="244" rx="46" ry="8" fill="rgba(0,0,0,0.16)"/>
      <path d="M56 172 L124 172 L114 238 L66 238 Z" fill="${base}" stroke="${dark}" stroke-width="2.5"/>
      <line x1="90" y1="172" x2="90" y2="90" stroke="#6B4F35" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="64" cy="96" rx="28" ry="18" transform="rotate(-24 64 96)" fill="#4D7C52"/>
      <ellipse cx="116" cy="96" rx="28" ry="18" transform="rotate(24 116 96)" fill="#5E9163"/>
      <ellipse cx="90" cy="62" rx="26" ry="28" fill="#6AA16F"/>
      <ellipse cx="72" cy="126" rx="24" ry="14" transform="rotate(-15 72 126)" fill="#3F6A44"/>
      <ellipse cx="110" cy="124" rx="24" ry="14" transform="rotate(15 110 124)" fill="#4D7C52"/>
    </svg>
  `);
}
