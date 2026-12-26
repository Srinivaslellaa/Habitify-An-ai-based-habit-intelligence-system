/**
 * Card Component
 * Reusable card component for content containers
 */

import { HTMLAttributes, forwardRef } from 'react';
import { clsx } from 'clsx';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'outlined' | 'elevated' | 'flat';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hoverable?: boolean;
  clickable?: boolean;
  onClick?: () => void;
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      className,
      variant = 'default',
      padding = 'md',
      hoverable = false,
      clickable = false,
      onClick,
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles = 'rounded-2xl transition-all duration-200 backdrop-blur-xl';
    
    const variants = {
      default: 'bg-white/80 dark:bg-slate-900/75 border border-slate-200/80 dark:border-white/10 shadow-sm',
      outlined: 'bg-white/75 dark:bg-slate-900/70 border border-slate-200 dark:border-white/10',
      elevated: 'bg-white/85 dark:bg-slate-900/80 border border-slate-200/80 dark:border-white/10 shadow-xl',
      flat: 'bg-slate-100/70 dark:bg-slate-900/50'
    };
    
    const paddings = {
      none: '',
      sm: 'p-4',
      md: 'p-6',
      lg: 'p-8'
    };

    const hoverStyles = hoverable
      ? 'hover:shadow-lg hover:-translate-y-1 cursor-pointer'
      : '';
    
    const clickStyles = clickable
      ? 'active:scale-95 cursor-pointer'
      : '';

    return (
      <div
        ref={ref}
        className={clsx(
          baseStyles,
          variants[variant],
          paddings[padding],
          hoverStyles,
          clickStyles,
          onClick && 'cursor-pointer',
          className
        )}
        onClick={onClick}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

export default Card;
