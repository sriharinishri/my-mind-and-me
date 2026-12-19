/**
 * The diary buddy: a girl with a black bob, hair clips and a wink. Drawn as SVG so it stays
 * sharp at every size. Each pose is her holding a different prop.
 */
export type Pose =
  | 'sun' | 'star' | 'bottle' | 'plate' | 'purse' | 'clapper' | 'moon' | 'trophy' | 'book' | 'heart' | 'tape' | 'dumbbell'
  | 'flag' | 'thought' | 'checklist' | 'flower' | 'quote' | 'camera' | 'bell' | 'scale' | 'chart' | 'gift' | 'pillow';

const O = '#4a2545';

const PROPS: Record<string, { b?: string; f?: string }> = {
  sun: { f: `<g><g stroke="#f2b134" stroke-width="2.5" stroke-linecap="round"><path d="M20 58v-7M20 102v7M-2 80h7M35 80h7M5 65l-5-5M35 95l5 5M5 95l-5 5M35 65l5-5"/></g><circle cx="20" cy="80" r="13" fill="#ffd25a" stroke="#e7a83a" stroke-width="2"/><circle cx="16" cy="78" r="1.4" fill="${O}"/><circle cx="24" cy="78" r="1.4" fill="${O}"/><path d="M16 83q4 3 8 0" stroke="${O}" stroke-width="1.5" fill="none"/></g>` },
  star: { f: `<path d="M106 104l5.5 11 12 1.6-8.8 8.3 2.2 12-10.9-5.8-10.9 5.8 2.2-12-8.8-8.3 12-1.6z" fill="#ffd25a" stroke="#d99b2b" stroke-width="2" stroke-linejoin="round"/>` },
  bottle: { f: `<g><rect x="101" y="96" width="24" height="46" rx="9" fill="#bfe3fb" stroke="#4f9ccf" stroke-width="2"/><rect x="105" y="87" width="16" height="10" rx="3" fill="#8b6bc7"/><path d="M113 112c-4 6-4 9 0 10 4-1 4-4 0-10z" fill="#fff"/></g>` },
  plate: { f: `<g><ellipse cx="110" cy="132" rx="26" ry="9" fill="#fff" stroke="#aebdca" stroke-width="2"/><circle cx="100" cy="124" r="7" fill="#4ea85f"/><circle cx="109" cy="121" r="6.5" fill="#76c56a"/><circle cx="104" cy="127" r="4" fill="#e5484d"/><path d="M112 128l14-6" stroke="#f08a4b" stroke-width="5" stroke-linecap="round"/></g>` },
  purse: { f: `<g><path d="M97 118q0-8 8-8h20q8 0 8 8v14q0 9-9 9h-18q-9 0-9-9z" fill="#a98be0" stroke="${O}" stroke-width="2"/><path d="M106 110q0-8 9-8t9 8" fill="none" stroke="#d9a72e" stroke-width="2.5"/><path d="M115 124c-3-3-7 0-4 3l4 4 4-4c3-3-1-6-4-3z" fill="#f3e9ff"/><circle cx="138" cy="98" r="5" fill="#f3c64e" stroke="#d99b2b" stroke-width="1.5"/><circle cx="14" cy="120" r="5" fill="#f3c64e" stroke="#d99b2b" stroke-width="1.5"/></g>` },
  clapper: { f: `<g><rect x="18" y="116" width="42" height="28" rx="3" fill="#2f2c3a"/><g transform="rotate(-14 18 114)"><rect x="18" y="104" width="42" height="10" rx="2" fill="#2f2c3a"/><path d="M24 104l5 10M34 104l5 10M44 104l5 10M54 104l4 8" stroke="#fff" stroke-width="3"/></g><path d="M22 126h34M22 134h34" stroke="#55526a" stroke-width="2"/></g>` },
  moon: {
    b: `<path d="M120 14a30 30 0 1 0 26 46a24 24 0 1 1-26-46z" fill="#ffd86a" stroke="#e0b23a" stroke-width="2"/>`,
    f: `<g><path d="M30 78C32 40 110 34 120 74C104 64 50 62 30 78z" fill="#b9a0e6" stroke="${O}" stroke-width="2.5"/><path d="M116 66q16-4 22 14" fill="none" stroke="#b9a0e6" stroke-width="9" stroke-linecap="round"/><circle cx="139" cy="84" r="6" fill="#fff" stroke="${O}" stroke-width="2"/><g fill="#fff"><circle cx="52" cy="62" r="2.5"/><circle cx="72" cy="52" r="2.5"/><circle cx="94" cy="56" r="2.5"/><circle cx="108" cy="66" r="2"/></g></g>`,
  },
  pillow: {
    b: `<g fill="#ffd86a"><path d="M126 18l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1z"/><path d="M16 34l1.5 3.5 3.5.5-2.5 2.5.5 3.5-3-1.5-3 1.5.5-3.5-2.5-2.5 3.5-.5z"/></g>`,
    f: `<g><rect x="84" y="116" width="50" height="26" rx="12" fill="#cfe6fb" stroke="${O}" stroke-width="2"/><path d="M96 124q13 6 26 0" stroke="#9cc4e8" stroke-width="2" fill="none"/><text x="126" y="64" font-size="14" font-weight="700" fill="#7a63b8" font-family="system-ui">z</text><text x="136" y="50" font-size="11" font-weight="700" fill="#7a63b8" font-family="system-ui">z</text></g>`,
  },
  trophy: { f: `<g><path d="M98 98h26v10a13 13 0 0 1-26 0z" fill="#f6c54a" stroke="#c98d17" stroke-width="2"/><path d="M98 102h-6a6 6 0 0 0 6 10M124 102h6a6 6 0 0 1-6 10" fill="none" stroke="#c98d17" stroke-width="2.5"/><rect x="108" y="120" width="6" height="8" fill="#e0a92a"/><rect x="101" y="127" width="20" height="7" rx="2" fill="#8b6bc7"/><path d="M111 101l1.8 3.6 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6z" fill="#fff"/></g>` },
  book: { f: `<g><path d="M56 128l60-8 10 22-60 10z" fill="#f4f0fb" stroke="${O}" stroke-width="2"/><path d="M52 124l62-9 10 21-62 10z" fill="#a98be0" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M88 128c-3-3-8 0-5 4l5 4 5-5c2-4-3-6-5-3z" fill="none" stroke="#efe6ff" stroke-width="1.6"/><path d="M118 92l-14 26" stroke="#a98be0" stroke-width="7" stroke-linecap="round"/><path d="M104 118l-3 6 5-3z" fill="${O}"/><circle cx="118" cy="92" r="3.5" fill="#f4a7b9"/></g>` },
  heart: { f: `<path d="M110 141c-14-9-20-17-17-24 3-6 11-6 17 0 6-6 14-6 17 0 3 7-3 15-17 24z" fill="#f27b9a" stroke="${O}" stroke-width="2"/>` },
  tape: { f: `<g><path d="M98 134c-14 6-30 2-46 8" fill="none" stroke="#ffe08a" stroke-width="7" stroke-linecap="round"/><path d="M62 140v-4M70 138v-4M78 137v-4M86 136v-4" stroke="#b58a1d" stroke-width="1.5"/><circle cx="110" cy="124" r="15" fill="#f7a8c4" stroke="${O}" stroke-width="2"/><circle cx="110" cy="124" r="5" fill="#fff" stroke="${O}" stroke-width="1.5"/></g>` },
  dumbbell: { f: `<g><rect x="90" y="122" width="40" height="6" rx="3" fill="#6b7d8c"/><rect x="86" y="110" width="10" height="30" rx="4" fill="#8b6bc7" stroke="${O}" stroke-width="1.5"/><rect x="124" y="110" width="10" height="30" rx="4" fill="#8b6bc7" stroke="${O}" stroke-width="1.5"/></g>` },
  flag: { f: `<g><path d="M118 70v74" stroke="#8a6d4b" stroke-width="4" stroke-linecap="round"/><path d="M118 72q14-6 26 0t0 18q-12-6-26 0z" fill="#f27b9a" stroke="${O}" stroke-width="2"/><path d="M8 150l22-34 14 16 10-12 18 30z" fill="#bfe3c9" stroke="#5fa77c" stroke-width="2"/></g>` },
  thought: { b: `<g><circle cx="128" cy="34" r="16" fill="#fff" stroke="${O}" stroke-width="2"/><circle cx="112" cy="56" r="5" fill="#fff" stroke="${O}" stroke-width="2"/><path d="M128 42c-6-5-10-1-7 3l7 5 7-5c3-4-1-8-7-3z" fill="#f27b9a"/></g>` },
  checklist: { f: `<g><rect x="96" y="92" width="38" height="50" rx="6" fill="#fff" stroke="#5fb48d" stroke-width="2.5"/><path d="M102 104l3 3 5-6M102 116l3 3 5-6M102 128l3 3 5-6" stroke="#2a9b62" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M114 104h14M114 116h14M114 128h10" stroke="#9db3c2" stroke-width="2.2" stroke-linecap="round"/></g>` },
  flower: { f: `<g><path d="M112 140v-26" stroke="#5fb48d" stroke-width="3.5"/><path d="M112 130q8-8 14-4" stroke="#5fb48d" stroke-width="3" fill="none"/><g fill="#f7a8c4" stroke="${O}" stroke-width="1.5"><circle cx="112" cy="98" r="7"/><circle cx="122" cy="106" r="7"/><circle cx="118" cy="117" r="7"/><circle cx="106" cy="117" r="7"/><circle cx="102" cy="106" r="7"/></g><circle cx="112" cy="108" r="5" fill="#ffd25a"/></g>` },
  quote: { f: `<g><rect x="94" y="96" width="44" height="38" rx="8" fill="#fff" stroke="${O}" stroke-width="2"/><text x="104" y="126" font-size="30" font-weight="800" fill="#a98be0" font-family="Georgia,serif">“</text></g>` },
  camera: { f: `<g><rect x="92" y="108" width="46" height="32" rx="7" fill="#5b3fb0" stroke="${O}" stroke-width="2"/><rect x="102" y="102" width="16" height="8" rx="2" fill="#5b3fb0"/><circle cx="115" cy="124" r="10" fill="#bfe3fb" stroke="#fff" stroke-width="3"/><circle cx="131" cy="114" r="2.5" fill="#ffd25a"/></g>` },
  bell: { f: `<g><path d="M114 96c-12 0-16 10-16 20v10l-5 7h42l-5-7v-10c0-10-4-20-16-20z" fill="#ffd25a" stroke="#c98d17" stroke-width="2"/><circle cx="114" cy="138" r="5" fill="#e0a92a"/><path d="M138 100q6 6 4 14M90 100q-6 6-4 14" stroke="#f2b134" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>` },
  scale: { f: `<g><rect x="88" y="120" width="52" height="24" rx="8" fill="#e9eef3" stroke="${O}" stroke-width="2"/><rect x="104" y="125" width="20" height="10" rx="3" fill="#bfe3c9"/><text x="108" y="133.5" font-size="8" font-weight="700" fill="#2a6b48" font-family="system-ui">kg</text></g>` },
  chart: { f: `<g><rect x="92" y="96" width="46" height="46" rx="6" fill="#fff" stroke="${O}" stroke-width="2"/><rect x="99" y="122" width="7" height="14" rx="2" fill="#7fb8f0"/><rect x="111" y="112" width="7" height="24" rx="2" fill="#f27b9a"/><rect x="123" y="104" width="7" height="32" rx="2" fill="#5fb48d"/></g>` },
  gift: { f: `<g><rect x="94" y="112" width="40" height="30" rx="4" fill="#f27b9a" stroke="${O}" stroke-width="2"/><rect x="92" y="104" width="44" height="10" rx="3" fill="#f7a8c4" stroke="${O}" stroke-width="2"/><path d="M114 104v38" stroke="#ffd25a" stroke-width="5"/><path d="M114 104c-6-10-16-8-12-2s12 2 12 2c6-10 16-8 12-2s-12 2-12 2" fill="#ffd25a" stroke="#c98d17" stroke-width="1.5"/></g>` },
};

