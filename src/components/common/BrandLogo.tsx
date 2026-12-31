import React from 'react';
import { APP_ICON_PATH } from '../../constants/branding';

interface BrandLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number;
  showText?: boolean;
  textClassName?: string;
  subtitle?: string;
  badge?: string;
  className?: string;
  imgClassName?: string;
  alt?: string;
}

const SIZE_MAP = {
  xs: 'w-6 h-6 rounded-md',
  sm: 'w-8 h-8 rounded-lg',
  md: 'w-9 h-9 rounded-xl',
  lg: 'w-12 h-12 rounded-2xl',
  xl: 'w-16 h-16 rounded-2xl',
};

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showText = false,
  textClassName = '',
  subtitle,
  badge,
  className = '',
  imgClassName = '',
  alt,
}) => {
  const sizeClasses = typeof size === 'string' ? SIZE_MAP[size] : '';
  const inlineSize = typeof size === 'number' ? { width: `${size}px`, height: `${size}px` } : undefined;

  // Accessibility: if text is shown nearby, use empty alt text to avoid repetitive screen reader announcements
  const effectiveAlt = alt !== undefined ? alt : showText ? '' : 'Academic Hub AI logo';

  const imageElement = (
    <img
      src={APP_ICON_PATH}
      alt={effectiveAlt}
      style={inlineSize}
      className={`shrink-0 object-contain aspect-square shadow-xs ${sizeClasses} ${imgClassName}`}
      loading="eager"
      decoding="async"
    />
  );

  if (!showText) {
    return imageElement;
  }

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {imageElement}
      <div className="flex flex-col text-left">
        <div className="flex items-center gap-1.5">
          <span className={`font-bold tracking-tight text-slate-900 dark:text-white ${textClassName || 'text-base'}`}>
            Academic Hub AI
          </span>
          {badge && (
            <span className="text-[10px] uppercase font-semibold px-1.5 py-0.5 bg-emerald-900/70 text-emerald-300 rounded border border-emerald-700/50">
              {badge}
            </span>
          )}
        </div>
        {subtitle && (
          <p className="text-[11px] text-slate-400 font-normal leading-none mt-0.5">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
};
