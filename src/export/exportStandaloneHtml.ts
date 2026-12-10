import { formatPersonalTokens } from '../config/defaultConfig';
import {
  BirthdayConfig,
  DecorativeIconName,
  MemoryItem,
  StoredAudioRecord,
  StoredImageRecord,
} from '../types/birthday';
import { extractYouTubeVideoId } from '../utils/youtubePlayer';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonForScript(obj: unknown): string {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function getIconSvg(name: DecorativeIconName, size = 18): string {
  const base = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`;
  switch (name) {
    case 'flower':
      return `<svg ${base}><circle cx="12" cy="12" r="3"/><path d="M12 16.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 1 1 4.5 4.5 4.5 4.5 0 1 1-4.5 4.5"/></svg>`;
    case 'sparkle':
      return `<svg ${base}><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/></svg>`;
    case 'star':
      return `<svg ${base}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
    case 'butterfly':
      return `<svg ${base}><path d="M12 12c-2.5-4.5-7-6-8.5-3.5C2 11 4.5 14 8 14c-2.5 1-3.5 3.5-1.5 5 2 1.5 5-1 5.5-5"/><path d="M12 12c2.5-4.5 7-6 8.5-3.5C22 11 19.5 14 16 14c2.5 1 3.5 3.5 1.5 5-2 1.5-5-1-5.5-5"/><path d="M12 7v11"/></svg>`;
    case 'ribbon':
      return `<svg ${base}><path d="M12 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/><path d="M9 11L4 19l4-1 2 3 2-9"/><path d="M15 11l5 8-4-1-2 3-2-9"/></svg>`;
    case 'compass':
      return `<svg ${base}><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`;
    case 'heart':
    default:
      return `<svg ${base}><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`;
  }
}

function getFontFamilyCss(fontName: string): string {
  switch (fontName) {
    case 'Cormorant Garamond':
      return '"Cormorant Garamond", Georgia, serif';
    case 'Lora':
      return '"Lora", Georgia, serif';
    case 'Plus Jakarta Sans':
      return '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
    case 'DM Sans':
      return '"DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
    case 'Playfair Display':
    default:
      return '"Playfair Display", Georgia, serif';
  }
}

const RADIUS_VALUES: Record<string, string> = {
  soft: '12px',
  classic: '20px',
  rounded: '28px',
};

/**
 * Builds a complete, standalone, zero-dependency HTML5 file containing
 * only Mode A (the Birthday Experience) with embedded photographs and customized text.
 * Editing dashboard code and passcodes are completely omitted.
 */
