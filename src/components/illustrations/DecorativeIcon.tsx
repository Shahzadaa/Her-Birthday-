import React from 'react';
import {
  Compass,
  Flower2,
  Heart,
  Ribbon,
  Sparkles,
  Star,
} from 'lucide-react';
import { DecorativeIconName } from '../../types/birthday';

interface DecorativeIconProps {
  name: DecorativeIconName;
  className?: string;
  size?: number;
}

export const DecorativeIcon: React.FC<DecorativeIconProps> = ({
  name,
  className = '',
  size = 18,
}) => {
  switch (name) {
    case 'flower':
      return <Flower2 size={size} className={className} aria-hidden="true" />;
    case 'sparkle':
      return <Sparkles size={size} className={className} aria-hidden="true" />;
    case 'star':
      return <Star size={size} className={className} aria-hidden="true" />;
    case 'ribbon':
      return <Ribbon size={size} className={className} aria-hidden="true" />;
    case 'compass':
      return <Compass size={size} className={className} aria-hidden="true" />;
    case 'butterfly':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M12 12c-2.5-4.5-7-6-8.5-3.5C2 11 4.5 14 8 14c-2.5 1-3.5 3.5-1.5 5 2 1.5 5-1 5.5-5" />
          <path d="M12 12c2.5-4.5 7-6 8.5-3.5C22 11 19.5 14 16 14c2.5 1 3.5 3.5 1.5 5-2 1.5-5-1-5.5-5" />
          <path d="M12 7v11" />
          <path d="M10.5 5.5L12 7l1.5-1.5" />
        </svg>
      );
    case 'heart':
    default:
      return <Heart size={size} className={className} aria-hidden="true" />;
  }
};
