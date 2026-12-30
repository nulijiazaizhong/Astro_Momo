import { parseFragment } from 'parse5';
import { isScsImage } from './scs-image.mjs';

const skippedTags = new Set(['script', 'style', 'object', 'embed', 'form', 'input', 'button', 'svg', 'math', 'noscript', 'template']);

export function htmlToMarkdown(html, source) {
    if (!html || !html.trim()) return '';
    return normalizeMarkdown(renderChildren(parseFragment(html), source));
}

function renderNode(node, source) {
    const children = () => renderChildren(node, source);
    if (node.nodeName === '#text') return escapeMarkdown(node.value.replace(/\s+/gu, ' '));
    if (!node.tagName || skippedTags.has(node.tagName)) return '';

    switch (node.tagName) {
        case 'p':
        case 'div':
        case 'figure':
            return block(children());
        case 'h1':
        case 'h2':
        case 'h3':
        case 'h4':
        case 'h5':
        case 'h6':
            return block(`${'#'.repeat(Number(node.tagName[1]))} ${children().trim()}`);
        case 'br':
            return '\\\n';
        case 'hr':
            return block('---');
        case 'strong':
        case 'b':
            return `**${children()}**`;
        case 'em':
        case 'i':
            return `*${children()}*`;
        case 'u':
        case 's':
            return children();
        case 'a':
            return renderLink(node, source);
        case 'img':
            return renderImage(node);
        case 'iframe': {
            const src = attribute(node, 'src');
            const id = youtubeVideoID(src);
            if (id) return `::youtube{id="${id}"}`;
            const appId = steamWidgetAppID(src);
            return appId ? `::steam{appid="${appId}"}` : '';
        }
        case 'code':
            return node.parentNode?.tagName === 'pre' ? '' : inlineCode(textContent(node));
        case 'pre':
            return block(codeBlock(textContent(node)));
        case 'blockquote':
            return block(children().trim().split('\n').map((line) => `> ${line}`).join('\n'));
        case 'ul':
        case 'ol':
            return block(renderList(node, source).trim());
        case 'table':
            return block(renderTable(node, source));
        case 'figcaption':
            return block(`*${children().trim()}*`);
        default:
            return children();
    }
}

function renderChildren(node, source) {
    return (node.childNodes || []).map((child) => renderNode(child, source)).join('');
}

function block(value) {
    const trimmed = value.trim();
    return trimmed ? `\n\n${trimmed}\n\n` : '';
}

function renderLink(node, source) {
    const content = (node.childNodes || []).filter((child) => child.nodeName !== '#text' || child.value.trim());
    const href = safeURL(attribute(node, 'href'));
    if (content.length === 1 && content[0].tagName === 'img') {
        const image = renderImage(content[0]);
        return image && source === 'scs' && isScsImage(href) ? `[${image}](${destination(href, '')})` : image;
    }
    if (standalone(node)) {
        const directive = newsCardDirective(href);
        if (directive) return directive;
    }
    const label = renderChildren(node, source).trim();
    if (!href || !label) return label;
    return `[${label}](${destination(href, attribute(node, 'title'))})`;
}

function renderImage(node) {
    const src = safeURL(attribute(node, 'src'));
    if (!src) return '';
    const alt = escapeMarkdown(attribute(node, 'alt').replace(/\s+/gu, ' ').trim());
    return `![${alt}](${destination(src, attribute(node, 'title'))})`;
}

function attribute(node, name) {
    return (node.attrs || []).find((item) => item.name === name)?.value || '';
}

function safeURL(value) {
    try {
        const parsed = new URL(value);
        return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : '';
    } catch {
        return '';
    }
}

function destination(url, title) {
    const escapedURL = url.replace(/\\/g, '%5C').replace(/\(/g, '%28').replace(/\)/g, '%29');
    const escapedTitle = title.replace(/\s+/gu, ' ').trim().replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    return `${escapedURL}${escapedTitle ? ` "${escapedTitle}"` : ''}`;
}

function inlineCode(value) {
    const fence = codeFence(value, '`');
    const padding = /^`|`$|^\s|\s$/.test(value) ? ' ' : '';
    return `${fence}${padding}${value}${padding}${fence}`;
}

