import { memo, type ReactNode } from 'react';

export type IconName =
  | 'history'
  | 'star'
  | 'gear'
  | 'pencil'
  | 'arrowRight'
  | 'close'
  | 'check'
  | 'layers'
  | 'search'
  | 'inbox'
  | 'external'
  | 'trash'
  | 'spinner';

type IconProps = {
  name: IconName;
  /** 视觉尺寸（px），默认 16；44px 触控区由外层控制 */
  size?: number;
  /** 实心填充（用于星标选中态） */
  filled?: boolean;
  className?: string;
};

const PATHS: Record<IconName, ReactNode> = {
  history: (
    <>
      <path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1" />
      <path d="M3.2 4.6v4.6h4.6" />
      <path d="M12 8.4V12l2.9 1.8" />
    </>
  ),
  star: (
    <path d="M12 3.7l2.66 5.39 5.95.86-4.3 4.2 1.02 5.93L12 17.28l-5.33 2.8 1.02-5.93-4.3-4.2 5.95-.86z" />
  ),
  gear: (
    <>
      <circle cx="12" cy="12" r="3.1" />
      <path d="M19.4 14.6a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.11-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.5 14.6a1.7 1.7 0 0 0-1.56-1.03H2.8a2 2 0 1 1 0-4h.14A1.7 1.7 0 0 0 4.5 8.5a1.7 1.7 0 0 0-.34-1.87l-.06-.06A2 2 0 1 1 6.93 3.7l.06.06a1.7 1.7 0 0 0 1.87.34" />
      <path d="M14.9 2.9a1.7 1.7 0 0 1 1.7 1.5 1.7 1.7 0 0 0 2.9 1l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87 1.7 1.7 0 0 0 1.56 1.03h.1a2 2 0 1 1 0 4h-.1" />
    </>
  ),
  pencil: (
    <>
      <path d="M12.5 19.5H21" />
      <path d="M16.6 3.4a2.1 2.1 0 0 1 3 3L7.3 18.7l-4 1 1-4z" />
    </>
  ),
  arrowRight: (
    <>
      <path d="M4.5 12h14" />
      <path d="m13 6.5 5.5 5.5L13 17.5" />
    </>
  ),
  close: (
    <>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </>
  ),
  check: <path d="m20 6.5-10.5 10.5L5 12.5" />,
  layers: (
    <>
      <path d="m12 3.5 8.5 4.7-8.5 4.7L3.5 8.2z" />
      <path d="m3.5 13 8.5 4.7 8.5-4.7" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.8" />
      <path d="m20 20-4.2-4.2" />
    </>
  ),
  inbox: (
    <>
      <path d="M4.5 13.5h4l1.3 2.5h4.4l1.3-2.5h4" />
      <path d="M6.2 5h11.6l2.7 8.2v4.3a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5v-4.3z" />
    </>
  ),
  external: (
    <>
      <path d="M14 4h6v6" />
      <path d="M20 4l-8.5 8.5" />
      <path d="M19 14.5V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h4.5" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16" />
      <path d="M9.6 7V5.3A1.3 1.3 0 0 1 10.9 4h2.2a1.3 1.3 0 0 1 1.3 1.3V7" />
      <path d="M6.6 7l.9 11.9A1.7 1.7 0 0 0 9.2 20.5h5.6a1.7 1.7 0 0 0 1.7-1.6L17.4 7" />
      <path d="M10.4 11v5.6" />
      <path d="M13.6 11v5.6" />
    </>
  ),
  spinner: <path d="M12 3.2a8.8 8.8 0 1 0 8.8 8.8" />,
};

/** 统一的线性图标：1.6 描边、currentColor，装饰性默认 aria-hidden */
export const Icon = memo(function Icon({
  name,
  size = 16,
  filled = false,
  className = '',
}: IconProps) {
  const isStar = name === 'star';

  return (
    <svg
      className={`icon ${name === 'spinner' ? 'icon-spin' : ''} ${className}`.trim()}
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={isStar && filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  );
});
