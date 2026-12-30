export function isScsImage(value) {
    if (!URL.canParse(value)) return false;
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password) return false;
    if (!/\.(?:jpe?g|png|gif|webp|avif|bmp)$/i.test(url.pathname)) return false;
    if (url.hostname === 'blogger.googleusercontent.com' || url.hostname.endsWith('.bp.blogspot.com')) return true;
    if (['yean.img.goodnightan.com', 'img.yean.team'].includes(url.hostname) && url.pathname.startsWith('/news/')) return true;
    return /\/[a-f0-9]{64}\.[a-z]+$/i.test(url.pathname);
}
