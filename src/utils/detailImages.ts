const escapeXml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const svgDataUri = (svg: string) =>
  `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;

export const createDetailImage = ({
  title,
  subtitle,
  icon,
  from = '#fff5f7',
  to = '#f3d8de',
  accent = '#e57082',
}: {
  title: string;
  subtitle: string;
  icon: string;
  from?: string;
  to?: string;
  accent?: string;
}) =>
  svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" width="960" height="640" viewBox="0 0 960 640">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="${from}"/>
          <stop offset="1" stop-color="${to}"/>
        </linearGradient>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="18" stdDeviation="24" flood-color="#9b5964" flood-opacity="0.18"/>
        </filter>
      </defs>
      <rect width="960" height="640" rx="48" fill="url(#bg)"/>
      <circle cx="812" cy="110" r="118" fill="#ffffff" opacity="0.32"/>
      <circle cx="110" cy="520" r="150" fill="#ffffff" opacity="0.28"/>
      <rect x="112" y="112" width="736" height="416" rx="40" fill="#fffaf8" opacity="0.82" filter="url(#shadow)"/>
      <text x="480" y="278" text-anchor="middle" font-size="116" font-family="Apple Color Emoji, Segoe UI Emoji, sans-serif">${escapeXml(icon)}</text>
      <text x="480" y="382" text-anchor="middle" font-size="46" font-weight="700" font-family="Arial, Microsoft YaHei, sans-serif" fill="#2f2b2d">${escapeXml(title)}</text>
      <text x="480" y="430" text-anchor="middle" font-size="24" font-family="Arial, Microsoft YaHei, sans-serif" fill="#7c6d70">${escapeXml(subtitle)}</text>
      <rect x="356" y="468" width="248" height="8" rx="4" fill="${accent}" opacity="0.72"/>
    </svg>
  `);

export const createItemImage = (name: string, category: string, color = '#f6dfe4') =>
  createDetailImage({
    title: name,
    subtitle: category,
    icon: category.includes('鞋') ? '👟' : category.includes('包') ? '👜' : category.includes('下') ? '👖' : category.includes('裙') ? '👗' : '👚',
    from: '#fff8f5',
    to: color.startsWith('#') ? color : '#f2dce2',
  });
