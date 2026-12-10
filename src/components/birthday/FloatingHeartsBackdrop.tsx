import React from 'react';
import { DesignSettings } from '../../types/birthday';

interface FloatingHeartsBackdropProps {
  intensity: DesignSettings['animationIntensity'];
}

const PARTICLES = [
  { left: '8%', top: '18%', delay: '0s', duration: '6.5s', size: 14, type: 'heart' },
  { left: '88%', top: '14%', delay: '1.2s', duration: '7.2s', size: 12, type: 'flower' },
  { left: '16%', top: '68%', delay: '2.1s', duration: '6.8s', size: 11, type: 'sparkle' },
  { left: '82%', top: '62%', delay: '0.7s', duration: '7.5s', size: 15, type: 'heart' },
  { left: '48%', top: '12%', delay: '1.8s', duration: '8s', size: 10, type: 'sparkle' },
  { left: '28%', top: '82%', delay: '2.8s', duration: '7s', size: 13, type: 'flower' },
  { left: '72%', top: '84%', delay: '0.4s', duration: '6.4s', size: 12, type: 'heart' },
];

export const FloatingHeartsBackdrop: React.FC<FloatingHeartsBackdropProps> = ({
  intensity,
}) => {
  if (intensity === 'reduced') return null;

  const visibleParticles = intensity === 'expressive' ? PARTICLES : PARTICLES.slice(0, 5);

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      aria-hidden="true"
    >
      {visibleParticles.map((p, idx) => (
        <div
          key={idx}
          className="absolute animate-float-gentle"
          style={{
            left: p.left,
            top: p.top,
            animationDelay: p.delay,
            animationDuration: p.duration,
            opacity: 0.35,
            color: 'var(--pink-dusty)',
          }}
        >
          {p.type === 'heart' && (
            <svg width={p.size} height={p.size} viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          )}
          {p.type === 'flower' && (
            <svg width={p.size} height={p.size} viewBox="0 0 24 24" fill="currentColor">
              <circle cx="12" cy="6" r="3" />
              <circle cx="17.5" cy="10" r="3" />
              <circle cx="15.5" cy="16.5" r="3" />
              <circle cx="8.5" cy="16.5" r="3" />
              <circle cx="6.5" cy="10" r="3" />
              <circle cx="12" cy="12" r="2.2" fill="#FFFFFF" />
            </svg>
          )}
          {p.type === 'sparkle' && (
            <svg width={p.size} height={p.size} viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L14 9.5L21.5 11.5L14 13.5L12 21L10 13.5L2.5 11.5L10 9.5L12 2Z" />
            </svg>
          )}
        </div>
      ))}
    </div>
  );
};
