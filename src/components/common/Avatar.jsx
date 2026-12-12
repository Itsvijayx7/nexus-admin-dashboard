import { useState } from 'react';
import { createAvatarDataUri } from '../../assets/visuals';
import { cn } from '../../utils/formatters';

const SIZE_CLASSES = {
  xs: 'h-6 w-6',
  sm: 'h-8 w-8',
  md: 'h-9 w-9',
  lg: 'h-11 w-11',
  xl: 'h-16 w-16',
};

export function Avatar({ src, name = 'User', size = 'md', className = '' }) {
  const [errored, setErrored] = useState(false);
  const resolvedSrc = !src || errored ? createAvatarDataUri(name, name) : src;

  return (
    <img
      src={resolvedSrc}
      alt={name}
      onError={() => setErrored(true)}
      className={cn(
        'shrink-0 rounded-full border border-border object-cover bg-bg-subtle',
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        className
      )}
    />
  );
}