export function sproutSvg(pose: Pose | string): string {
  const P = PROPS[pose] || {}, sleepy = pose === 'moon' || pose === 'pillow';
  const L = '#2a1f2a', H = '#141018', SK = '#ffe8de';
  // one big sparkly eye and a wink; both eyes closed when sleepy
  const eyes = sleepy
    ? `<path d="M52 95q8 6 16 0M83 95q8 6 16 0" stroke="${H}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`
    : `<g><ellipse cx="60" cy="94" rx="7.5" ry="9" fill="${H}"/><circle cx="57.3" cy="90.2" r="2.9" fill="#fff"/><circle cx="62.4" cy="98" r="1.3" fill="#fff"/>
      <path d="M50.5 87q9.5-7 19 0" stroke="${H}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M50.5 87l-3-2" stroke="${H}" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M82 96q8.5-7.5 17 0" stroke="${H}" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M99 96l4-1.5M98.2 93l3.2-2.6" stroke="${H}" stroke-width="1.6" stroke-linecap="round"/></g>`;
  const mouth = sleepy
    ? `<path d="M71 110q4 2.5 8 0" stroke="#8a4552" stroke-width="2" fill="none" stroke-linecap="round"/>`
    : `<path d="M68 108.5q7 6 14 0" stroke="#8a4552" stroke-width="2.1" fill="none" stroke-linecap="round"/>`;
  return `<svg viewBox="-4 0 156 160" role="img" aria-label="Your diary buddy, a smiling girl with a black bob and hair clips">
  <ellipse cx="75" cy="152" rx="44" ry="6" fill="#e7d6de" opacity=".8"/>${P.b || ''}
  <path d="M28 94C22 54 44 34 75 34s54 20 47 60c-2 12 0 22 6 30-12 3-22-2-27-10H49c-5 8-15 13-27 10 6-8 8-18 6-30z" fill="${H}"/>
  <ellipse cx="64" cy="149" rx="8" ry="4.5" fill="${H}"/><ellipse cx="86" cy="149" rx="8" ry="4.5" fill="${H}"/>
  <path d="M57 124q18-6 36 0l9 22q-27 6-54 0z" fill="#f6cdd6" stroke="${L}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M66 122.5l9 7.5 9-7.5" fill="#fff" stroke="${L}" stroke-width="1.8" stroke-linejoin="round"/>
  <ellipse cx="75" cy="91" rx="35" ry="32" fill="${SK}"/>
  <path d="M39 90C35 58 52 42 76 42c25 0 41 16 37 46l-5-15c-2 6-6 11-11 13 1-5 1-9-1-13-5 8-13 13-22 15 2-4 3-8 2-12-6 6-13 10-20 12 1-4 1-7 0-10-4 6-8 10-12 12z" fill="${H}"/>
  <path d="M50 52q14-9 32-7" stroke="#4a4150" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  <g transform="rotate(-28 56 50)"><rect x="46" y="45.5" width="20" height="9" rx="4.5" fill="#f4e6b8" stroke="${L}" stroke-width="1.6"/><circle cx="50.5" cy="50" r="2" fill="#f08a6a"/></g>
  <g transform="rotate(24 112 80)"><rect x="105" y="77" width="15" height="6.5" rx="3.2" fill="#f6a38a" stroke="${L}" stroke-width="1.3"/></g>
  ${eyes}<circle cx="75" cy="102" r="1.3" fill="#f0b3a3"/>
  <ellipse cx="50" cy="105" rx="7" ry="4" fill="#f7a7b4" opacity=".75"/><ellipse cx="100" cy="105" rx="7" ry="4" fill="#f7a7b4" opacity=".75"/>
  <path d="M96 103l-1.4 4M99.5 103l-1.4 4M103 103l-1.4 4" stroke="#e58a9a" stroke-width="1" stroke-linecap="round"/>${mouth}
  ${P.f || ''}<ellipse cx="52" cy="127" rx="6.5" ry="5.5" fill="${SK}" stroke="${L}" stroke-width="2"/><ellipse cx="98" cy="127" rx="6.5" ry="5.5" fill="${SK}" stroke="${L}" stroke-width="2"/></svg>`;
}

