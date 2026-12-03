interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'h-7 w-7' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <g transform="rotate(-18 18 18)">
        {/* Top strap lug */}
        <path
          d="M12.2 8.2C13.6 5.3 15.6 4 18 4C20.4 4 22.4 5.3 23.8 8.2C22 7.4 20.1 7 18 7C15.9 7 14 7.4 12.2 8.2Z"
          fill="#D4A62A"
        />
        {/* Bottom strap lug */}
        <path
          d="M12.2 27.8C13.6 30.7 15.6 32 18 32C20.4 32 22.4 30.7 23.8 27.8C22 28.6 20.1 29 18 29C15.9 29 14 28.6 12.2 27.8Z"
          fill="#D4A62A"
        />
        {/* Watch case */}
        <circle cx="18" cy="18" r="9.6" fill="#D4A62A" />
        {/* Watch hands */}
        <path
          d="M18 12.6V18.2L21.4 20.4"
          stroke="#FFFFFF"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}
