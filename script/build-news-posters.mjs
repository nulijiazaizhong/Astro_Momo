import { mkdir, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import QRCode from 'qrcode';
import sharp from 'sharp';
import { ProxyAgent } from 'undici';
import { Resvg } from '@resvg/resvg-js';

const proxyURL = process.env.HTTPS_PROXY || process.env.https_proxy || process.env.HTTP_PROXY || process.env.http_proxy;
const proxyAgent = proxyURL ? new ProxyAgent(proxyURL) : undefined;
const posterFont = {
    fontFiles: [
        path.resolve('src/assets/fonts/poster-regular.otf'),
        path.resolve('src/assets/fonts/poster-bold.otf'),
    ],
    loadSystemFonts: false,
    defaultFontFamily: 'Noto Sans CJK SC',
};
const WIDTH = 1080;
const PADDING = 64;
const TEXT_WIDTH = WIDTH - PADDING * 2;
const blogDir = path.resolve('src/content/blog');
const outputDir = path.resolve('dist/share');
const configSource = await readFile(path.resolve('src/config.ts'), 'utf8');
const siteTitle = configValue(configSource, 'title') || '夜安车队';
const rootSiteUrl = (configValue(configSource, 'rootSiteUrl') || 'https://blog.yean.team').replace(/\/+$/, '');
const profileName = /name:\s*"([^"]+)"/.exec(configSource.split('export const profileConfig')[1] || '')?.[1] || siteTitle;

await mkdir(outputDir, { recursive: true });
const entries = await readdir(blogDir, { withFileTypes: true });
for (const entry of entries) {
    if (!entry.isDirectory() || !/^[a-z0-9-]+$/.test(entry.name)) continue;
    const slug = entry.name;
    let source;
    try {
        source = await readFile(path.join(blogDir, slug, 'zh-cn.md'), 'utf8');
    } catch {
        continue;
    }
    const frontmatter = readFrontmatter(source);
    if (!frontmatter) continue;
    const cover = await loadImage(frontmatter.image, 1080, 480);
    const avatar = await loadLocalAvatar();
    const qrCode = await QRCode.toBuffer(`${rootSiteUrl}/blog/${slug}/`, {
        width: 150,
        margin: 0,
        color: { dark: '#17191cff', light: '#ffffffff' },
    });
    const svg = posterSVG({ ...frontmatter, slug, cover, avatar, qrCode });
    const rendered = new Resvg(svg, { font: posterFont }).render().asPng();
    await sharp(rendered).png({ compressionLevel: 9, palette: true, quality: 90 }).toFile(path.join(outputDir, `${slug}.png`));
    console.log(`分享海报：/share/${slug}.png`);
}

function configValue(source, key) {
    return new RegExp(`${key}:\\s*"([^"]+)"`).exec(source)?.[1];
}

function readFrontmatter(source) {
    const block = /^---\n([\s\S]*?)\n---/.exec(source)?.[1];
    if (!block) return null;
    try {
        const result = {};
        for (const key of ['title', 'pubDate', 'description', 'image']) {
            const value = new RegExp(`^${key}: (.+)$`, 'm').exec(block)?.[1];
            result[key] = value ? JSON.parse(value) : '';
        }
        return result;
    } catch {
        return null;
    }
}

async function loadImage(url, width, height) {
    if (!url || !['http:', 'https:'].includes(new URL(url).protocol)) return null;
    try {
        const response = await fetch(url, { signal: AbortSignal.timeout(10_000), ...(proxyAgent ? { dispatcher: proxyAgent } : {}) });
        if (!response.ok || !(response.headers.get('content-type') || '').startsWith('image/')) return null;
        if (Number(response.headers.get('content-length')) > 15 * 1024 * 1024) return null;
        const input = Buffer.from(await response.arrayBuffer());
        if (input.length > 15 * 1024 * 1024) return null;
        return await sharp(input).resize(width, height, { fit: 'cover' }).png().toBuffer();
    } catch {
        return null;
    }
}

async function loadLocalAvatar() {
    try {
        return await sharp(path.resolve('src/assets/Motues.jpg')).resize(128, 128, { fit: 'cover' }).png().toBuffer();
    } catch {
        return null;
    }
}

function posterSVG({ title, description, pubDate, slug, cover, avatar, qrCode }) {
    const titleLines = wrapText(title, 56, TEXT_WIDTH, 3);
    const descriptionLines = wrapText(description, 30, TEXT_WIDTH, 5);
    const headerHeight = cover ? 480 : 240;
    const titleTop = headerHeight + 54;
    const descriptionTop = titleTop + titleLines.length * 70 + 24;
    const footerY = descriptionTop + descriptionLines.length * 42 + 40;
    const height = footerY + 218;
    const date = new Date(pubDate);
    const day = Number.isFinite(date.getTime()) ? String(date.getUTCDate()).padStart(2, '0') : '';
    const month = Number.isFinite(date.getTime())
        ? date.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }).toUpperCase()
        : '';
    const titleSVG = titleLines.map((line, index) =>
        `<text x="${PADDING}" y="${titleTop + index * 70 + 56}" class="title">${escapeXML(line)}</text>`).join('');
    const descriptionSVG = descriptionLines.map((line, index) =>
        `<text x="${PADDING}" y="${descriptionTop + index * 42 + 30}" class="description">${escapeXML(line)}</text>`).join('');
    const coverSVG = cover
        ? `<image href="${dataURI(cover)}" x="0" y="0" width="1080" height="480" preserveAspectRatio="xMidYMid slice"/>`
        : '<rect width="1080" height="240" fill="url(#headerGradient)"/>';
    const avatarSVG = avatar
        ? `<image href="${dataURI(avatar)}" x="64" y="${footerY + 46}" width="96" height="96" clip-path="url(#avatarClip)"/>`
        : `<circle cx="112" cy="${footerY + 94}" r="48" fill="#dce5ec"/><text x="112" y="${footerY + 105}" text-anchor="middle" class="avatarText">${escapeXML(profileName.slice(0, 1))}</text>`;

    return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="${height}" viewBox="0 0 1080 ${height}">
