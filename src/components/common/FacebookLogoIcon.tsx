interface FacebookLogoIconProps {
  className?: string;
  variant?: 'badge' | 'mark';
}

export function FacebookLogoIcon({
  className = 'w-4 h-4',
  variant = 'badge',
}: FacebookLogoIconProps) {
  if (variant === 'mark') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M14.2 13.5H16.6L17.4 9.8H14.2V7.9C14.2 6.7 14.7 6.1 16.1 6.1H17.5V2.9C17.1 2.8 15.9 2.7 14.7 2.7C11.7 2.7 10.1 4.4 10.1 7.6V9.8H7.2V13.5H10.1V21.3H14.2V13.5Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="20"
        height="20"
        rx="5.5"
        stroke="currentColor"
        strokeWidth="1.65"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path
        d="M13.85 13.1H15.95L16.65 9.95H13.85V8.35C13.85 7.35 14.25 6.85 15.45 6.85H16.7V4.1C16.3 4.02 15.35 3.95 14.3 3.95C11.75 3.95 10.35 5.42 10.35 8.12V9.95H7.85V13.1H10.35V21.25H13.85V13.1Z"
        fill="currentColor"
      />
    </svg>
  );
}
