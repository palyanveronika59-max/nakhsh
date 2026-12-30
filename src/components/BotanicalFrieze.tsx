export function BotanicalFrieze({
  variant = 'dark-glass',
  count = 14,
}: {
  variant?: 'burgundy-on-cream' | 'cream-on-burgundy' | 'dark-glass';
  count?: number;
}) {
  const isBurgundyOnCream = variant === 'burgundy-on-cream';
  const isDarkGlass = variant === 'dark-glass';
  const color = isBurgundyOnCream ? '#68111B' : isDarkGlass ? '#EFE4CE' : '#EFE6D5';

  return (
    <div
      aria-hidden="true"
      className={`w-full overflow-hidden py-2 sm:py-2.5 border-y ${
        isBurgundyOnCream
          ? 'bg-[#EDE3D2] border-[#68111B]/20'
          : isDarkGlass
            ? 'bg-[#2C080E]/55 border-[#EFE4CE]/12 opacity-80'
            : 'bg-[#68111B] border-[#EFE6D5]/20'
      }`}
    >
      <div className="flex items-center justify-center gap-3 sm:gap-5 px-2 select-none">
        {Array.from({ length: count }, (_, idx) => (
          <svg
            key={idx}
            viewBox="0 0 36 44"
            fill="none"
            className="w-5 h-6 sm:w-7 sm:h-8 shrink-0"
          >
            {/* Central Armenian floral/carpet tulip crest */}
            <path
              d="M18 4 C14 9 13 15 18 20 C23 15 22 9 18 4 Z"
              fill={color}
            />
            <path
              d="M18 20 C12 17 7 19 6 24 C10 26 14 25 18 21 Z"
              fill={color}
            />
            <path
              d="M18 20 C24 17 29 19 30 24 C26 26 22 25 18 21 Z"
              fill={color}
            />
            <path
              d="M18 21 C11 23 8 29 10 33 C13 33 16 30 18 24 Z"
              fill={color}
              fillOpacity="0.88"
            />
            <path
              d="M18 21 C25 23 28 29 26 33 C23 33 20 30 18 24 Z"
              fill={color}
              fillOpacity="0.88"
            />
            <rect x="16.8" y="23" width="2.4" height="14" fill={color} />
            <path
              d="M11 37 H25 L22 41 H14 Z"
              fill={color}
            />
            <circle cx="9" cy="14" r="1.6" fill={color} />
            <circle cx="27" cy="14" r="1.6" fill={color} />
          </svg>
        ))}
      </div>
    </div>
  );
}

export function BotanicalCrest({ className = 'w-12 h-12' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path d="M32 6 C26 14 25 23 32 30 C39 23 38 14 32 6 Z" fill="currentColor" />
      <path d="M32 29 C21 24 13 27 10 34 C17 37 25 35 32 30 Z" fill="currentColor" />
      <path d="M32 29 C43 24 51 27 54 34 C47 37 39 35 32 30 Z" fill="currentColor" />
      <path d="M32 31 C20 34 15 43 18 49 C23 48 28 43 32 35 Z" fill="currentColor" fillOpacity="0.9" />
      <path d="M32 31 C44 34 49 43 46 49 C41 48 36 43 32 35 Z" fill="currentColor" fillOpacity="0.9" />
      <rect x="30" y="32" width="4" height="22" fill="currentColor" />
      <path d="M21 53 H43 L38 59 H26 Z" fill="currentColor" />
      <circle cx="17" cy="19" r="2.6" fill="currentColor" />
      <circle cx="47" cy="19" r="2.6" fill="currentColor" />
      <circle cx="13" cy="43" r="2" fill="currentColor" />
      <circle cx="51" cy="43" r="2" fill="currentColor" />
    </svg>
  );
}
