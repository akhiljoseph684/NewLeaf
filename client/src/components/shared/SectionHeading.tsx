import React from 'react';
import { cn } from '@/lib/utils';

interface SectionHeadingProps {
  badge?: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center' | 'right';
  className?: string;
  light?: boolean;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  badge,
  title,
  subtitle,
  align = 'center',
  className,
  light = false,
}) => {
  const alignmentClasses = {
    left: 'text-left items-start',
    center: 'text-center items-center mx-auto',
    right: 'text-right items-end ml-auto',
  };

  return (
    <div className={cn('flex flex-col max-w-3xl mb-12', alignmentClasses[align], className)}>
      {badge && (
        <span
          className={cn(
            'text-xs uppercase tracking-[0.25em] font-medium mb-3 px-3 py-1 rounded-full inline-block',
            light
              ? 'bg-cream/10 text-cream border border-cream/20'
              : 'bg-terracotta/10 text-terracotta border border-terracotta/20'
          )}
        >
          {badge}
        </span>
      )}
      <h2
        className={cn(
          'font-serif text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight leading-[1.2] mb-4',
          light ? 'text-white' : 'text-charcoal'
        )}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={cn(
            'text-base sm:text-lg font-normal leading-relaxed',
            light ? 'text-cream/80' : 'text-mutedTaupe'
          )}
        >
          {subtitle}
        </p>
      )}
      <div
        className={cn(
          'h-[2px] w-12 mt-4',
          light ? 'bg-terracotta' : 'bg-terracotta',
          align === 'center' ? 'mx-auto' : ''
        )}
      />
    </div>
  );
};

