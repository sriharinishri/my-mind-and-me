/**
 * Kawaii stickers: small, cute, hand-drawn-style pictures used across the app.
 * Each one is an SVG on a 64 × 64 grid with a thick outline, pastel fills, dot eyes and pink cheeks.
 * Drawn for this app (no outside images), so they stay sharp at every size and work offline.
 */

const O = '#3b2f5c';               // outline
const LW = 'stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';

/** Dot eyes, cheeks and a small smile, centred on (x, y). */
const face = (x: number, y: number, s = 1) => `
  <circle cx="${x - 6 * s}" cy="${y}" r="${1.9 * s}" fill="${O}"/><circle cx="${x + 6 * s}" cy="${y}" r="${1.9 * s}" fill="${O}"/>
  <circle cx="${x - 6.4 * s}" cy="${y - 0.7 * s}" r="${0.6 * s}" fill="#fff"/><circle cx="${x + 5.6 * s}" cy="${y - 0.7 * s}" r="${0.6 * s}" fill="#fff"/>
  <ellipse cx="${x - 10 * s}" cy="${y + 4 * s}" rx="${2.6 * s}" ry="${1.6 * s}" fill="#f7a8c8" opacity=".85"/>
  <ellipse cx="${x + 10 * s}" cy="${y + 4 * s}" rx="${2.6 * s}" ry="${1.6 * s}" fill="#f7a8c8" opacity=".85"/>
  <path d="M${x - 2.4 * s} ${y + 3 * s} q${2.4 * s} ${2.6 * s} ${4.8 * s} 0" fill="none" stroke="${O}" stroke-width="${1.8 * s}" stroke-linecap="round"/>`;

/** Sleepy closed eyes. */
const sleepy = (x: number, y: number) => `
  <path d="M${x - 8} ${y} q2 2 4 0 M${x + 4} ${y} q2 2 4 0" fill="none" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/>
  <ellipse cx="${x - 10}" cy="${y + 4}" rx="2.6" ry="1.6" fill="#f7a8c8" opacity=".85"/><ellipse cx="${x + 10}" cy="${y + 4}" rx="2.6" ry="1.6" fill="#f7a8c8" opacity=".85"/>
  <ellipse cx="${x}" cy="${y + 4}" rx="1.6" ry="1.2" fill="${O}"/>`;

const sparkle = (x: number, y: number, r = 4, c = '#ffd76a') =>
  `<path d="M${x} ${y - r} Q${x + r * .25} ${y - r * .25} ${x + r} ${y} Q${x + r * .25} ${y + r * .25} ${x} ${y + r} Q${x - r * .25} ${y + r * .25} ${x - r} ${y} Q${x - r * .25} ${y - r * .25} ${x} ${y - r}Z" fill="${c}" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>`;

