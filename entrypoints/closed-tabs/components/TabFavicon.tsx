import { memo, useState } from 'react';

type TabFaviconProps = {
  url: string;
  size?: 16 | 32;
};

/** 站点图标：走 Chrome 的 _favicon 接口，取不到时退化成小圆点 */
export const TabFavicon = memo(function TabFavicon({ url, size = 16 }: TabFaviconProps) {
  const [failed, setFailed] = useState(false);

  if (!url || failed) return <span className="tab-favicon tab-favicon-empty" aria-hidden="true" />;

  // _favicon 是 Chrome 的内置接口，不在 WXT 生成的 PublicPath 类型里
  const getUrl = browser.runtime.getURL as (path: string) => string;
  const src = getUrl(`/_favicon/?pageUrl=${encodeURIComponent(url)}&size=${size}`);

  return (
    <img
      className="tab-favicon"
      src={src}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
});
