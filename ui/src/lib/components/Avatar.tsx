import { useState, type ReactNode } from "react";

export type AvatarSize = "sm" | "md" | "lg";

export interface AvatarProps {
  src?: string;
  alt: string;
  initials: string;
  size?: AvatarSize;
  className?: string;
}

export function Avatar({
  src,
  alt,
  initials,
  size = "md",
  className = ""
}: AvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <span
      className={`gui-avatar gui-avatar--${size} ${className}`.trim()}
      role="img"
      aria-label={alt}
    >
      {src && !imgFailed ? (
        <img src={src} alt={alt} onError={() => setImgFailed(true)} />
      ) : (
        <span>{initials}</span>
      )}
    </span>
  );
}

export interface AvatarGroupProps {
  items: Array<{ src?: string; alt: string; initials: string }>;
  max?: number;
  size?: AvatarSize;
  extra?: ReactNode;
}

export function AvatarGroup({ items, max = 3, size = "md" }: AvatarGroupProps) {
  const visible = items.slice(0, max);
  const overflow = items.length - visible.length;

  return (
    <div className="gui-avatar-group">
      {visible.map((item, idx) => (
        <Avatar
          key={`${item.initials}-${idx}`}
          src={item.src}
          alt={item.alt}
          initials={item.initials}
          size={size}
        />
      ))}
      {overflow > 0 && (
        <span
          className={`gui-avatar gui-avatar--${size}`}
          aria-label={`${overflow} more`}
        >
          +{overflow}
        </span>
      )}
    </div>
  );
}
