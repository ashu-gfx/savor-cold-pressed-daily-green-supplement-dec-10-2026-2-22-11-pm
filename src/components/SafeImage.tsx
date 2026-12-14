import React, { useState } from 'react';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackTitle?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
  ...rest
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackTitle || 'Savor imagery'}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#D8D3C9] via-[#C6C2B7] to-[#AEB4A9] text-[#2A2D2A] p-6 text-center ${className}`}
      >
        <span className="font-display text-xl font-semibold tracking-tight">Savor</span>
        {fallbackTitle && (
          <span className="mt-1 text-xs text-[#4A4E4A] max-w-[20ch]">{fallbackTitle}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      {...rest}
    />
  );
};
