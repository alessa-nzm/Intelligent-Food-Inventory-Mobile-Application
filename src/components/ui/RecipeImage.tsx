import { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';

interface RecipeImageProps {
  src?: string;
  alt: string;
  title: string;
  cuisine: string;
  fallbackTone?: 'sage' | 'beige';
  className?: string;
}

export function RecipeImage({
  src,
  alt,
  title,
  cuisine,
  fallbackTone = 'sage',
  className = 'aspect-[4/3] w-full',
}: RecipeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (src && !hasError) {
    return (
      <div className={`relative overflow-hidden bg-beige-light ${className}`}>
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setHasError(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  const isSage = fallbackTone === 'sage';

  return (
    <div
      className={`relative overflow-hidden flex flex-col items-center justify-center p-5 text-center ${
        isSage
          ? 'bg-gradient-to-br from-[#E4ECE4] via-[#EFF4EE] to-[#D4E2D4] text-forest'
          : 'bg-gradient-to-br from-[#F3ECE0] via-[#FAF6EE] to-[#E5D7BF] text-[#4E422C]'
      } ${className}`}
      role="img"
      aria-label={alt}
    >
      <svg
        className="pointer-events-none absolute -bottom-6 -right-6 h-32 w-32 opacity-20"
        viewBox="0 0 120 120"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="60" cy="60" r="46" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="60" cy="60" r="32" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" />
        <path
          d="M60 18C68 38 68 82 60 102C52 82 52 38 60 18Z"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
      <div
        className={`mb-2.5 flex h-11 w-11 items-center justify-center rounded-2xl ${
          isSage ? 'bg-white/75 text-forest' : 'bg-white/75 text-[#6A5736]'
        }`}
      >
        <UtensilsCrossed className="h-5 w-5" />
      </div>
      <span className="text-xs font-medium opacity-80">{cuisine}</span>
      <span className="mt-1 text-sm font-semibold leading-snug max-w-[16ch]">{title}</span>
    </div>
  );
}