function codeBlock(value) {
    const content = value.replace(/^[\r\n]+|[\r\n]+$/g, '');
    const fence = codeFence(content, '```');
    return `${fence}\n${content}\n${fence}`;
}

function codeFence(value, minimum) {
    let fence = minimum;
    while (value.includes(fence)) fence += '`';
    return fence;
}

function renderList(node, source) {
    let output = '';
    let index = 0;
    for (const child of node.childNodes || []) {
        if (child.tagName !== 'li') continue;
        index++;
        const prefix = node.tagName === 'ol' ? `${index}. ` : '- ';
        const lines = renderChildren(child, source).trim().split('\n');
        output += prefix + lines[0];
        for (const line of lines.slice(1)) output += `\n${line ? ' '.repeat(prefix.length) + line : ''}`;
        output += '\n';
    }
    return output;
}

function renderTable(node, source) {
    const rows = [];
    const collect = (current) => {
        if (current.tagName === 'tr') {
            const row = (current.childNodes || [])
                .filter((cell) => cell.tagName === 'th' || cell.tagName === 'td')
                .map((cell) => renderChildren(cell, source).trim());
            if (row.length) rows.push(row);
            return;
        }
        for (const child of current.childNodes || []) collect(child);
    };
    collect(node);
    if (!rows.length) return '';
    const writeRow = (row) => `| ${row.join(' | ')} |\n`;
    return writeRow(rows[0]) + `|${rows[0].map(() => ' --- |').join('')}\n` + rows.slice(1).map(writeRow).join('');
}

function standalone(node) {
    const parent = node.parentNode;
    if (!parent || (parent.tagName && !['p', 'div', 'figure'].includes(parent.tagName))) return false;
    return (parent.childNodes || []).every((sibling) =>
        sibling === node || (sibling.nodeName === '#text' && !sibling.value.trim()));
}

function newsCardDirective(value) {
    const id = youtubeVideoID(value);
    if (id) return `::youtube{id="${id}"}`;
    try {
        const parsed = new URL(value);
        const parts = parsed.pathname.split('/').filter(Boolean);
        if (parsed.hostname.toLowerCase() === 'store.steampowered.com' && parts[0] === 'app' && /^\d+$/.test(parts[1])) {
            return `::steam{appid="${parts[1]}"}`;
        }
    } catch {}
    return '';
}

function youtubeVideoID(value) {
    try {
        const parsed = new URL(value);
        const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
        const parts = parsed.pathname.split('/').filter(Boolean);
        let id = '';
        if (host === 'youtu.be') id = parts[0] || '';
        if (['youtube.com', 'm.youtube.com', 'youtube-nocookie.com'].includes(host)) {
            if (parsed.pathname === '/watch') id = parsed.searchParams.get('v') || '';
            if (['embed', 'shorts', 'live'].includes(parts[0])) id = parts[1] || '';
        }
        return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : '';
    } catch {
        return '';
    }
}

function steamWidgetAppID(value) {
    try {
        const parsed = new URL(value);
        const parts = parsed.pathname.split('/').filter(Boolean);
        return parsed.hostname.toLowerCase() === 'store.steampowered.com' && parts[0] === 'widget' && /^\d+$/.test(parts[1])
            ? parts[1]
            : '';
    } catch {
        return '';
    }
}

function textContent(node) {
    if (node.nodeName === '#text') return node.value;
    return (node.childNodes || []).map(textContent).join('');
}

function escapeMarkdown(value) {
    return value
        .replace(/\\/g, '\\\\')
        .replace(/([`*_[\]#|])/g, '\\$1')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

function normalizeMarkdown(value) {
    const output = [];
    let blank = false;
    let fence = '';
    for (const line of value.replace(/\r\n/g, '\n').split('\n')) {
        const trimmed = line.trim();
        if (fence) {
            output.push(line);
            if (trimmed.startsWith(fence)) fence = '';
            continue;
        }
        if (trimmed.startsWith('```')) {
            fence = trimmed.split(/\s/)[0];
            output.push(line);
            blank = false;
            continue;
        }
        if (!trimmed) {
            if (blank) continue;
            blank = true;
        } else {
            blank = false;
        }
        output.push(line);
    }
    const result = output.join('\n').trim();
    return result ? result + '\n' : '';
}
