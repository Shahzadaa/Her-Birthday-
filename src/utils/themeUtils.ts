import { DesignSettings } from '../types/birthday';

const RADIUS_MAP: Record<DesignSettings['borderRadius'], string> = {
  soft: '12px',
  classic: '20px',
  rounded: '28px',
};

const FONT_MAP: Record<string, string> = {
  'Playfair Display': '"Playfair Display", Georgia, serif',
  'Cormorant Garamond': '"Cormorant Garamond", Georgia, serif',
  Lora: '"Lora", Georgia, serif',
  'DM Sans': '"DM Sans", -apple-system, BlinkMacSystemFont, sans-serif',
  'Plus Jakarta Sans': '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif',
};

export function applyDesignToRoot(design: DesignSettings, targetEl?: HTMLElement | null): void {
  const root = targetEl ?? document.documentElement;
  root.style.setProperty('--bg-main', design.bgMain);
  root.style.setProperty('--pink-baby', design.pinkBaby);
  root.style.setProperty('--pink-blush', design.pinkBlush);
  root.style.setProperty('--pink-rose', design.pinkRose);
  root.style.setProperty('--pink-dusty', design.pinkDusty);
  root.style.setProperty('--pink-dark', design.pinkDark);
  root.style.setProperty('--text-main', design.textMain);
  root.style.setProperty('--text-secondary', design.textSecondary);
  root.style.setProperty('--card-bg', design.cardBg);
  root.style.setProperty('--font-heading', FONT_MAP[design.headingFont] ?? FONT_MAP['Playfair Display']);
  root.style.setProperty('--font-body', FONT_MAP[design.bodyFont] ?? FONT_MAP['DM Sans']);
  root.style.setProperty('--radius-card', RADIUS_MAP[design.borderRadius] ?? '20px');

  if (design.animationIntensity === 'reduced') {
    root.classList.add('reduced-motion');
  } else {
    root.classList.remove('reduced-motion');
  }
}

export function getDesignStyleVars(design: DesignSettings): React.CSSProperties {
  return {
    '--bg-main': design.bgMain,
    '--pink-baby': design.pinkBaby,
    '--pink-blush': design.pinkBlush,
    '--pink-rose': design.pinkRose,
    '--pink-dusty': design.pinkDusty,
    '--pink-dark': design.pinkDark,
    '--text-main': design.textMain,
    '--text-secondary': design.textSecondary,
    '--card-bg': design.cardBg,
    '--font-heading': FONT_MAP[design.headingFont] ?? FONT_MAP['Playfair Display'],
    '--font-body': FONT_MAP[design.bodyFont] ?? FONT_MAP['DM Sans'],
    '--radius-card': RADIUS_MAP[design.borderRadius] ?? '20px',
  } as React.CSSProperties;
}