/** Sprout's question for each menu. */
export const SPROUT_FOR: Record<string, [Pose, string]> = {
  diary: ['book', 'How was your day?'], todo: ['checklist', 'What is the plan today?'], cycle: ['heart', 'How does your body feel?'],
  events: ['clapper', 'What is coming up?'], board: ['star', 'What are you manifesting?'], manifest: ['star', 'What are you manifesting?'],
  fitness: ['dumbbell', 'Did you work out today?'], money: ['purse', 'Need it or want it?'], savings: ['purse', 'How much did you save?'],
  wishlist: ['gift', 'Need it or want it?'], gratitude: ['flower', 'What was your biggest win?'], selfcare: ['heart', 'Did you take some me-time?'],
  books: ['book', 'What are you reading?'], notes: ['quote', 'What is on your mind?'], documents: ['book', 'Is everything kept safe?'],
  settings: ['book', 'All set?'], more: ['star', 'Where to next?'], analytics: ['chart', 'Shall we see your progress?'], menu: ['book', 'What shall we add?'],
};
export function homePose(): [Pose, string] {
  const h = new Date().getHours();
  return h >= 21 || h < 5 ? ['moon', 'What did today teach you?'] : h < 12 ? ['sun', 'Good morning! What is your aim today?'] : h < 17 ? ['plate', 'Did you eat clean today?'] : ['bottle', 'Did you drink enough water?'];
}