export const STICKERS: Record<string, string> = {
  /* water */
  glass: `<path d="M16 14h32l-4 40a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4z" fill="#eaf6ff" stroke="${O}" ${LW}/>
    <path d="M18.6 28h26.8l-2.6 25.6a3 3 0 0 1-3 2.4H24.2a3 3 0 0 1-3-2.4z" fill="#8fd0f7"/>
    <path d="M18.6 28q6.7 4 13.4 0t13.4 0" fill="none" stroke="#5bb4ec" stroke-width="2"/>
    <path d="M22 18l2 30" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/>
    ${face(32, 40, .85)}<circle cx="40" cy="22" r="2" fill="#cfeeff" stroke="${O}" stroke-width="1.2"/><circle cx="36" cy="18" r="1.3" fill="#cfeeff" stroke="${O}" stroke-width="1"/>`,
  'glass-empty': `<path d="M16 14h32l-4 40a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4z" fill="#f6f8fc" stroke="#b9c3d6" stroke-width="2.4" stroke-dasharray="4 4" stroke-linejoin="round"/>
    <path d="M28 36h8M32 32v8" stroke="#b9c3d6" stroke-width="2.4" stroke-linecap="round"/>`,
  bottle: `<rect x="26" y="4" width="12" height="7" rx="2" fill="#b49cf0" stroke="${O}" ${LW}/>
    <path d="M24 11h16v5l4 6v32a5 5 0 0 1-5 5H25a5 5 0 0 1-5-5V22l4-6z" fill="#eaf6ff" stroke="${O}" ${LW}/>
    <path d="M22.4 30h19.2v24a3 3 0 0 1-3 3H25.4a3 3 0 0 1-3-3z" fill="#8fd0f7"/>
    <rect x="20" y="24" width="24" height="6" fill="#c7b5f5" stroke="${O}" stroke-width="2"/>${face(32, 42, .8)}
    <path d="M25 34v14" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>`,
  drop: `<path d="M32 6C24 20 14 30 14 40a18 18 0 0 0 36 0C50 30 40 20 32 6z" fill="#8fd0f7" stroke="${O}" ${LW}/>
    <path d="M22 38a10 10 0 0 0 4 9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>${face(32, 40)}`,

  /* sleep */
  moon: `<path d="M40 8a24 24 0 1 0 16 38A20 20 0 0 1 40 8z" fill="#ffe38a" stroke="${O}" ${LW}/>${sleepy(30, 36)}
    <text x="44" y="18" font-size="10" font-weight="800" fill="#7c5cd6" font-family="system-ui">z</text><text x="52" y="10" font-size="7" font-weight="800" fill="#7c5cd6" font-family="system-ui">z</text>`,
  pillow: `<path d="M8 22q24-10 48 0q4 12 0 24q-24 10-48 0q-4-12 0-24z" fill="#efe8fb" stroke="${O}" ${LW}/>${sleepy(32, 32)}`,
  sun: `<g stroke="${O}" stroke-width="2.6" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<line x1="32" y1="5" x2="32" y2="12" transform="rotate(${a} 32 32)"/>`).join('')}</g>
    <circle cx="32" cy="32" r="16" fill="#ffd76a" stroke="${O}" ${LW}/>${face(32, 32, .9)}`,

  /* food & body */
  salad: `<path d="M14 26c-2-8 6-12 10-8 2-7 12-7 14 0 4-5 13-1 11 8z" fill="#9fe0b8" stroke="${O}" ${LW}/>
    <circle cx="24" cy="22" r="4" fill="#ff8a9a" stroke="${O}" stroke-width="2"/><circle cx="40" cy="20" r="3.4" fill="#ffd76a" stroke="${O}" stroke-width="2"/>
    <path d="M8 28h48a24 22 0 0 1-48 0z" fill="#dcefff" stroke="${O}" ${LW}/>${face(32, 38, .85)}`,
  apple: `<path d="M32 18c-6-6-20-4-20 12 0 14 10 26 20 22 10 4 20-8 20-22 0-16-14-18-20-12z" fill="#ff9fb3" stroke="${O}" ${LW}/>
    <path d="M32 18c0-6 2-10 6-12" fill="none" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/><path d="M34 12c4-4 10-4 12 0-4 4-9 4-12 0z" fill="#9fe0b8" stroke="${O}" stroke-width="2"/>${face(32, 34)}`,
  dumbbell: `<rect x="18" y="28" width="28" height="8" rx="3" fill="#c7b5f5" stroke="${O}" ${LW}/>
    <rect x="6" y="18" width="12" height="28" rx="4" fill="#8fd0f7" stroke="${O}" ${LW}/><rect x="46" y="18" width="12" height="28" rx="4" fill="#8fd0f7" stroke="${O}" ${LW}/>${face(32, 25, .6)}`,
  scale: `<rect x="8" y="14" width="48" height="40" rx="12" fill="#efe8fb" stroke="${O}" ${LW}/>
    <path d="M20 28a12 12 0 0 1 24 0z" fill="#fff" stroke="${O}" stroke-width="2.2"/><path d="M32 28l5-6" stroke="#7c5cd6" stroke-width="2.4" stroke-linecap="round"/>${face(32, 40, .8)}`,
  tape: `<circle cx="28" cy="32" r="18" fill="#ffd76a" stroke="${O}" ${LW}/><circle cx="28" cy="32" r="6" fill="#fff" stroke="${O}" stroke-width="2.2"/>
    <path d="M46 32h12v8H40" fill="#ffefb0" stroke="${O}" ${LW}/><path d="M48 36h2M52 36h2" stroke="${O}" stroke-width="1.6"/>`,
  heart: `<path d="M32 54C14 42 6 32 6 22a12 12 0 0 1 26-6 12 12 0 0 1 26 6c0 10-8 20-26 32z" fill="#ff9fc2" stroke="${O}" ${LW}/>
    <path d="M14 20a6 6 0 0 1 6-5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>${face(32, 30)}`,
  flower: `${[0, 72, 144, 216, 288].map(a => `<ellipse cx="32" cy="16" rx="9" ry="11" fill="#c7b5f5" stroke="${O}" stroke-width="2.4" transform="rotate(${a} 32 30)"/>`).join('')}
    <circle cx="32" cy="30" r="11" fill="#ffd76a" stroke="${O}" ${LW}/>${face(32, 30, .65)}`,

  /* money */
  piggy: `<ellipse cx="32" cy="36" rx="22" ry="17" fill="#ffc2d6" stroke="${O}" ${LW}/>
    <path d="M18 22l-3-9 9 5" fill="#ffc2d6" stroke="${O}" ${LW}/><ellipse cx="52" cy="38" rx="5" ry="6" fill="#ffa8c4" stroke="${O}" stroke-width="2.2"/>
    <rect x="26" y="16" width="12" height="3" rx="1.5" fill="${O}"/><circle cx="32" cy="8" r="5" fill="#ffd76a" stroke="${O}" stroke-width="2"/>
    <path d="M18 50v5M44 50v5" stroke="${O}" stroke-width="3" stroke-linecap="round"/>${face(32, 34, .85)}`,
  coin: `<circle cx="32" cy="32" r="22" fill="#ffd76a" stroke="${O}" ${LW}/><circle cx="32" cy="32" r="16" fill="none" stroke="#e6b740" stroke-width="2"/>
    <text x="32" y="30" text-anchor="middle" font-size="12" font-weight="900" fill="${O}" font-family="system-ui">₹</text>${face(32, 36, .6)}`,
  wallet: `<rect x="8" y="18" width="48" height="34" rx="8" fill="#c7b5f5" stroke="${O}" ${LW}/><path d="M14 18l24-10 6 10" fill="#9fe0b8" stroke="${O}" ${LW}/>
    <rect x="40" y="30" width="16" height="10" rx="4" fill="#efe8fb" stroke="${O}" stroke-width="2.2"/><circle cx="46" cy="35" r="1.8" fill="${O}"/>${face(24, 34, .8)}`,

  /* plans & days */
  clipboard: `<rect x="12" y="10" width="40" height="48" rx="7" fill="#dcefff" stroke="${O}" ${LW}/><rect x="22" y="6" width="20" height="9" rx="3" fill="#c7b5f5" stroke="${O}" stroke-width="2.4"/>
    <path d="M20 26l3 3 5-6M20 38l3 3 5-6" fill="none" stroke="#7c5cd6" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M32 27h12M32 39h12" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>`,
  calendar: `<rect x="8" y="12" width="48" height="44" rx="8" fill="#fff" stroke="${O}" ${LW}/><path d="M8 20a8 8 0 0 1 8-8h32a8 8 0 0 1 8 8v6H8z" fill="#b49cf0" stroke="${O}" ${LW}/>
    <path d="M20 6v10M44 6v10" stroke="${O}" stroke-width="3" stroke-linecap="round"/>${face(32, 40, .8)}`,
  cake: `<path d="M12 34h40v18a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z" fill="#ffd9e6" stroke="${O}" ${LW}/>
    <path d="M12 38q5 5 10 0t10 0 10 0 10 0" fill="none" stroke="#ff9fc2" stroke-width="3"/><path d="M12 34h40l-4-8H16z" fill="#fff" stroke="${O}" ${LW}/>
    <rect x="30" y="12" width="4" height="14" rx="1" fill="#8fd0f7" stroke="${O}" stroke-width="2"/><path d="M32 4c3 3 3 6 0 7-3-1-3-4 0-7z" fill="#ffd76a" stroke="${O}" stroke-width="1.8"/>${face(32, 46, .75)}`,
  camera: `<rect x="6" y="18" width="52" height="36" rx="9" fill="#c7b5f5" stroke="${O}" ${LW}/><path d="M22 18l4-8h12l4 8" fill="#efe8fb" stroke="${O}" ${LW}/>
    <circle cx="32" cy="36" r="11" fill="#dcefff" stroke="${O}" ${LW}/><circle cx="32" cy="36" r="5" fill="#8fd0f7" stroke="${O}" stroke-width="2"/><circle cx="48" cy="26" r="2.4" fill="#ffd76a" stroke="${O}" stroke-width="1.6"/>`,
  book: `<path d="M8 14q12-4 24 2v40q-12-6-24-2z" fill="#dcefff" stroke="${O}" ${LW}/><path d="M56 14q-12-4-24 2v40q12-6 24-2z" fill="#efe8fb" stroke="${O}" ${LW}/>
    ${face(20, 30, .55)}<path d="M38 26h12M38 33h12M38 40h8" stroke="#b49cf0" stroke-width="2.2" stroke-linecap="round"/>`,
  pencil: `<path d="M12 52l4-14 28-28 10 10-28 28z" fill="#ffd76a" stroke="${O}" ${LW}/><path d="M44 10l10 10 4-4a4 4 0 0 0 0-6l-4-4a4 4 0 0 0-6 0z" fill="#ff9fc2" stroke="${O}" ${LW}/>
    <path d="M12 52l4-14 10 10z" fill="#ffe9c2" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>`,
  star: `<path d="M32 6l7.6 15.6 17.2 2.4-12.4 12 3 17L32 45l-15.4 8 3-17-12.4-12 17.2-2.4z" fill="#ffd76a" stroke="${O}" ${LW}/>${face(32, 32, .8)}`,
  cloud: `<path d="M18 48a11 11 0 0 1 0-22 15 15 0 0 1 28-4 12 12 0 0 1 2 26z" fill="#fff" stroke="${O}" ${LW}/>${face(32, 36, .8)}`,
  sparkles: `${sparkle(22, 26, 12)}${sparkle(46, 16, 7, '#c7b5f5')}${sparkle(44, 44, 8, '#8fd0f7')}`,
  bell: `<path d="M32 8a16 16 0 0 0-16 16v12l-6 8h44l-6-8V24A16 16 0 0 0 32 8z" fill="#ffd76a" stroke="${O}" ${LW}/><circle cx="32" cy="50" r="5" fill="#c7b5f5" stroke="${O}" stroke-width="2.4"/>${face(32, 30, .8)}`,
  target: `<circle cx="32" cy="32" r="24" fill="#efe8fb" stroke="${O}" ${LW}/><circle cx="32" cy="32" r="15" fill="#dcefff" stroke="${O}" stroke-width="2.4"/><circle cx="32" cy="32" r="6" fill="#b49cf0" stroke="${O}" stroke-width="2.4"/>
    <path d="M32 32l18-18M44 12l6 2 2 6" fill="none" stroke="${O}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`,
};

export type StickerName = keyof typeof STICKERS;

export function stickerSvg(name: string): string {
  return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${STICKERS[name] || STICKERS['star']}</svg>`;
}
