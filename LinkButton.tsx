import React from 'react';
import { Link, LinkProps } from 'react-router-dom';
import { useAudio } from '../../context/AudioContext';
import { buttonVariants, ButtonVariant } from './Button';

interface LinkButtonProps extends LinkProps {
  variant?: ButtonVariant;
}

/** Tombol navigasi (berbasis <Link>) dengan tampilan sama seperti <Button>. */
export function LinkButton({ variant = 'primary', className = '', onClick, children, ...props }: LinkButtonProps) {
  const { playClick } = useAudio();
  return (
    <Link
      className={buttonVariants(variant, className)}
      onClick={(event) => {
        playClick();
        onClick?.(event);
      }}
      {...props}
    >
      {children}
    </Link>
  );
}
