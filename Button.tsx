import React from 'react';
import { useAudio } from '../../context/AudioContext';

export type ButtonVariant = 'primary' | 'outline' | 'ghost';

const CUT = '[clip-path:polygon(0_0,100%_0,100%_70%,94%_100%,0_100%)]';

export function buttonVariants(variant: ButtonVariant = 'primary', className = ''): string {
  const base =
    'relative inline-flex select-none items-center justify-center gap-2 px-6 py-3 font-display text-sm font-semibold tracking-wide transition-all duration-200 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-glow disabled:pointer-events-none disabled:opacity-40';

  const variants: Record<ButtonVariant, string> = {
    primary: `bg-blue text-black ${CUT} hover:bg-blue-glow hover:shadow-glow active:scale-[0.98]`,
    outline: `border border-surfaceline text-paper ${CUT} hover:border-blue-glow hover:text-blue-glow active:scale-[0.98]`,
    ghost: 'text-muted hover:text-paper',
  };

  return `${base} ${variants[variant]} ${className}`;
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

/** Tombol standar SHENZZSTORE - otomatis membunyikan efek klik. */
export function Button({ variant = 'primary', className = '', onClick, children, ...props }: ButtonProps) {
  const { playClick } = useAudio();
  return (
    <button
      className={buttonVariants(variant, className)}
      onClick={(event) => {
        playClick();
        onClick?.(event);
      }}
      {...props}
    >
      {children}
    </button>
  );
}
