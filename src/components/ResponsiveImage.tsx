import {useState} from 'react';
import {ImageOff} from 'lucide-react';

interface ResponsiveImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'eager' | 'lazy';
}

export function ResponsiveImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  loading = 'lazy',
}: ResponsiveImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#e9ece9] via-[#f1f2ef] to-[#dfe5e1] p-6 text-center text-ink-secondary ${className}`}
      >
        <ImageOff className="h-6 w-6 opacity-60" aria-hidden="true" />
        <p className="max-w-xs text-xs font-medium tracking-normal text-ink-secondary">
          {fallbackLabel ?? alt}
        </p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