<defs>
  <linearGradient id="headerGradient" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#334b60"/><stop offset="1" stop-color="#8098aa"/></linearGradient>
  <clipPath id="avatarClip"><circle cx="112" cy="${footerY + 94}" r="48"/></clipPath>
  <style>
    .title { font-family: 'Noto Sans CJK SC', 'Microsoft YaHei', sans-serif; font-size: 56px; font-weight: 700; fill: #17191c; }
    .description { font-family: 'Noto Sans CJK SC', 'Microsoft YaHei', sans-serif; font-size: 30px; fill: #555b63; }
    .small { font-family: 'Noto Sans CJK SC', 'Microsoft YaHei', sans-serif; font-size: 22px; fill: #747b83; }
    .site { font-family: 'Noto Sans CJK SC', 'Microsoft YaHei', sans-serif; font-size: 28px; font-weight: 600; fill: #263846; }
    .dateDay { font-family: sans-serif; font-size: 48px; font-weight: 700; fill: white; }
    .dateMonth { font-family: sans-serif; font-size: 17px; fill: white; }
    .avatarText { font-family: 'Noto Sans CJK SC', sans-serif; font-size: 40px; fill: #40566b; }
  </style>
</defs>
<rect width="1080" height="${height}" fill="#ffffff"/>
${coverSVG}
<rect x="64" y="${headerHeight - 122}" width="108" height="98" rx="8" fill="#40566b" opacity="0.94"/>
<text x="80" y="${headerHeight - 66}" class="dateDay">${day}</text>
<text x="81" y="${headerHeight - 39}" class="dateMonth">${month}</text>
${titleSVG}
${descriptionSVG}
<line x1="64" y1="${footerY}" x2="1016" y2="${footerY}" stroke="#e5e8eb"/>
${avatarSVG}
<text x="180" y="${footerY + 64}" class="small">作者</text>
<text x="180" y="${footerY + 108}" class="site">${escapeXML(profileName)}</text>
<text x="180" y="${footerY + 153}" class="small">${escapeXML(siteTitle)}</text>
<text x="941" y="${footerY + 38}" text-anchor="middle" class="small">扫码阅读文章</text>
<image href="${dataURI(qrCode)}" x="866" y="${footerY + 52}" width="150" height="150"/>
</svg>`;
}

function wrapText(value, fontSize, maxWidth, maxLines) {
    const text = String(value || '').replace(/\s+/g, ' ').trim();
    if (!text) return [];
    const words = typeof Intl.Segmenter === 'function'
        ? Array.from(new Intl.Segmenter('zh-CN', { granularity: 'word' }).segment(text), (part) => part.segment)
        : text.split(/(\s+)/);
    const tokens = words.flatMap((token) => {
        if (textWidth(token, fontSize) <= maxWidth) return [token];
        const parts = [];
        let part = '';
        for (const char of Array.from(token)) {
            if (part && textWidth(part + char, fontSize) > maxWidth) {
                parts.push(part);
                part = '';
            }
            part += char;
        }
        if (part) parts.push(part);
        return parts;
    });
    const lines = [];
    let line = '';
    let truncated = false;
    for (const token of tokens) {
        if (textWidth(line + token, fontSize) <= maxWidth) {
            line += token;
            continue;
        }
        if (line) lines.push(line.trimEnd());
        line = token.trimStart();
        if (lines.length === maxLines) {
            truncated = true;
            break;
        }
    }
    if (line && lines.length < maxLines) lines.push(line.trimEnd());
    else if (line) truncated = true;
    if (truncated && lines.length) {
        let last = lines[lines.length - 1].trimEnd();
        const suffix = /(?:…|\.{3})$/u.test(last) ? '' : '…';
        while (last && textWidth(`${last}${suffix}`, fontSize) > maxWidth) last = Array.from(last).slice(0, -1).join('');
        lines[lines.length - 1] = `${last.trimEnd()}${suffix}`;
    }
    return lines;
}

function textWidth(value, fontSize) {
    return Array.from(value).reduce((width, char) => {
        const code = char.codePointAt(0);
        const wide = code >= 0x1100 && (code <= 0x115f || code >= 0x2e80);
        return width + fontSize * (wide ? 1 : 0.55);
    }, 0);
}

function dataURI(buffer) {
    return `data:image/png;base64,${buffer.toString('base64')}`;
}

function escapeXML(value) {
    return String(value).replace(/[<>&"']/g, (char) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[char]);
}