export function buildStandaloneBirthdayHtml(
  config: BirthdayConfig,
  imagesMap: Record<string, StoredImageRecord>,
  audioRecord?: StoredAudioRecord | null
): string {
  const herName = config.personal.herName.trim() || 'My Love';
  const myName = config.personal.myName.trim() || 'Yours Always';
  const tok = (t: string) => formatPersonalTokens(t, herName, myName);
  const youtubeVideoId =
    config.bgm?.enabled && config.bgm.sourceType === 'youtube'
      ? config.bgm.youtubeId || extractYouTubeVideoId(config.bgm.youtubeUrl ?? '')
      : null;
  const isBuiltinBgm = Boolean(
    config.bgm?.enabled && config.bgm.sourceType === 'builtin'
  );
  const bgmSrc =
    config.bgm?.enabled && config.bgm.sourceType === 'idb'
      ? audioRecord?.dataUrl ?? ''
      : config.bgm?.enabled && config.bgm.sourceType === 'url'
      ? config.bgm.audioUrl ?? ''
      : '';
  const hasAnyBgm = Boolean(youtubeVideoId) || isBuiltinBgm || Boolean(bgmSrc);

  const resolvedMemories = config.memories.map((m: MemoryItem) => {
    const resolvedSrc =
      m.imageType === 'idb' && m.imageId
        ? imagesMap[m.imageId]?.dataUrl ?? ''
        : m.imageUrl ?? '';
    return {
      id: m.id,
      src: resolvedSrc,
      caption: tok(m.caption || 'A special moment'),
      date: m.date || '',
      sticker: m.sticker,
    };
  });

  const enabledSections = config.sections.filter((s) => s.enabled);
  const hasInvitation = enabledSections.some((s) => s.id === 'invitation');
  const navSections = enabledSections.filter((s) => s.id !== 'invitation');
  const d = config.design;

  const headingOf = (id: string, fallback: string) => {
    const found = config.sections.find((s) => s.id === id);
    return escapeHtml(tok(found?.customHeading?.trim() ? found.customHeading : fallback));
  };

  const clientPayload = {
    memories: resolvedMemories,
    gifts: config.gift.messages.map((g) => ({
      title: tok(g.title),
      message: tok(g.message),
      iconSvg: getIconSvg(g.icon, 18),
    })),
    hiddenNotes: config.hiddenMessages.map((n) => ({
      id: n.id,
      category: n.category,
      title: tok(n.title),
      content: tok(n.content),
      from: myName,
    })),
    nicknames: (config.nicknames ?? []).map((n) => ({
      id: n.id,
      text: tok(n.text),
    })),
    palette: [d.pinkBaby, d.pinkRose, d.pinkDusty, d.pinkDark, '#FDE68A', '#FFFFFF'],
    reducedMotion: d.animationIntensity === 'reduced',
    hasInvitation,
    bgm: {
      youtubeId: youtubeVideoId ?? '',
      isBuiltin: isBuiltinBgm,
      hasAudio: Boolean(bgmSrc),
      playOnOpen: Boolean(config.bgm?.playOnOpen),
      loop: config.bgm?.loop !== false,
      volume: Math.min(1, Math.max(0.05, config.bgm?.volume ?? 0.6)),
    },
  };

  const envelopeSvg = `
    <svg viewBox="0 0 260 200" fill="none" xmlns="http://www.w3.org/2000/svg" class="env-svg" aria-hidden="true">
      <ellipse cx="130" cy="182" rx="92" ry="10" fill="var(--pink-dusty)" opacity="0.22"/>
      <g class="env-letter">
        <rect x="42" y="46" width="176" height="112" rx="10" fill="#FFFFFF" stroke="var(--pink-rose)" stroke-width="1.5"/>
        <line x1="68" y1="74" x2="192" y2="74" stroke="var(--pink-baby)" stroke-width="2" stroke-linecap="round"/>
        <line x1="82" y1="90" x2="178" y2="90" stroke="var(--pink-blush)" stroke-width="2" stroke-linecap="round"/>
        <path d="M130 103c-2.8-3.8-8.5-3.2-10.2 1-1.5 3.6 1.8 7.5 10.2 12.2 8.4-4.7 11.7-8.6 10.2-12.2-1.7-4.2-7.4-4.8-10.2-1z" fill="var(--pink-rose)"/>
      </g>
      <rect x="26" y="62" width="208" height="112" rx="14" fill="var(--pink-blush)" stroke="var(--pink-dusty)" stroke-width="1.5"/>
      <path d="M26 160V74L130 132L234 74V160C234 167.7 227.7 174 220 174H40C32.3 174 26 167.7 26 160Z" fill="#FFF8FA" stroke="var(--pink-dusty)" stroke-width="1.5"/>
      <path class="env-flap" d="M28 68C28 64.6 30.7 62 34 62H226C229.3 62 232 64.6 232 68L130 130L28 68Z" fill="var(--pink-baby)" stroke="var(--pink-dusty)" stroke-width="1.5"/>
      <g class="env-seal">
        <circle cx="130" cy="124" r="18" fill="var(--pink-dark)"/>
        <path d="M130 119.5c-2.1-2.9-6.6-2.4-7.9.8-1.1 2.7 1.4 5.8 7.9 9.4 6.5-3.6 9-6.7 7.9-9.4-1.3-3.2-5.8-3.7-7.9-.8z" fill="#FFF1F5"/>
      </g>
    </svg>`;

  const cakeSvg = (interactive: boolean) => `
    <svg viewBox="0 0 280 280" fill="none" xmlns="http://www.w3.org/2000/svg" class="${
      interactive ? 'cake-svg-lg' : 'cake-svg-sm'
    }" aria-hidden="true">
      <circle cx="140" cy="145" r="112" fill="var(--pink-blush)" opacity="0.55"/>
      <ellipse cx="140" cy="242" rx="52" ry="9" fill="var(--pink-baby)" stroke="var(--pink-dusty)" stroke-width="1.5"/>
      <path d="M126 218H154L149 239H131L126 218Z" fill="#FFFFFF" stroke="var(--pink-dusty)" stroke-width="1.5"/>
      <ellipse cx="140" cy="216" rx="94" ry="13" fill="#FFFFFF" stroke="var(--pink-dusty)" stroke-width="1.6"/>
      <rect x="62" y="154" width="156" height="60" rx="14" fill="var(--pink-baby)" stroke="var(--pink-dusty)" stroke-width="1.6"/>
      <path d="M62 168C62 160 68 154 76 154H204C212 154 218 160 218 168V172C211 178 202 178 196 171C190 179 180 179 174 171C167 179 157 179 151 171C144 179 135 179 129 171C122 179 112 179 106 171C99 179 89 179 83 171C77 178 68 178 62 172V168Z" fill="#FFFFFF" stroke="var(--pink-dusty)" stroke-width="1.2"/>
      <rect x="86" y="102" width="108" height="52" rx="12" fill="var(--pink-blush)" stroke="var(--pink-dusty)" stroke-width="1.6"/>
      <path d="M86 113C86 107 91 102 98 102H182C189 102 194 107 194 113V119C188 125 179 125 174 118C168 125 158 125 152 118C146 125 135 125 129 118C123 125 113 125 107 118C101 125 92 125 86 119V113Z" fill="#FFFFFF" stroke="var(--pink-dusty)" stroke-width="1.2"/>
      <path d="M140 133c-2.2-3-7-2.5-8.4.8-1.2 2.9 1.5 6.1 8.4 9.9 6.9-3.8 9.6-7 8.4-9.9-1.4-3.3-6.2-3.8-8.4-.8z" fill="var(--pink-dark)"/>
      ${[108, 140, 172]
        .map(
          (cx, i) => `
        <g>
          <rect x="${cx - 5}" y="66" width="10" height="36" rx="4" fill="#FFFFFF" stroke="var(--pink-dusty)" stroke-width="1.4"/>
          <line x1="${cx - 4}" y1="76" x2="${cx + 4}" y2="73" stroke="var(--pink-rose)" stroke-width="2.5"/>
          <line x1="${cx - 4}" y1="86" x2="${cx + 4}" y2="83" stroke="var(--pink-rose)" stroke-width="2.5"/>
          <line x1="${cx}" y1="66" x2="${cx}" y2="60" stroke="#694657" stroke-width="1.6" stroke-linecap="round"/>
          <g class="${interactive ? 'candle-flame' : 'candle-flame-static'}" style="animation-delay:${i * 0.22}s">
            <circle cx="${cx}" cy="50" r="13" fill="#FDE68A" opacity="0.35"/>
            <path d="M${cx} 36C${cx + 6} 44 ${cx + 6.5} 53 ${cx} 58C${cx - 6.5} 53 ${cx - 6} 44 ${cx} 36Z" fill="#F59E0B"/>
            <path d="M${cx} 42C${cx + 3.2} 47 ${cx + 3.4} 52.5 ${cx} 56C${cx - 3.4} 52.5 ${cx - 3.2} 47 ${cx} 42Z" fill="#FEF3C7"/>
          </g>
        </g>`
        )
        .join('')}
    </svg>`;

  const giftSvg = `
    <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" class="gift-svg" aria-hidden="true">
      <ellipse cx="120" cy="208" rx="68" ry="10" fill="var(--pink-dusty)" opacity="0.22"/>
      <rect x="58" y="108" width="124" height="92" rx="12" fill="var(--pink-blush)" stroke="var(--pink-dusty)" stroke-width="1.6"/>
      <rect x="110" y="108" width="20" height="92" fill="var(--pink-rose)"/>
      <g class="gift-lid">
        <rect x="48" y="86" width="144" height="26" rx="8" fill="#FFFFFF" stroke="var(--pink-dusty)" stroke-width="1.6"/>
        <rect x="110" y="86" width="20" height="26" fill="var(--pink-dark)"/>
        <path d="M120 86C106 62 78 64 82 80C85 90 106 88 120 86Z" fill="var(--pink-rose)" stroke="var(--pink-dark)" stroke-width="1.4"/>
        <path d="M120 86C134 62 162 64 158 80C155 90 134 88 120 86Z" fill="var(--pink-rose)" stroke="var(--pink-dark)" stroke-width="1.4"/>
        <circle cx="120" cy="84" r="7" fill="var(--pink-dark)"/>
      </g>
    </svg>`;

  const dividerSvg = `
    <svg viewBox="0 0 220 32" fill="none" xmlns="http://www.w3.org/2000/svg" class="divider-svg" aria-hidden="true">
      <line x1="12" y1="16" x2="88" y2="16" stroke="var(--pink-rose)" stroke-width="1" opacity="0.65"/>
      <line x1="132" y1="16" x2="208" y2="16" stroke="var(--pink-rose)" stroke-width="1" opacity="0.65"/>
      <path d="M110 10.5c-2.3-3-7-2.5-8.4.8-1.2 2.9 1.5 6.1 8.4 9.9 6.9-3.8 9.6-7 8.4-9.9-1.4-3.3-6.1-3.8-8.4-.8z" fill="var(--pink-rose)"/>
      <circle cx="96" cy="16" r="2.2" fill="var(--pink-dusty)"/>
      <circle cx="124" cy="16" r="2.2" fill="var(--pink-dusty)"/>
    </svg>`;

  const balloonSvg = (fill: string, stroke: string, sheen: string, cls: string) => `
    <svg viewBox="0 0 140 185" fill="none" xmlns="http://www.w3.org/2000/svg" class="${cls}" aria-hidden="true">
      <ellipse cx="70" cy="128" rx="34" ry="6" fill="${stroke}" opacity="0.14"/>
      <path d="M70 116C64 130 78 142 68 156C61 166 72 175 68 182" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M70 10C41 10 20 33 20 62C20 88 43 108 66 113L62 120H78L74 113C97 108 120 88 120 62C120 33 99 10 70 10Z" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>
      <path d="M42 32C35 40 32 50 34 61" stroke="${sheen}" stroke-width="4.5" stroke-linecap="round" opacity="0.85"/>
      <circle cx="48" cy="25" r="2.6" fill="${sheen}" opacity="0.85"/>
      <path d="M70 57c-2.8-3.8-8.6-3.2-10.3 1-1.5 3.6 1.8 7.6 10.3 12.3 8.5-4.7 11.8-8.7 10.3-12.3-1.7-4.2-7.5-4.8-10.3-1z" fill="#FFFFFF" opacity="0.72"/>
    </svg>`;

  const renderSectionHtml = (secId: string, idx: number): string => {
    switch (secId) {
      case 'reveal': {
        const nextSec = enabledSections.slice(idx + 1).find((s) => s.id !== 'invitation');
        return `
        <section id="sec-reveal" class="sec sec-reveal">
          <div class="container center">
            <div class="reveal-art">${cakeSvg(false)}</div>
            ${
              config.personal.birthdayDate
                ? `<p class="kicker">${escapeHtml(config.personal.birthdayDate)}</p>`
                : ''
            }
            <h1 class="hero-title">${escapeHtml(tok(config.personal.birthdayHeadline))}</h1>
            <p class="hero-sub">${escapeHtml(tok(config.personal.birthdaySubtitle))}</p>
            <button type="button" class="btn-primary" id="reveal-cta-btn" data-scroll-target="${
              nextSec ? `sec-${nextSec.id}` : ''
            }">${escapeHtml(tok(config.personal.birthdayButtonText))}</button>
          </div>
        </section>`;
      }

      case 'throughMyEyes': {
        const paras = tok(config.throughMyEyes.paragraphs)
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean)
          .map((p) => `<p class="prose-para">${escapeHtml(p).replace(/\n/g, '<br/>')}</p>`)
          .join('');
        return `
        <section id="sec-throughMyEyes" class="sec">
          <div class="container narrow">
            <div class="card letter-card">
              <div class="center mb-6">${dividerSvg}<h2 class="sec-title">${headingOf(
          'throughMyEyes',
          config.throughMyEyes.heading
        )}</h2></div>
              <div class="prose-stack">${paras}</div>
              ${
                config.throughMyEyes.highlightQuote.trim()
                  ? `<div class="quote-footer"><p class="quote-text">“${escapeHtml(
                      tok(config.throughMyEyes.highlightQuote)
                    )}”</p></div>`
                  : ''
              }
            </div>
          </div>
        </section>`;
      }

      case 'balloons': {
        const nicknamesList = config.nicknames ?? [];
        const balloonPalette = [
          { fill: '#F8C8DC', stroke: '#D989A9', sheen: '#FFF5F9' },
          { fill: '#FBCFE8', stroke: '#DB7DA4', sheen: '#FFFFFF' },
          { fill: '#EFA7C1', stroke: '#C96D92', sheen: '#FFF0F5' },
          { fill: '#FCE4EC', stroke: '#E091B2', sheen: '#FFFFFF' },
          { fill: '#F4B6CE', stroke: '#B85F83', sheen: '#FFF5F8' },
        ];
        const scatterPresets = [
          { tx: -10, ty: -24, rot: -10, scale: 1.06, wSm: 144, wLg: 205, cardRot: -3 },
          { tx: 11, ty: 26, rot: 9, scale: 0.94, wSm: 138, wLg: 238, cardRot: 2.5 },
          { tx: -6, ty: -20, rot: -5, scale: 1.0, wSm: 146, wLg: 184, cardRot: -2 },
          { tx: 10, ty: 22, rot: 11, scale: 0.97, wSm: 140, wLg: 228, cardRot: 3.2 },
          { tx: -11, ty: -12, rot: -11, scale: 1.05, wSm: 148, wLg: 196, cardRot: -2.4 },
          { tx: 8, ty: 24, rot: 6, scale: 0.93, wSm: 136, wLg: 218, cardRot: 1.8 },
          { tx: -4, ty: -26, rot: 8, scale: 1.03, wSm: 144, wLg: 244, cardRot: -3.2 },
        ];
        const balloonsGridHtml =
          nicknamesList.length > 0
            ? nicknamesList
                .map((nick, bIdx) => {
                  const pal = balloonPalette[bIdx % balloonPalette.length];
                  const sc = scatterPresets[(bIdx * 3 + (bIdx % 2)) % scatterPresets.length];
                  return `
              <div class="balloon-slot" data-balloon-slot="${escapeHtml(nick.id)}" style="--slot-w:${sc.wSm}px;--slot-w-lg:${sc.wLg}px">
                <div class="balloon-scatter" style="transform:translate(${sc.tx}px,${sc.ty}px)">
                  <div class="balloon-pop-fx" aria-hidden="true"></div>
                  <div class="balloon-tilt" style="transform:rotate(${sc.rot}deg) scale(${sc.scale})">
                    <button type="button" class="balloon-btn balloon-float-${bIdx % 4}" data-balloon-id="${escapeHtml(
                    nick.id
                  )}" aria-label="Burst balloon ${bIdx + 1} to reveal nickname">
                      ${balloonSvg(pal.fill, pal.stroke, pal.sheen, 'balloon-svg-sm')}
                    </button>
                  </div>
                  <div class="nick-card hidden" data-nick-card="${escapeHtml(nick.id)}" style="rotate:${sc.cardRot}deg">
                    <span class="nick-badge" aria-hidden="true">${getIconSvg('heart', 15)}</span>
                    <p class="nick-card-text">${escapeHtml(tok(nick.text))}</p>
                  </div>
                </div>
              </div>`;
                })
                .join('')
            : `<div class="card" style="padding:24px;max-width:420px;margin:0 auto"><p class="sec-sub">No nicknames added yet.</p></div>`;

        return `
        <section id="sec-balloons" class="sec sec-tinted">
          <div class="container">
            <div class="center mb-10">
              ${dividerSvg}
              <h2 class="sec-title">${headingOf(
                'balloons',
                config.balloonsHeading || "Burst the balloons to reveal all the nicknames I've given you!"
              )}</h2>
              ${
                nicknamesList.length > 0
                  ? `<p id="balloons-counter" class="sec-sub tabular-nums">0 of ${nicknamesList.length} balloons popped · Tap each balloon</p>`
                  : ''
              }
            </div>
            <div class="balloon-grid">${balloonsGridHtml}</div>
            <div id="balloons-more-wrap" class="center hidden" style="margin-top:40px">
              <button type="button" class="btn-primary" id="balloons-more-btn"><span>There's more...</span><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></button>
            </div>
          </div>
        </section>`;
      }

      case 'memories': {
        const rotations = [-2, 1.5, -1.2, 2, -1.5, 1];
        const cardsHtml =
          resolvedMemories.length > 0
            ? resolvedMemories
                .map(
                  (mem, mIdx) => `
              <button type="button" class="polaroid" data-memory-idx="${mIdx}" style="--tilt:${
                    rotations[mIdx % rotations.length]
                  }deg">
                <span class="washi-tape" aria-hidden="true"></span>
                <div class="polaroid-img-wrap">
                  ${
                    mem.src
                      ? `<img src="${escapeHtml(mem.src)}" alt="${escapeHtml(
                          mem.caption
                        )}" loading="lazy" />`
                      : `<div class="polaroid-fallback">Photograph unavailable</div>`
                  }
                  ${
                    mem.sticker !== 'none'
                      ? `<span class="polaroid-sticker" aria-hidden="true">${getIconSvg(
                          mem.sticker,
                          15
                        )}</span>`
                      : ''
                  }
                </div>
                <div class="polaroid-meta">
                  <p class="polaroid-caption">${escapeHtml(mem.caption)}</p>
                  ${mem.date ? `<p class="polaroid-date">${escapeHtml(mem.date)}</p>` : ''}
                </div>
              </button>`
                )
                .join('')
            : [
                'Our first snapshot goes here ♡',
                'A cozy memory waiting to be framed',
                'Moments we will keep forever',
              ]
                .map(
                  (txt, pIdx) => `
              <div class="polaroid static" style="--tilt:${rotations[pIdx]}deg">
                <span class="washi-tape" aria-hidden="true"></span>
                <div class="polaroid-img-wrap polaroid-empty"><span>Scrapbook Frame</span></div>
                <div class="polaroid-meta"><p class="polaroid-caption">${escapeHtml(txt)}</p></div>
              </div>`
                )
                .join('');

        return `
        <section id="sec-memories" class="sec sec-tinted">
          <div class="container">
            <div class="center mb-10">${dividerSvg}<h2 class="sec-title">${headingOf(
          'memories',
          'Our Little Memories'
        )}</h2><p class="sec-sub">Tap any polaroid to view it up close.</p></div>
            <div class="grid-3">${cardsHtml}</div>
          </div>
        </section>`;
      }

      case 'reasons': {
        const cards = config.reasons
          .map(
            (r, rIdx) => `
          <button type="button" class="flip-card" aria-expanded="false">
            <div class="flip-inner">
              <div class="flip-front">
                <div class="flip-top">
                  <span class="num-idx">0${rIdx + 1}</span>
                  <span class="icon-rose">${getIconSvg(r.icon, 20)}</span>
                </div>
                <h3 class="card-title">${escapeHtml(tok(r.title))}</h3>
                <span class="hint-text">Tap to reveal ›</span>
              </div>
              <div class="flip-back">
                <div class="flip-top">
                  <span class="back-title">${escapeHtml(tok(r.title))}</span>
                  <span class="icon-rose">${getIconSvg(r.icon, 16)}</span>
                </div>
                <p class="back-body">${escapeHtml(tok(r.description || r.title))}</p>
                <span class="hint-text">Tap to flip back</span>
              </div>
            </div>
          </button>`
          )
          .join('');
        return `
        <section id="sec-reasons" class="sec">
          <div class="container">
            <div class="center mb-10">${dividerSvg}<h2 class="sec-title">${headingOf(
          'reasons',
          'A Few Things I Absolutely Adore About You ♡'
        )}</h2><p class="sec-sub">Tap any card to reveal a little note inside.</p></div>
            <div class="grid-3">${cards}</div>
          </div>
        </section>`;
      }

      case 'gift': {
        return `
        <section id="sec-gift" class="sec sec-tinted">
          <div class="container narrow">
            <div class="card center p-card">
              <div class="mb-4">${giftSvg}</div>
              <h2 class="sec-title">${escapeHtml(tok(config.gift.heading))}</h2>
              <p class="sec-sub mb-6">${escapeHtml(tok(config.gift.subtext))}</p>
              <button type="button" class="btn-primary" id="open-gift-btn">${escapeHtml(
                tok(config.gift.buttonText)
              )}</button>
              <div id="gift-reveal-box" class="gift-reveal hidden"></div>
            </div>
          </div>
        </section>`;
      }

      case 'hiddenMessages': {
        const notesHtml = config.hiddenMessages
          .map(
            (n) => `
          <button type="button" class="card note-card" data-note-id="${escapeHtml(n.id)}">
            <div class="note-top">
              <span class="kicker-sm">${escapeHtml(n.category)}</span>
              <span class="mail-badge">${getIconSvg('heart', 17)}</span>
            </div>
            <h3 class="card-title">${escapeHtml(tok(n.title))}</h3>
            <span class="hint-text">Open envelope ›</span>
          </button>`
          )
          .join('');
        return `
        <section id="sec-hiddenMessages" class="sec">
          <div class="container">
            <div class="center mb-10">${dividerSvg}<h2 class="sec-title">${headingOf(
          'hiddenMessages',
          'Little Messages For You'
        )}</h2><p class="sec-sub">Open any envelope whenever the moment calls for it.</p></div>
            <div class="grid-3">${notesHtml}</div>
          </div>
        </section>`;
      }

      case 'future': {
        const itemsHtml = config.future.items
          .map(
            (it, fIdx) => `
          <div class="card future-card">
            <div class="flip-top mb-3">
              <span class="kicker-sm">0${fIdx + 1}${it.date ? ` · ${escapeHtml(it.date)}` : ''}</span>
              <span class="icon-rose">${getIconSvg(it.icon, 18)}</span>
            </div>
            <h3 class="card-title">${escapeHtml(tok(it.title))}</h3>
            <p class="future-desc">${escapeHtml(tok(it.description))}</p>
          </div>`
          )
          .join('');
        return `
        <section id="sec-future" class="sec sec-tinted">
          <div class="container medium">
            <div class="center mb-10">${dividerSvg}<h2 class="sec-title">${headingOf(
          'future',
          config.future.heading
        )}</h2><p class="sec-sub">${escapeHtml(tok(config.future.subtitle))}</p></div>
            <div class="grid-2">${itemsHtml}</div>
          </div>
        </section>`;
      }

      case 'cake': {
        return `
        <section id="sec-cake" class="sec">
          <div class="container narrow center">
            <h2 class="sec-title">${headingOf('cake', config.cake.heading)}</h2>
            <p class="sec-sub mb-6">Close your eyes, think of something sweet, and tap the button below.</p>
            <div class="mb-6">${cakeSvg(true)}</div>
            <button type="button" class="btn-primary" id="blow-candles-btn">${escapeHtml(
              config.cake.buttonText
            )}</button>
            <div id="cake-wish-box" class="hidden">
              <div class="card wish-card">
                <p class="wish-text">${escapeHtml(tok(config.cake.wishMessage))}</p>
              </div>
              <button type="button" class="btn-outline" id="relight-candles-btn">${escapeHtml(
                config.cake.relightText
              )}</button>
            </div>
          </div>
        </section>`;
      }

      case 'finalLetter': {
        const paras = tok(config.finalLetter.body)
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean)
          .map((p) => `<p class="prose-para">${escapeHtml(p).replace(/\n/g, '<br/>')}</p>`)
          .join('');
        return `
        <section id="sec-finalLetter" class="sec sec-final">
          <div class="container narrow">
            <div class="card letter-card final-border">
              <div class="center mb-6">${dividerSvg}<h2 class="sec-title">${headingOf(
          'finalLetter',
          config.finalLetter.heading
        )}</h2></div>
              <div class="prose-stack">${paras}</div>
              <div class="letter-signoff">
                <div>
                  <p class="signature">${escapeHtml(myName)}</p>
                  <p class="sec-sub">${escapeHtml(tok(config.finalLetter.closing))}</p>
                </div>
                <div class="heart-badge" aria-hidden="true">${getIconSvg('heart', 20)}</div>
              </div>
            </div>
          </div>
        </section>`;
      }

      default:
        return '';
    }
  };

  const mainSectionsHtml = enabledSections
    .filter((s) => s.id !== 'invitation')
    .map((s, idx) => renderSectionHtml(s.id, idx))
    .join('\n');

  const navLinksHtml = navSections
    .slice(0, 5)
    .map(
      (s) =>
        `<button type="button" class="nav-link" data-scroll-target="sec-${s.id}">${escapeHtml(
          s.navLabel
        )}</button>`
    )
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(tok(config.personal.websiteTitle))} — For ${escapeHtml(herName)} ♡</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=DM+Sans:wght@400;500;600;700&family=Great+Vibes&family=Lora:ital,wght@0,400;0,600;1,400&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg-main: ${d.bgMain};
      --pink-baby: ${d.pinkBaby};
      --pink-blush: ${d.pinkBlush};
      --pink-rose: ${d.pinkRose};
      --pink-dusty: ${d.pinkDusty};
      --pink-dark: ${d.pinkDark};
      --text-main: ${d.textMain};
      --text-secondary: ${d.textSecondary};
      --card-bg: ${d.cardBg};
      --font-heading: ${getFontFamilyCss(d.headingFont)};
      --font-body: ${getFontFamilyCss(d.bodyFont)};
      --font-script: "Great Vibes", cursive;
      --radius-card: ${RADIUS_VALUES[d.borderRadius] ?? '20px'};
    }
    *, *::before, *::after { box-sizing: border-box; }
    html { scroll-behavior: ${d.animationIntensity === 'reduced' ? 'auto' : 'smooth'}; overflow-x: hidden; }
    body {
      margin: 0;
      background: var(--bg-main);
      color: var(--text-main);
      font-family: var(--font-body);
      line-height: 1.65;
      overflow-x: hidden;
      -webkit-font-smoothing: antialiased;
    }
    .hidden { display: none !important; }
    .center { text-align: center; }
    .mb-3 { margin-bottom: 12px; }
    .mb-4 { margin-bottom: 16px; }
    .mb-6 { margin-bottom: 24px; }
    .mb-10 { margin-bottom: 40px; }
    .container { max-width: 1120px; margin: 0 auto; padding: 0 20px; }
    .container.medium { max-width: 920px; }
    .container.narrow { max-width: 740px; }

    /* Invitation */
    .invitation-screen {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 40px 20px;
      background: radial-gradient(circle at 50% 35%, var(--pink-blush) 0%, var(--bg-main) 72%);
    }
    .env-svg { width: 224px; height: 176px; margin-bottom: 22px; animation: envFloat 4s ease-in-out infinite; }
    .env-letter { transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1); transform: translateY(6px); }
    .env-flap { transform-origin: 130px 62px; transition: transform 0.55s cubic-bezier(0.16, 1, 0.3, 1); }
    .env-seal { transition: opacity 0.3s ease; }
    .invitation-screen.opening .env-letter { transform: translateY(-26px); }
    .invitation-screen.opening .env-flap { transform: rotateX(165deg); }
    .invitation-screen.opening .env-seal { opacity: 0; }

    /* Top Nav */
    .topbar {
      position: sticky; top: 0; z-index: 30;
      background: rgba(255, 241, 245, 0.9);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid var(--pink-baby);
    }
    .topbar-inner {
      max-width: 1120px; margin: 0 auto; padding: 0 20px; height: 56px;
      display: flex; align-items: center; justify-content: space-between; gap: 20px;
    }
    .brand { font-family: var(--font-heading); font-size: 1.125rem; font-weight: 600; color: var(--text-main); white-space: nowrap; }
    .nav-links { display: none; gap: 22px; align-items: center; }
    @media (min-width: 900px) { .nav-links { display: flex; } }
    .nav-link {
      background: none; border: none; font: inherit; font-size: 0.875rem; font-weight: 500;
      color: var(--text-main); cursor: pointer; white-space: nowrap; padding: 6px 2px;
    }
    .nav-link:hover { text-decoration: underline; text-underline-offset: 4px; }

    /* Typography & Buttons */
    .hero-title {
      font-family: var(--font-heading); font-size: clamp(2rem, 5vw, 3.6rem);
      font-weight: 700; line-height: 1.15; margin: 0 0 18px; text-wrap: balance;
    }
    .hero-sub { font-size: clamp(1rem, 2vw, 1.2rem); color: var(--text-secondary); max-width: 600px; margin: 0 auto 32px; }
    .sec { padding: 72px 0; }
    @media (min-width: 640px) { .sec { padding: 96px 0; } }
    .sec-reveal { background: linear-gradient(180deg, var(--pink-blush) 0%, var(--bg-main) 100%); }
    .sec-tinted { background: color-mix(in srgb, var(--pink-blush) 45%, var(--bg-main)); }
    .sec-final { background: linear-gradient(180deg, var(--bg-main) 0%, var(--pink-blush) 100%); }
    .sec-title { font-family: var(--font-heading); font-size: clamp(1.6rem, 3.5vw, 2.4rem); font-weight: 600; margin: 10px 0 12px; text-wrap: balance; }
    .sec-sub { color: var(--text-secondary); font-size: 0.97rem; margin: 0; }
    .kicker { font-size: 0.78rem; letter-spacing: 0.14em; text-transform: uppercase; color: var(--pink-dark); font-weight: 600; margin: 0 0 10px; }
    .kicker-sm { font-size: 0.78rem; color: var(--pink-dark); font-weight: 600; }

    .btn-primary {
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      min-height: 48px; padding: 12px 28px; border-radius: 999px; border: none;
      background: var(--pink-dark); color: #FFFFFF; font: inherit; font-size: 0.97rem; font-weight: 500;
      cursor: pointer; box-shadow: 0 6px 18px rgba(184, 95, 131, 0.25);
      transition: transform 0.18s ease, opacity 0.18s ease;
    }
    .btn-primary:hover { transform: scale(1.03); }
    .btn-outline {
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      min-height: 44px; padding: 10px 22px; border-radius: 999px;
      border: 1px solid var(--pink-rose); background: var(--card-bg); color: var(--pink-dark);
      font: inherit; font-size: 0.875rem; font-weight: 500; cursor: pointer; margin-top: 20px;
    }

    .card {
      background: var(--card-bg); border: 1px solid var(--pink-baby);
      border-radius: var(--radius-card); box-shadow: 0 2px 12px rgba(105, 70, 87, 0.05);
    }
    .letter-card { padding: 32px 26px; }
    @media (min-width: 640px) { .letter-card { padding: 52px 48px; } }
    .final-border { border-color: var(--pink-rose); }
    .p-card { padding: 40px 26px; }
    .divider-svg { width: 176px; height: 28px; display: block; margin: 0 auto 8px; }
    .prose-stack { display: flex; flex-direction: column; gap: 18px; font-size: 1.05rem; line-height: 1.85; }
    .prose-para { margin: 0; }
    .quote-footer { margin-top: 28px; padding-top: 22px; border-top: 1px solid var(--pink-blush); text-align: center; }
    .quote-text { font-family: var(--font-heading); font-style: italic; font-size: 1.3rem; color: var(--pink-dark); margin: 0; }

    /* Grids */
    .grid-3 { display: grid; grid-template-columns: 1fr; gap: 26px; }
    .grid-2 { display: grid; grid-template-columns: 1fr; gap: 24px; }
    @media (min-width: 640px) {
      .grid-3 { grid-template-columns: repeat(2, 1fr); }
      .grid-2 { grid-template-columns: repeat(2, 1fr); }
    }
    @media (min-width: 980px) { .grid-3 { grid-template-columns: repeat(3, 1fr); } }

    /* Polaroid Scrapbook */
    .polaroid {
      position: relative; width: 100%; text-align: left; cursor: pointer;
      background: var(--card-bg); border: 1px solid var(--pink-baby); border-radius: 14px;
      padding: 14px 14px 20px; box-shadow: 0 6px 20px rgba(105, 70, 87, 0.08);
      transform: rotate(var(--tilt, 0deg)); transition: transform 0.25s ease, box-shadow 0.25s ease;
      font: inherit; color: inherit;
    }
    .polaroid:hover { transform: rotate(0deg) translateY(-4px); box-shadow: 0 12px 26px rgba(105, 70, 87, 0.14); }
    .polaroid.static { cursor: default; }
    .washi-tape {
      position: absolute; top: -10px; left: 50%; transform: translateX(-50%) rotate(-1deg);
      width: 88px; height: 22px; border-radius: 3px;
      background: linear-gradient(135deg, rgba(248, 200, 220, 0.85), rgba(239, 167, 193, 0.78));
    }
    .polaroid-img-wrap {
      position: relative; aspect-ratio: 4 / 3; overflow: hidden; border-radius: 8px;
      background: var(--pink-blush);
    }
    .polaroid-img-wrap img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .polaroid-empty, .polaroid-fallback {
      display: flex; align-items: center; justify-content: center; height: 100%;
      color: var(--text-secondary); font-size: 0.85rem; padding: 16px; text-align: center;
    }
    .polaroid-sticker {
      position: absolute; bottom: 10px; right: 10px; width: 30px; height: 30px;
      border-radius: 999px; background: rgba(255,255,255,0.92); color: var(--pink-dark);
      display: flex; align-items: center; justify-content: center;
    }
    .polaroid-meta { margin-top: 14px; }
    .polaroid-caption { font-family: var(--font-heading); font-size: 1.1rem; margin: 0; }
    .polaroid-date { font-size: 0.78rem; color: var(--text-secondary); margin: 4px 0 0; }

    /* Flip Cards */
    .flip-card {
      perspective: 1000px; width: 100%; min-height: 220px; border: none; background: none;
      padding: 0; cursor: pointer; text-align: left; font: inherit; color: inherit;
    }
    .flip-inner {
      position: relative; width: 100%; min-height: 220px;
      transform-style: preserve-3d; transition: transform 0.55s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .flip-card.flipped .flip-inner { transform: rotateY(180deg); }
    .flip-front, .flip-back {
      position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden;
      padding: 24px; border-radius: var(--radius-card); border: 1px solid var(--pink-baby);
      display: flex; flex-direction: column; justify-content: space-between;
    }
    .flip-front { background: var(--pink-blush); }
    .flip-back { background: var(--card-bg); border-color: var(--pink-rose); transform: rotateY(180deg); }
    .flip-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .num-idx { font-size: 0.78rem; font-weight: 600; color: var(--pink-dark); font-variant-numeric: tabular-nums; }
    .icon-rose { color: var(--pink-dark); display: inline-flex; }
    .card-title { font-family: var(--font-heading); font-size: 1.25rem; font-weight: 600; margin: 8px 0; }
    .hint-text { font-size: 0.78rem; color: var(--text-secondary); }
    .back-title { font-family: var(--font-heading); font-size: 0.92rem; font-weight: 600; color: var(--pink-dark); }
    .back-body { font-size: 0.94rem; line-height: 1.6; margin: 6px 0; }

    /* Gift Box & Cake */
    .gift-svg { width: 190px; height: 190px; margin: 0 auto; }
    .gift-lid { transform-origin: 60px 104px; transition: transform 0.55s cubic-bezier(0.16, 1, 0.3, 1); }
    .gift-open .gift-lid { transform: translateY(-26px) rotate(-14deg); }
    .gift-reveal {
      margin-top: 26px; padding: 22px; border-radius: 16px;
      border: 1px solid var(--pink-rose); background: var(--bg-main); text-align: left;
    }
    .cake-svg-sm { width: 185px; height: 185px; margin: 0 auto 14px; }
    .cake-svg-lg { width: 260px; height: 260px; margin: 0 auto; }
    .candle-flame, .candle-flame-static { transform-origin: center bottom; animation: flicker 1.4s ease-in-out infinite; }
    .candles-out .candle-flame { opacity: 0; transition: opacity 0.25s ease; animation: none; }
    .wish-card { padding: 28px; margin-top: 12px; border-color: var(--pink-rose); }
    .wish-text { font-family: var(--font-heading); font-size: 1.28rem; line-height: 1.65; margin: 0; }

    /* Hidden Note Cards & Future */
    .note-card { padding: 24px; text-align: left; cursor: pointer; font: inherit; color: inherit; transition: transform 0.2s ease; }
    .note-card:hover { transform: translateY(-3px); }
    .note-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
    .mail-badge {
      width: 38px; height: 38px; border-radius: 999px; background: var(--pink-blush); color: var(--pink-dark);
      display: inline-flex; align-items: center; justify-content: center;
    }
    .future-card { padding: 26px; }
    .future-desc { margin: 6px 0 0; color: var(--text-secondary); font-size: 0.95rem; }

    /* Signoff & Footer */
    .letter-signoff {
      margin-top: 36px; padding-top: 24px; border-top: 1px solid var(--pink-blush);
      display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px;
    }
    .signature { font-family: var(--font-script); font-size: 2.3rem; color: var(--pink-dark); margin: 0 0 4px; }
    .heart-badge {
      width: 44px; height: 44px; border-radius: 999px; background: var(--pink-blush); color: var(--pink-dark);
      display: inline-flex; align-items: center; justify-content: center; animation: heartBeat 2.4s ease-in-out infinite;
    }
    .site-footer {
      padding: 36px 20px; text-align: center; background: var(--pink-blush);
      border-top: 1px solid var(--pink-baby); color: var(--text-secondary); font-size: 0.875rem;
    }

    /* Modals */
    .modal-backdrop {
      position: fixed; inset: 0; z-index: 60; background: rgba(62, 36, 49, 0.72);
      backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; padding: 18px;
    }
    .modal-panel {
      width: 100%; max-width: 540px; background: var(--card-bg); border: 1px solid var(--pink-rose);
      border-radius: var(--radius-card); padding: 28px; box-shadow: 0 24px 48px rgba(0,0,0,0.22);
    }
    .lightbox-panel {
      width: 100%; max-width: 820px; background: #FFFFFF; border: 1px solid var(--pink-baby);
      border-radius: 18px; padding: 20px;
    }
    .lightbox-img { max-height: 65vh; width: auto; max-width: 100%; display: block; margin: 14px auto; border-radius: 10px; object-fit: contain; }
    .modal-close {
      min-width: 40px; min-height: 40px; border-radius: 999px; border: none;
      background: var(--pink-blush); color: var(--text-main); cursor: pointer; font-size: 1.1rem;
    }
    .audio-controls {
      position: fixed; right: 16px; bottom: 16px; z-index: 50;
      display: inline-flex; align-items: center; gap: 8px;
    }
    .sfx-btn {
      min-height: 44px; min-width: 44px; border-radius: 999px; border: 1px solid var(--pink-rose);
      background: color-mix(in srgb, var(--card-bg) 92%, var(--pink-blush));
      color: var(--pink-dark); display: inline-flex; align-items: center; justify-content: center;
      cursor: pointer; box-shadow: 0 6px 20px rgba(105, 70, 87, 0.14); backdrop-filter: blur(8px);
    }
    .sfx-btn.muted { color: var(--text-secondary); }
    .bgm-btn {
      min-height: 44px; padding: 8px 16px; border-radius: 999px; border: 1px solid var(--pink-rose);
      background: color-mix(in srgb, var(--card-bg) 92%, var(--pink-blush));
      color: var(--text-main); font: inherit; font-size: 0.78rem; font-weight: 500;
      display: inline-flex; align-items: center; gap: 8px; cursor: pointer;
      box-shadow: 0 6px 20px rgba(105, 70, 87, 0.14); backdrop-filter: blur(8px);
    }
    .bgm-dot {
      width: 24px; height: 24px; border-radius: 999px; background: var(--pink-dark);
      color: #FFFFFF; display: inline-flex; align-items: center; justify-content: center;
      font-size: 0.7rem;
    }

    /* Burst the Balloons */
    .tabular-nums { font-variant-numeric: tabular-nums; }
    .balloon-grid {
      max-width: 900px; margin: 0 auto;
      display: flex; flex-wrap: wrap; gap: 16px 12px;
      align-items: center; justify-content: center; padding: 32px 0;
    }
    @media (min-width: 640px) { .balloon-grid { gap: 24px 28px; } }
    .balloon-slot {
      position: relative; width: var(--slot-w, 144px); min-height: 205px;
      display: flex; align-items: center; justify-content: center;
    }
    @media (min-width: 640px) { .balloon-slot { width: var(--slot-w-lg, 205px); min-height: 230px; } }
    .balloon-scatter { position: relative; width: 100%; display: flex; align-items: center; justify-content: center; }
    .balloon-tilt { display: flex; align-items: center; justify-content: center; }
    .balloon-btn {
      background: none; border: none; padding: 8px; border-radius: 16px; cursor: pointer;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      transition: transform 0.2s ease;
    }
    .balloon-btn:hover { transform: scale(1.07); }
    .balloon-svg-sm { width: 102px; height: 136px; filter: drop-shadow(0 6px 12px rgba(184, 95, 131, 0.14)); }
    @media (min-width: 640px) { .balloon-svg-sm { width: 116px; height: 152px; } }
    .balloon-float-0 { animation: bFloat0 4.4s ease-in-out infinite; }
    .balloon-float-1 { animation: bFloat1 5.0s ease-in-out infinite; }
    .balloon-float-2 { animation: bFloat2 4.7s ease-in-out infinite; }
    .balloon-float-3 { animation: bFloat3 5.3s ease-in-out infinite; }
    .balloon-pop-fx {
      position: absolute; width: 92px; height: 92px; border-radius: 999px;
      border: 2px dashed var(--pink-dark); opacity: 0; pointer-events: none;
    }
    .balloon-pop-fx.active { animation: bPopRing 0.48s ease-out forwards; }
    .nick-card {
      width: 100%; min-height: 132px; padding: 20px; text-align: center;
      background: var(--card-bg); border: 1px solid var(--pink-rose);
      border-radius: var(--radius-card); box-shadow: 0 4px 14px rgba(105, 70, 87, 0.06);
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      animation: nickPopIn 0.42s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
    .nick-badge {
      width: 32px; height: 32px; border-radius: 999px; background: var(--pink-blush);
      color: var(--pink-dark); display: inline-flex; align-items: center; justify-content: center;
      margin-bottom: 10px;
    }
    .nick-card-text { font-family: var(--font-heading); font-size: 1.32rem; font-weight: 600; margin: 0; }
    .final-balloon-stage {
      position: fixed; inset: 0; z-index: 65; overflow-y: auto;
      background: radial-gradient(circle at 50% 42%, var(--pink-blush) 0%, var(--bg-main) 75%);
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      padding: 40px 24px; text-align: center; animation: stageFadeIn 0.45s ease forwards;
    }
    .final-deco { position: absolute; pointer-events: none; color: var(--pink-rose); opacity: 0.36; animation: envFloat 5s ease-in-out infinite; }
    .final-balloon-btn {
      background: none; border: none; padding: 14px; border-radius: 24px; cursor: pointer;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      animation: finalFloat 3.4s ease-in-out infinite; transition: transform 0.2s ease;
    }
    .final-balloon-btn:hover { transform: scale(1.05); }
    .final-balloon-svg { width: 184px; height: 236px; filter: drop-shadow(0 14px 26px rgba(184, 95, 131, 0.22)); }
    .final-pop-fx {
      position: absolute; width: 150px; height: 150px; border-radius: 999px;
      border: 2px dashed var(--pink-dark); opacity: 0; pointer-events: none;
    }
    .final-pop-fx.active { animation: bPopRing 0.7s ease-out forwards; }
    .love-card {
      padding: 36px 48px; background: var(--card-bg); border: 1px solid var(--pink-rose);
      border-radius: var(--radius-card); box-shadow: 0 18px 42px rgba(184, 95, 131, 0.16);
      animation: loveFadeIn 0.75s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
    .love-reveal-text {
      font-family: var(--font-heading); font-size: clamp(3.4rem, 9vw, 5.4rem);
      font-weight: 700; line-height: 1.05; color: var(--pink-dark); margin: 0;
    }

    @keyframes envFloat { 0%,100%{ transform: translateY(0);} 50%{ transform: translateY(-6px);} }
    @keyframes bFloat0 { 0%,100%{ transform: translate(-4px,-8px) rotate(-2.5deg);} 50%{ transform: translate(5px,9px) rotate(2.5deg);} }
    @keyframes bFloat1 { 0%,100%{ transform: translate(5px,8px) rotate(2deg);} 50%{ transform: translate(-5px,-9px) rotate(-2deg);} }
    @keyframes bFloat2 { 0%,100%{ transform: translate(4px,-9px) rotate(-2deg);} 50%{ transform: translate(-6px,7px) rotate(3deg);} }
    @keyframes bFloat3 { 0%,100%{ transform: translate(-5px,7px) rotate(2.5deg);} 50%{ transform: translate(4px,-10px) rotate(-2deg);} }
    @keyframes bPopRing { 0%{ transform: scale(0.45); opacity: 1;} 100%{ transform: scale(1.85); opacity: 0;} }
    @keyframes nickPopIn { 0%{ opacity: 0; transform: scale(0.78) translateY(10px);} 100%{ opacity: 1; transform: scale(1) translateY(0);} }
    @keyframes finalFloat { 0%,100%{ transform: translateY(-10px);} 50%{ transform: translateY(10px);} }
    @keyframes stageFadeIn { from{ opacity: 0;} to{ opacity: 1;} }
    @keyframes loveFadeIn { 0%{ opacity: 0; transform: scale(0.86) translateY(14px);} 100%{ opacity: 1; transform: scale(1) translateY(0);} }
    @keyframes flicker { 0%,100%{ transform: scaleY(1);} 50%{ transform: scaleY(1.08);} }
    @keyframes heartBeat { 0%,100%{ transform: scale(1);} 25%{ transform: scale(1.12);} 50%{ transform: scale(1);} }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation: none !important; transition-duration: 0.01ms !important; }
    }
  </style>
</head>
<body>
  ${
    hasInvitation
      ? `<section id="invitation-screen" class="invitation-screen">
          ${envelopeSvg}
          <h1 class="hero-title">${escapeHtml(tok(config.personal.openingGreeting))}</h1>
          <p class="hero-sub">${escapeHtml(tok(config.personal.openingSubtitle))}</p>
          <button type="button" class="btn-primary" id="open-surprise-btn">${escapeHtml(
            tok(config.personal.openingButtonText)
          )}</button>
        </section>`
      : ''
  }

  <div id="birthday-main" class="${hasInvitation ? 'hidden' : ''}">
    ${
      navSections.length > 0
        ? `<header class="topbar">
            <div class="topbar-inner">
              <span class="brand">For ${escapeHtml(herName)} ♡</span>
              <nav class="nav-links" aria-label="Birthday sections">${navLinksHtml}</nav>
              ${
                navSections.some((s) => s.id === 'finalLetter')
                  ? `<button type="button" class="btn-primary" style="min-height:36px;padding:6px 16px;font-size:0.8rem" data-scroll-target="sec-finalLetter">Read Letter</button>`
                  : '<span></span>'
              }
            </div>
          </header>`
        : ''
    }
    <main>
      ${mainSectionsHtml}
    </main>
    <footer class="site-footer">
      <p style="margin:0">${escapeHtml(tok(config.finalLetter.closing))}</p>
    </footer>
  </div>

  <!-- Hidden Note Modal -->
  <div id="note-modal" class="modal-backdrop hidden" role="dialog" aria-modal="true">
    <div class="modal-panel">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:16px">
        <div>
          <span id="note-modal-cat" class="kicker-sm" style="display:block;margin-bottom:4px"></span>
          <h3 id="note-modal-title" class="card-title" style="margin:0;font-size:1.45rem"></h3>
        </div>
        <button type="button" class="modal-close" id="note-modal-close" aria-label="Close">✕</button>
      </div>
      <div style="padding:18px;border-radius:14px;background:var(--bg-main);border:1px solid var(--pink-baby)">
        <p id="note-modal-body" style="margin:0;white-space:pre-line"></p>
      </div>
    </div>
  </div>

  <!-- Lightbox Modal -->
  <div id="lightbox-modal" class="modal-backdrop hidden" role="dialog" aria-modal="true">
    <div class="lightbox-panel">
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--pink-blush);padding-bottom:10px">
        <span id="lb-counter" style="font-size:0.875rem;color:var(--text-secondary)"></span>
        <button type="button" class="modal-close" id="lb-close" aria-label="Close">✕</button>
      </div>
      <img id="lb-img" class="lightbox-img" src="" alt="Memory photograph" />
      <div class="center" style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:10px">
        <button type="button" class="btn-outline" style="margin-top:0" id="lb-prev">‹ Prev</button>
        <p id="lb-caption" style="margin:0;font-family:var(--font-heading);font-size:1.1rem"></p>
        <button type="button" class="btn-outline" style="margin-top:0" id="lb-next">Next ›</button>
      </div>
    </div>
  </div>

  ${
    enabledSections.some((s) => s.id === 'balloons')
      ? (() => {
          const bIdx = enabledSections.findIndex((s) => s.id === 'balloons');
          const afterBalloons = enabledSections
            .slice(bIdx + 1)
            .find((s) => s.id !== 'invitation');
          return `
  <!-- Full-Screen Final Balloon Surprise -->
  <div id="final-balloon-modal" class="final-balloon-stage hidden" role="dialog" aria-modal="true" aria-label="My personal favourite nickname for you">
    <span class="final-deco" style="top:14%;left:12%" aria-hidden="true">${getIconSvg('heart', 20)}</span>
    <span class="final-deco" style="top:18%;right:14%;color:var(--pink-dark)" aria-hidden="true">${getIconSvg('sparkle', 22)}</span>
    <span class="final-deco" style="bottom:18%;left:14%;color:var(--pink-dusty)" aria-hidden="true">${getIconSvg('flower', 22)}</span>
    <span class="final-deco" style="bottom:16%;right:12%" aria-hidden="true">${getIconSvg('heart', 18)}</span>
    <div class="container medium" style="position:relative;z-index:2;display:flex;flex-direction:column;align-items:center">
      <h2 class="sec-title" style="font-size:clamp(1.85rem,4.5vw,3rem);margin-bottom:34px">And my personal favourite nickname for you...</h2>
      <div style="position:relative;min-height:280px;display:flex;align-items:center;justify-content:center;width:100%">
        <div id="final-balloon-fx" class="final-pop-fx" aria-hidden="true"></div>
        <button type="button" id="final-balloon-btn" class="final-balloon-btn" aria-label="Pop the final baby-pink balloon">
          ${balloonSvg('#F8C8DC', '#B85F83', '#FFFFFF', 'final-balloon-svg')}
          <span class="hint-text" style="margin-top:8px">Tap to pop</span>
        </button>
        <div id="final-love-reveal" class="hidden" style="display:flex;flex-direction:column;align-items:center;gap:28px">
          <div class="love-card">
            <h3 class="love-reveal-text">Love ♡</h3>
          </div>
          <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:12px">
            <button type="button" id="final-balloon-continue" class="btn-primary" ${
              afterBalloons ? `data-next-sec="sec-${afterBalloons.id}"` : ''
            }>Continue Exploring ♡</button>
            <button type="button" id="final-balloon-replay" class="btn-outline" style="margin-top:0">Replay Balloons</button>
          </div>
        </div>
      </div>
    </div>
  </div>`;
        })()
      : ''
  }

  ${
    youtubeVideoId
      ? `<div id="yt-bgm-host" style="position:fixed;left:-9999px;top:0;width:200px;height:200px;opacity:0.001;pointer-events:none;z-index:-1" aria-hidden="true"></div>`
      : ''
  }
  ${
    bgmSrc
      ? `<audio id="bgm-audio" src="${escapeHtml(bgmSrc)}" ${
          config.bgm?.loop !== false ? 'loop' : ''
        }></audio>`
      : ''
  }

  <div class="audio-controls">
    <button type="button" id="sfx-toggle-btn" class="sfx-btn" aria-label="Mute sound effects" title="Toggle sound effects">🔊</button>
    ${
      hasAnyBgm
        ? `<button type="button" id="bgm-toggle-btn" class="bgm-btn" aria-label="Toggle background music">
             <span class="bgm-dot" id="bgm-icon">▶</span>
             <span id="bgm-label">${escapeHtml(
               config.bgm?.songTitle?.trim() || 'Blue ♡'
             )}</span>
           </button>`
        : ''
    }
  </div>

  <script>
    (function() {
      var DATA = ${safeJsonForScript(clientPayload)};

      function launchConfetti(count) {
        if (DATA.reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        var canvas = document.createElement('canvas');
        canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999';
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        document.body.appendChild(canvas);
        var ctx = canvas.getContext('2d');
        if (!ctx) { canvas.remove(); return; }
        var parts = [];
        for (var i = 0; i < (count || 60); i++) {
          parts.push({
            x: canvas.width * (0.2 + Math.random() * 0.6),
            y: canvas.height * (0.35 + Math.random() * 0.2),
            vx: (Math.random() - 0.5) * 11,
            vy: -6 - Math.random() * 7,
            size: 6 + Math.random() * 5,
            color: DATA.palette[i % DATA.palette.length],
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.15,
            alpha: 1
          });
        }
        var frame = 0;
        function tick() {
          frame++;
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          for (var j = 0; j < parts.length; j++) {
            var p = parts[j];
            p.x += p.vx; p.y += p.vy; p.vy += 0.22; p.vx *= 0.99; p.rot += p.vRot;
            if (frame > 95) p.alpha = Math.max(0, p.alpha - 0.03);
            ctx.save();
            ctx.globalAlpha = p.alpha;
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
            ctx.restore();
          }
          if (frame < 130) requestAnimationFrame(tick);
          else canvas.remove();
        }
        requestAnimationFrame(tick);
      }

      // Shared Web Audio Engine (Sound Effects + Built-in "Blue" BGM)
      var sharedCtx = null;
      var sfxMuted = false;
      function getCtx() {
        try {
          var AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtx) return null;
          if (!sharedCtx) sharedCtx = new AudioCtx();
          if (sharedCtx.state === 'suspended') sharedCtx.resume().catch(function() {});
          return sharedCtx;
        } catch (e) { return null; }
      }
      function softBell(ctx, dest, freq, t, dur, peak) {
        var o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), sg = ctx.createGain();
        o1.type = 'sine'; o1.frequency.setValueAtTime(freq, t);
        o2.type = 'triangle'; o2.frequency.setValueAtTime(freq * 2, t);
        sg.gain.setValueAtTime(0.14, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(peak, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o1.connect(g); o2.connect(sg); sg.connect(g); g.connect(dest);
        o1.start(t); o2.start(t); o1.stop(t + dur + 0.02); o2.stop(t + dur + 0.02);
      }
      function softNoise(ctx, dest, t, dur, f0, f1, q, peak) {
        var len = Math.max(1, Math.floor(ctx.sampleRate * dur));
        var buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
        for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / len);
        var src = ctx.createBufferSource(); src.buffer = buf;
        var flt = ctx.createBiquadFilter(); flt.type = 'bandpass'; flt.Q.setValueAtTime(q, t);
        flt.frequency.setValueAtTime(f0, t);
        flt.frequency.exponentialRampToValueAtTime(Math.max(80, f1), t + dur);
        var g = ctx.createGain(); g.gain.setValueAtTime(peak, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        src.connect(flt); flt.connect(g); g.connect(dest); src.start(t);
      }
      function playPopSound(isGrand) {
        if (sfxMuted) return;
        var ctx = getCtx(); if (!ctx) return;
        try {
          var now = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(isGrand ? 460 : 540, now);
          o.frequency.exponentialRampToValueAtTime(110, now + 0.085);
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(isGrand ? 0.28 : 0.2, now + 0.01);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
          o.connect(g); g.connect(ctx.destination); o.start(now); o.stop(now + 0.12);
          softNoise(ctx, ctx.destination, now, 0.045, 1600, 900, 1.4, isGrand ? 0.18 : 0.12);
          if (isGrand) {
            [698.46, 880, 1046.5, 1318.51].forEach(function(f, idx) {
              softBell(ctx, ctx.destination, f, now + 0.04 + idx * 0.06, 1.35, 0.08);
            });
          }
        } catch (e) {}
      }
      function playEnvelopeOpen() {
        if (sfxMuted) return;
        var ctx = getCtx(); if (!ctx) return;
        var now = ctx.currentTime;
        softNoise(ctx, ctx.destination, now, 0.22, 650, 1800, 1.1, 0.08);
        [349.23, 440, 523.25, 659.25, 783.99].forEach(function(f, i) {
          softBell(ctx, ctx.destination, f, now + 0.05 + i * 0.065, 1.1, 0.07);
        });
      }
      function playSparkleChime() {
        if (sfxMuted) return;
        var ctx = getCtx(); if (!ctx) return;
        var now = ctx.currentTime;
        [523.25, 659.25, 783.99].forEach(function(f, i) {
          softBell(ctx, ctx.destination, f, now + i * 0.055, 0.8, 0.065);
        });
      }
      function playCardFlip(rev) {
        if (sfxMuted) return;
        var ctx = getCtx(); if (!ctx) return;
        var now = ctx.currentTime;
        softNoise(ctx, ctx.destination, now, 0.07, rev ? 900 : 1200, rev ? 1600 : 750, 1.6, 0.065);
        softBell(ctx, ctx.destination, rev ? 587.33 : 493.88, now + 0.015, 0.24, 0.045);
      }
      function playGiftUnwrap() {
        if (sfxMuted) return;
        var ctx = getCtx(); if (!ctx) return;
        var now = ctx.currentTime;
        softNoise(ctx, ctx.destination, now, 0.14, 1000, 2200, 1.4, 0.06);
        [587.33, 739.99, 880, 1174.66].forEach(function(f, i) {
          softBell(ctx, ctx.destination, f, now + 0.03 + i * 0.055, 0.9, 0.07);
        });
      }
      function playModalNote() {
        if (sfxMuted) return;
        var ctx = getCtx(); if (!ctx) return;
        var now = ctx.currentTime;
        softBell(ctx, ctx.destination, 523.25, now, 0.45, 0.05);
        softBell(ctx, ctx.destination, 783.99, now + 0.06, 0.65, 0.055);
      }
      function playCandleBlow() {
        if (sfxMuted) return;
        var ctx = getCtx(); if (!ctx) return;
        var now = ctx.currentTime;
        softNoise(ctx, ctx.destination, now, 0.42, 950, 240, 0.9, 0.14);
        [523.25, 659.25, 783.99, 987.77, 1046.5].forEach(function(f, i) {
          softBell(ctx, ctx.destination, f, now + 0.24 + i * 0.07, 1.4, 0.065);
        });
      }
      function playCandleLight() {
        if (sfxMuted) return;
        var ctx = getCtx(); if (!ctx) return;
        var now = ctx.currentTime;
        [392, 493.88, 587.33].forEach(function(f, i) {
          softBell(ctx, ctx.destination, f, now + i * 0.05, 0.55, 0.055);
        });
      }

      // Built-in "Blue" Dreamy Melody Synthesizer
      var BLUE_PROG = [
        { b: 174.61, p: [220, 261.63, 329.63], a: [440, 523.25, 659.25, 783.99, 659.25, 523.25] },
        { b: 196.0,  p: [246.94, 293.66, 329.63], a: [493.88, 587.33, 783.99, 659.25, 587.33, 493.88] },
        { b: 164.81, p: [196, 246.94, 293.66], a: [392, 493.88, 587.33, 739.99, 587.33, 493.88] },
        { b: 220.0,  p: [261.63, 329.63, 493.88], a: [329.63, 493.88, 523.25, 659.25, 523.25, 493.88] },
        { b: 174.61, p: [220, 261.63, 329.63], a: [440, 523.25, 659.25, 880, 783.99, 659.25] },
        { b: 196.0,  p: [246.94, 293.66, 392], a: [493.88, 587.33, 783.99, 739.99, 587.33, 493.88] },
        { b: 130.81, p: [196, 246.94, 329.63], a: [659.25, 587.33, 523.25, 392, 493.88, 523.25] },
        { b: 220.0,  p: [261.63, 329.63, 392], a: [440, 523.25, 659.25, 587.33, 523.25, 440] }
      ];
      var bluePlaying = false, blueTimer = null, blueMaster = null, blueBus = null, blueNext = 0, blueStep = 0;
      function padVoice(ctx, dest, freq, t, dur, peak) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(peak, t + 0.65);
        g.gain.setValueAtTime(peak * 0.85, t + dur - 0.85);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
      }
      function scheduleBlue() {
        if (!bluePlaying || !blueBus) return;
        var ctx = getCtx(); if (!ctx) return;
        var total = BLUE_PROG.length * 6;
        while (blueNext < ctx.currentTime + 0.45) {
          if (DATA.bgm && DATA.bgm.loop === false && blueStep >= total) {
            stopBlue();
            return;
          }
          var w = blueStep % total, bar = BLUE_PROG[Math.floor(w / 6)], beat = w % 6;
          if (beat === 0) {
            padVoice(ctx, blueBus, bar.b, blueNext, 0.52 * 5.8, 0.2);
            bar.p.forEach(function(pf) { padVoice(ctx, blueBus, pf, blueNext, 0.52 * 5.8, 0.09); });
          }
          softBell(ctx, blueBus, bar.a[beat], blueNext, 0.52 * 2.9, beat === 0 ? 0.22 : 0.16);
          blueNext += 0.52;
          blueStep++;
        }
      }
      function startBlue() {
        var ctx = getCtx(); if (!ctx || bluePlaying) return;
        var vol = (DATA.bgm && DATA.bgm.volume) || 0.45;
        blueMaster = ctx.createGain();
        blueMaster.gain.setValueAtTime(0.0001, ctx.currentTime);
        blueMaster.gain.linearRampToValueAtTime(vol * 0.34, ctx.currentTime + 0.6);
        blueMaster.connect(ctx.destination);
        var tf = ctx.createBiquadFilter(); tf.type = 'lowpass'; tf.frequency.setValueAtTime(1900, ctx.currentTime);
        var dl = ctx.createDelay(1); dl.delayTime.setValueAtTime(0.36, ctx.currentTime);
        var ef = ctx.createBiquadFilter(); ef.type = 'lowpass'; ef.frequency.setValueAtTime(950, ctx.currentTime);
        var fb = ctx.createGain(); fb.gain.setValueAtTime(0.24, ctx.currentTime);
        var wg = ctx.createGain(); wg.gain.setValueAtTime(0.28, ctx.currentTime);
        blueBus = ctx.createGain(); blueBus.gain.setValueAtTime(1, ctx.currentTime);
        blueBus.connect(tf); tf.connect(blueMaster);
        tf.connect(dl); dl.connect(ef); ef.connect(fb); fb.connect(dl); ef.connect(wg); wg.connect(blueMaster);
        bluePlaying = true; blueStep = 0; blueNext = ctx.currentTime + 0.08;
        scheduleBlue();
        blueTimer = setInterval(scheduleBlue, 200);
        updateBgmUi();
      }
      function stopBlue() {
        bluePlaying = false;
        if (blueTimer) { clearInterval(blueTimer); blueTimer = null; }
        var ctx = getCtx(), m = blueMaster;
        if (ctx && m) {
          try {
            m.gain.cancelScheduledValues(ctx.currentTime);
            m.gain.setValueAtTime(m.gain.value, ctx.currentTime);
            m.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.2);
          } catch (e) {}
        }
        blueMaster = null; blueBus = null;
        updateBgmUi();
      }

      // Smooth scrolling triggers
      document.querySelectorAll('[data-scroll-target]').forEach(function(btn) {
        btn.addEventListener('click', function() {
          var id = btn.getAttribute('data-scroll-target');
          if (!id) return;
          if (btn.id === 'reveal-cta-btn') { playSparkleChime(); launchConfetti(50); }
          var target = document.getElementById(id);
          if (target) target.scrollIntoView({ behavior: DATA.reducedMotion ? 'auto' : 'smooth' });
        });
      });

      // Background Music & SFX controls (YouTube / Built-in / Audio)
      var bgmAudio = document.getElementById('bgm-audio');
      var bgmBtn = document.getElementById('bgm-toggle-btn');
      var bgmIcon = document.getElementById('bgm-icon');
      var sfxBtn = document.getElementById('sfx-toggle-btn');
      var ytPlayer = null, ytReady = false, ytPlaying = false, userPaused = false;
      if (sfxBtn) {
        sfxBtn.addEventListener('click', function() {
          sfxMuted = !sfxMuted;
          sfxBtn.textContent = sfxMuted ? '🔇' : '🔊';
          sfxBtn.classList.toggle('muted', sfxMuted);
          sfxBtn.setAttribute('aria-label', sfxMuted ? 'Unmute sound effects' : 'Mute sound effects');
        });
      }
      function updateBgmUi() {
        if (!bgmIcon) return;
        if (DATA.bgm && DATA.bgm.youtubeId) {
          bgmIcon.textContent = ytPlaying ? '❚❚' : '▶';
        } else if (DATA.bgm && DATA.bgm.isBuiltin) {
          bgmIcon.textContent = bluePlaying ? '❚❚' : '▶';
        } else if (bgmAudio) {
          bgmIcon.textContent = bgmAudio.paused ? '▶' : '❚❚';
        }
      }
      function startActiveBgm() {
        if (!DATA.bgm || userPaused) return;
        var vol = DATA.bgm.volume || 0.6;
        if (DATA.bgm.youtubeId && ytPlayer && ytReady) {
          try {
            var st = ytPlayer.getPlayerState();
            if (st !== 1 && st !== 3) {
              ytPlayer.unMute();
              ytPlayer.setVolume(Math.round(vol * 100));
              ytPlayer.playVideo();
            }
          } catch (e) {}
          return;
        }
        if (DATA.bgm.isBuiltin) {
          startBlue();
        } else if (bgmAudio) {
          bgmAudio.volume = vol;
          bgmAudio.play().then(updateBgmUi).catch(function() {});
        }
      }

      if (DATA.bgm && DATA.bgm.youtubeId) {
        window.onYouTubeIframeAPIReady = function() {
          var host = document.getElementById('yt-bgm-host');
          if (!host || !window.YT || !window.YT.Player) return;
          var mount = document.createElement('div');
          host.appendChild(mount);
          ytPlayer = new window.YT.Player(mount, {
            videoId: DATA.bgm.youtubeId,
            width: 200,
            height: 200,
            playerVars: {
              autoplay: DATA.bgm.playOnOpen ? 1 : 0,
              controls: 0, disablekb: 1, fs: 0, modestbranding: 1, rel: 0, playsinline: 1,
              loop: DATA.bgm.loop ? 1 : 0,
              playlist: DATA.bgm.youtubeId
            },
            events: {
              onReady: function(ev) {
                ytReady = true;
                ev.target.setVolume(Math.round((DATA.bgm.volume || 0.6) * 100));
                if (DATA.bgm.playOnOpen && !userPaused) {
                  try { ev.target.unMute(); ev.target.playVideo(); } catch (e) {}
                }
              },
              onStateChange: function(ev) {
                if (ev.data === 1) { ytPlaying = true; updateBgmUi(); }
                else if (ev.data === 2) { ytPlaying = false; updateBgmUi(); }
                else if (ev.data === 0) {
                  if (DATA.bgm.loop) { ev.target.seekTo(0, true); ev.target.playVideo(); }
                  else { ytPlaying = false; updateBgmUi(); }
                }
              }
            }
          });
        };
        var ytScript = document.createElement('script');
        ytScript.src = 'https://www.youtube.com/iframe_api';
        ytScript.async = true;
        document.head.appendChild(ytScript);
      }

      if (bgmAudio && DATA.bgm && DATA.bgm.hasAudio) {
        bgmAudio.volume = DATA.bgm.volume || 0.6;
        bgmAudio.addEventListener('play', updateBgmUi);
        bgmAudio.addEventListener('pause', updateBgmUi);
        bgmAudio.addEventListener('ended', updateBgmUi);
      }

      if (DATA.bgm && DATA.bgm.playOnOpen) {
        if (!DATA.bgm.youtubeId) startActiveBgm();
        function onFirstGesture() {
          var already = (DATA.bgm.youtubeId && ytPlaying) || (DATA.bgm.isBuiltin && bluePlaying) || (bgmAudio && !bgmAudio.paused);
          if (!userPaused && !already) startActiveBgm();
        }
        window.addEventListener('pointerdown', onFirstGesture, { capture: true, passive: true });
        window.addEventListener('touchstart', onFirstGesture, { capture: true, passive: true });
        window.addEventListener('keydown', onFirstGesture, { capture: true });
      }

      if (bgmBtn) {
        bgmBtn.addEventListener('click', function() {
          if (DATA.bgm && DATA.bgm.youtubeId && ytPlayer && ytReady) {
            try {
              if (ytPlayer.getPlayerState() === 1) {
                userPaused = true;
                ytPlayer.pauseVideo();
                ytPlaying = false;
              } else {
                userPaused = false;
                ytPlayer.unMute();
                ytPlayer.setVolume(Math.round((DATA.bgm.volume || 0.6) * 100));
                ytPlayer.playVideo();
                ytPlaying = true;
              }
              updateBgmUi();
            } catch (e) {}
          } else if (DATA.bgm && DATA.bgm.isBuiltin) {
            if (bluePlaying) { userPaused = true; stopBlue(); }
            else { userPaused = false; startBlue(); }
          } else if (bgmAudio) {
            if (bgmAudio.paused) {
              userPaused = false;
              bgmAudio.play().then(updateBgmUi).catch(function() {});
            } else {
              userPaused = true;
              bgmAudio.pause();
              updateBgmUi();
            }
          }
        });
      }

      // Invitation open
      var openBtn = document.getElementById('open-surprise-btn');
      var invScreen = document.getElementById('invitation-screen');
      var mainWrap = document.getElementById('birthday-main');
      if (openBtn && invScreen && mainWrap) {
        openBtn.addEventListener('click', function() {
          playEnvelopeOpen();
          invScreen.classList.add('opening');
          launchConfetti(65);
          if (DATA.bgm && DATA.bgm.playOnOpen && !userPaused) {
            startActiveBgm();
          }
          setTimeout(function() {
            invScreen.classList.add('hidden');
            mainWrap.classList.remove('hidden');
            window.scrollTo({ top: 0, behavior: 'auto' });
          }, 600);
        });
      }

      // Flip cards
      document.querySelectorAll('.flip-card').forEach(function(card) {
        card.addEventListener('click', function() {
          var flipped = card.classList.toggle('flipped');
          playCardFlip(flipped);
          card.setAttribute('aria-expanded', flipped ? 'true' : 'false');
        });
      });

      // Gift box
      var giftIdx = 0;
      var giftOpened = false;
      var giftBtn = document.getElementById('open-gift-btn');
      var giftBox = document.getElementById('gift-reveal-box');
      var giftSvgEl = document.querySelector('#sec-gift .gift-svg');
      if (giftBtn && giftBox) {
        giftBtn.addEventListener('click', function() {
          if (!DATA.gifts.length) return;
          playGiftUnwrap();
          if (!giftOpened) {
            giftOpened = true;
            if (giftSvgEl) giftSvgEl.classList.add('gift-open');
            launchConfetti(45);
          } else if (DATA.gifts.length > 1) {
            giftIdx = (giftIdx + 1) % DATA.gifts.length;
            launchConfetti(22);
          }
          var g = DATA.gifts[giftIdx];
          giftBox.innerHTML = '';
          var h = document.createElement('h3');
          h.className = 'card-title';
          h.style.marginTop = '0';
          h.textContent = g.title;
          var p = document.createElement('p');
          p.style.cssText = 'margin:0;white-space:pre-line';
          p.textContent = g.message;
          giftBox.appendChild(h);
          giftBox.appendChild(p);
          giftBox.classList.remove('hidden');
          giftBtn.textContent = DATA.gifts.length > 1 ? ('Open Next Gift (' + (giftIdx + 1) + '/' + DATA.gifts.length + ')') : 'Gift Opened ♡';
        });
      }

      // Hidden messages modal
      var noteModal = document.getElementById('note-modal');
      var noteCat = document.getElementById('note-modal-cat');
      var noteTitle = document.getElementById('note-modal-title');
      var noteBody = document.getElementById('note-modal-body');
      var noteClose = document.getElementById('note-modal-close');
      document.querySelectorAll('[data-note-id]').forEach(function(btn) {
        btn.addEventListener('click', function() {
          var id = btn.getAttribute('data-note-id');
          var found = DATA.hiddenNotes.find(function(n) { return n.id === id; });
          if (!found || !noteModal) return;
          playModalNote();
          noteCat.textContent = found.category;
          noteTitle.textContent = found.title;
          noteBody.textContent = found.content;
          noteModal.classList.remove('hidden');
        });
      });
      if (noteClose && noteModal) {
        noteClose.addEventListener('click', function() { noteModal.classList.add('hidden'); });
        noteModal.addEventListener('click', function(e) { if (e.target === noteModal) noteModal.classList.add('hidden'); });
      }

      // Cake candles
      var blowBtn = document.getElementById('blow-candles-btn');
      var relightBtn = document.getElementById('relight-candles-btn');
      var wishBox = document.getElementById('cake-wish-box');
      var cakeSvgEl = document.querySelector('#sec-cake .cake-svg-lg');
      if (blowBtn && wishBox && cakeSvgEl) {
        blowBtn.addEventListener('click', function() {
          playCandleBlow();
          cakeSvgEl.classList.add('candles-out');
          blowBtn.classList.add('hidden');
          wishBox.classList.remove('hidden');
          launchConfetti(85);
        });
      }
      if (relightBtn && blowBtn && wishBox && cakeSvgEl) {
        relightBtn.addEventListener('click', function() {
          playCandleLight();
          cakeSvgEl.classList.remove('candles-out');
          wishBox.classList.add('hidden');
          blowBtn.classList.remove('hidden');
        });
      }

      // Lightbox
      var lbIdx = 0;
      var lbModal = document.getElementById('lightbox-modal');
      var lbImg = document.getElementById('lb-img');
      var lbCaption = document.getElementById('lb-caption');
      var lbCounter = document.getElementById('lb-counter');
      function showLightbox(idx) {
        if (!DATA.memories.length || !lbModal) return;
        lbIdx = (idx + DATA.memories.length) % DATA.memories.length;
        var m = DATA.memories[lbIdx];
        if (!m.src) return;
        lbImg.src = m.src;
        lbImg.alt = m.caption;
        lbCaption.textContent = m.caption;
        lbCounter.textContent = 'Memory ' + (lbIdx + 1) + ' of ' + DATA.memories.length + (m.date ? ' · ' + m.date : '');
        lbModal.classList.remove('hidden');
      }
      document.querySelectorAll('[data-memory-idx]').forEach(function(btn) {
        btn.addEventListener('click', function() {
          playModalNote();
          showLightbox(parseInt(btn.getAttribute('data-memory-idx') || '0', 10));
        });
      });
      var lbClose = document.getElementById('lb-close');
      var lbPrev = document.getElementById('lb-prev');
      var lbNext = document.getElementById('lb-next');
      if (lbClose && lbModal) {
        lbClose.addEventListener('click', function() { lbModal.classList.add('hidden'); });
        lbModal.addEventListener('click', function(e) { if (e.target === lbModal) lbModal.classList.add('hidden'); });
      }
      if (lbPrev) lbPrev.addEventListener('click', function() { showLightbox(lbIdx - 1); });
      if (lbNext) lbNext.addEventListener('click', function() { showLightbox(lbIdx + 1); });

      var totalBalloons = (DATA.nicknames || []).length;
      var poppedBalloons = {};
      var poppedCount = 0;
      var balloonCounter = document.getElementById('balloons-counter');
      var balloonsMoreWrap = document.getElementById('balloons-more-wrap');
      var balloonsMoreBtn = document.getElementById('balloons-more-btn');
      var finalBalloonModal = document.getElementById('final-balloon-modal');
      var finalBalloonBtn = document.getElementById('final-balloon-btn');
      var finalBalloonFx = document.getElementById('final-balloon-fx');
      var finalLoveReveal = document.getElementById('final-love-reveal');
      var finalBalloonContinue = document.getElementById('final-balloon-continue');
      var finalBalloonReplay = document.getElementById('final-balloon-replay');

      function updateBalloonCounter() {
        if (!balloonCounter) return;
        balloonCounter.textContent = poppedCount === totalBalloons && totalBalloons > 0
          ? ('All ' + totalBalloons + ' balloons burst ♡')
          : (poppedCount + ' of ' + totalBalloons + ' balloons popped · Tap each balloon');
      }

      document.querySelectorAll('[data-balloon-id]').forEach(function(btn) {
        btn.addEventListener('click', function() {
          var id = btn.getAttribute('data-balloon-id');
          if (!id || poppedBalloons[id]) return;
          poppedBalloons[id] = true;
          poppedCount++;
          playPopSound(false);
          btn.classList.add('hidden');
          var slot = btn.closest('.balloon-slot');
          if (slot) {
            var fx = slot.querySelector('.balloon-pop-fx');
            if (fx && !DATA.reducedMotion) {
              fx.classList.add('active');
              setTimeout(function() { fx.classList.remove('active'); }, 500);
            }
            var card = slot.querySelector('[data-nick-card]');
            if (card) card.classList.remove('hidden');
          }
          updateBalloonCounter();
          if (poppedCount === totalBalloons && totalBalloons > 0) {
            launchConfetti(55);
            if (balloonsMoreWrap) balloonsMoreWrap.classList.remove('hidden');
          } else if (poppedCount % 2 === 1) {
            launchConfetti(22);
          }
        });
      });

      if (balloonsMoreBtn && finalBalloonModal) {
        balloonsMoreBtn.addEventListener('click', function() {
          if (poppedCount < totalBalloons) return;
          playSparkleChime();
          if (finalBalloonBtn) finalBalloonBtn.classList.remove('hidden');
          if (finalLoveReveal) finalLoveReveal.classList.add('hidden');
          finalBalloonModal.classList.remove('hidden');
        });
      }

      if (finalBalloonBtn) {
        finalBalloonBtn.addEventListener('click', function() {
          playPopSound(true);
          finalBalloonBtn.classList.add('hidden');
          if (finalBalloonFx && !DATA.reducedMotion) {
            finalBalloonFx.classList.add('active');
            setTimeout(function() { finalBalloonFx.classList.remove('active'); }, 750);
          }
          if (finalLoveReveal) finalLoveReveal.classList.remove('hidden');
          launchConfetti(90);
        });
      }

      if (finalBalloonContinue && finalBalloonModal) {
        finalBalloonContinue.addEventListener('click', function() {
          finalBalloonModal.classList.add('hidden');
          var nextId = finalBalloonContinue.getAttribute('data-next-sec');
          if (nextId) {
            var target = document.getElementById(nextId);
            if (target) target.scrollIntoView({ behavior: DATA.reducedMotion ? 'auto' : 'smooth' });
          }
        });
      }

      if (finalBalloonReplay && finalBalloonModal) {
        finalBalloonReplay.addEventListener('click', function() {
          poppedBalloons = {};
          poppedCount = 0;
          updateBalloonCounter();
          if (balloonsMoreWrap) balloonsMoreWrap.classList.add('hidden');
          document.querySelectorAll('[data-balloon-id]').forEach(function(btn) {
            btn.classList.remove('hidden');
          });
          document.querySelectorAll('[data-nick-card]').forEach(function(card) {
            card.classList.add('hidden');
          });
          if (finalBalloonBtn) finalBalloonBtn.classList.remove('hidden');
          if (finalLoveReveal) finalLoveReveal.classList.add('hidden');
          finalBalloonModal.classList.add('hidden');
        });
      }

      document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
          if (noteModal) noteModal.classList.add('hidden');
          if (lbModal) lbModal.classList.add('hidden');
          if (finalBalloonModal) finalBalloonModal.classList.add('hidden');
        } else if (lbModal && !lbModal.classList.contains('hidden')) {
          if (e.key === 'ArrowRight') showLightbox(lbIdx + 1);
          if (e.key === 'ArrowLeft') showLightbox(lbIdx - 1);
        }
      });
    })();
  </script>
</body>
</html>`;
}
