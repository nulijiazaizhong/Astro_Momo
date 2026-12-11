import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { htmlToMarkdown } from './html-to-markdown.mjs';

const TRANSLATION_REVISION = 'zh-cn-v1';
// 大量连续语法占位符的长分段会触发上游 502。
const TRANSLATION_CHUNK_BYTES = 500;
const baseUrl = String(process.env.TMP_API_BASE_URL || '').trim().replace(/\/+$/, '');
if (!baseUrl) {
    throw new Error('请在仓库 Variables 中配置 TMP_API_BASE_URL（Go API 地址）');
}
const apiBase = baseUrl.endsWith('/api/v1') ? baseUrl : `${baseUrl}/api/v1`;
const headers = { Accept: 'application/json' };
if (process.env.TMP_API_KEY) headers['X-API-Key'] = process.env.TMP_API_KEY;

const payload = await getAPI('/news/list');
if (payload.code !== 200 || !Array.isArray(payload.data)) {
    throw new Error(`资讯接口响应无效：${payload.msg || '缺少 data 数组'}`);
}

const blogDir = path.resolve('src/content/blog');
const statePath = path.join(blogDir, 'news-state.json');
await mkdir(blogDir, { recursive: true });
let state = {};
try {
    state = JSON.parse(await readFile(statePath, 'utf8'));
} catch (error) {
    if (error.code !== 'ENOENT') throw error;
}
let changed = 0;
let translated = 0;
const items = payload.data.slice(0, 100);
for (const [index, item] of items.entries()) {
    validateNews(item);
    const sourceHash = hashNews(item);
    const articleDir = path.join(blogDir, item.slug);
    const filePath = path.join(articleDir, 'zh-cn.md');
    let previous = '';
    try {
        previous = await readFile(filePath, 'utf8');
    } catch (error) {
        if (error.code !== 'ENOENT') throw error;
    }
    if (previous && state[item.id] === sourceHash) continue;

    console.log(`正在翻译 ${index + 1}/${items.length}：${item.title}`);
    const localized = {
        ...item,
        title: await translateText(item.title),
        description: await translateText(item.description),
        content: await translateMarkdown(htmlToMarkdown(item.content)),
    };
    const markdown = renderMarkdown(localized);
    await mkdir(articleDir, { recursive: true });
    if (previous !== markdown) {
        await writeFile(filePath, markdown, 'utf8');
        changed++;
    }
    state[item.id] = sourceHash;
    await writeFile(statePath, `${JSON.stringify(state, null, 2)}\n`, 'utf8');
    translated++;
}
console.log(`资讯同步完成：接口返回 ${payload.data.length} 篇，翻译 ${translated} 篇，新增或更新 ${changed} 篇`);

async function getAPI(pathname, text) {
    const query = text === undefined ? '' : `?text=${encodeURIComponent(text)}`;
    let lastError;
    for (let attempt = 0; attempt < 5; attempt++) {
        try {
            const response = await fetch(`${apiBase}${pathname}${query}`, { headers, signal: AbortSignal.timeout(45_000) });
            const detail = await response.text();
            if (response.ok) {
                const payload = JSON.parse(detail);
                if (payload.code !== 10003) return payload;
                lastError = new Error(`翻译服务暂时不可用：${payload.msg || '未知错误'}`);
            } else {
                lastError = new Error(`接口 ${pathname} 返回 HTTP ${response.status}：${detail.slice(0, 300)}`);
                if (response.status !== 429 && response.status < 500) break;
            }
        } catch (error) {
            lastError = error;
        }
        if (attempt < 4) await new Promise((resolve) => setTimeout(resolve, 1000 * 2 ** attempt));
    }
    throw lastError;
}

async function translateText(text) {
    if (!text || !text.trim()) return text || '';
    if (Buffer.byteLength(text, 'utf8') > 5000) throw new Error('翻译文本超过接口 5000 字节限制');
    const leading = text.match(/^\s*/)[0];
    const trailing = text.match(/\s*$/)[0];
    const source = text.slice(leading.length, text.length - trailing.length);
    const payload = await getAPI('/other/translation', source);
    if (payload.code !== 200 || typeof payload.data !== 'string' || !payload.data.trim()) {
        throw new Error(`翻译接口响应无效：${payload.msg || '空译文'}`);
    }
    return leading + payload.data.trim() + trailing;
}

async function translateMarkdown(markdown) {
    if (!markdown || !markdown.trim()) return '';
    const tokens = [];
    const protect = (token) => `[[[${tokens.push(token) - 1}]]]`;
    const template = markdown
        .replace(/(`{3,})[\s\S]*?\1/g, protect)
        .replace(/`[^`\r\n]+`/g, protect)
        .replace(/::(?:youtube\{id="[A-Za-z0-9_-]{11}"\}|steam\{appid="\d+"\})/g, protect)
        .replace(/(?<=\]\()\s*(?:<[^>\r\n]+>|https?:\/\/[^\s)]+)(?:\s+"[^"\r\n]*")?\s*(?=\))/g, protect)
        .replace(/<[^>]+>/g, protect);
    const output = [];
    for (const { text, separator } of splitTranslationChunks(template, TRANSLATION_CHUNK_BYTES)) {
        const chunk = text;
        let localized = await translateText(chunk);
        const markers = chunk.match(/\[\[\[\d+\]\]\]/g) || [];
        const markersValid = markers.every((marker) => localized.split(marker).length === 2);
        if (markersValid) {
            localized = restoreNumericMarkers(localized, markers, tokens);
        } else {
            let alternativeChunk = chunk;
            const alternativeMarkers = markers.map((marker) => {
                const index = marker.slice(3, -3);
                alternativeChunk = alternativeChunk.replace(marker, `⟦TAG_${index}⟧`);
                return `⟦TAG_${index}⟧`;
            });
            const alternative = await translateText(alternativeChunk);
            const alternativeValid = alternativeMarkers.every((marker) => alternative.split(marker).length === 2);
            if (alternativeValid) {
                localized = alternative.replace(/</g, '&lt;').replace(/>/g, '&gt;');
                for (const [index, marker] of alternativeMarkers.entries()) {
                    localized = localized.replace(marker, tokens[Number(markers[index].slice(3, -3))]);
                }
            } else {
                console.warn('翻译结果改写了语法占位符，当前分段改为逐文本段翻译');
                localized = await translateTextSegments(chunk, tokens);
            }
        }
        output.push(localized + separator);
    }
    return output.join('');
}

function restoreNumericMarkers(localized, markers, tokens) {
    let output = localized.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    for (const marker of markers) {
        output = output.replace(marker, tokens[Number(marker.slice(3, -3))]);
    }
    return output;
}

async function translateTextSegments(chunk, tokens) {
    const output = [];
    for (const part of chunk.split(/(\[\[\[\d+\]\]\])/g)) {
        const marker = /^\[\[\[(\d+)\]\]\]$/.exec(part);
        if (marker) {
            output.push(tokens[Number(marker[1])]);
        } else if (!part.trim() || !/[\p{L}\p{N}]/u.test(part)) {
            output.push(part);
        } else {
            const localized = await translateText(part);
            output.push(localized.replace(/</g, '&lt;').replace(/>/g, '&gt;'));
        }
    }
    return output.join('');
}

function splitTranslationChunks(text, maxBytes) {
    const parts = text.match(/\[\[\[\d+\]\]\]|[\s\S]/gu) || [];
    const chunks = [];
    let current = '';
    for (const part of parts) {
        if (current && Buffer.byteLength(current + part, 'utf8') > maxBytes) {
            let splitAt = current.lastIndexOf(' ');
            if (splitAt < current.length / 2) splitAt = current.length;
            const separator = current[splitAt] === ' ' ? ' ' : '';
            chunks.push({ text: current.slice(0, splitAt), separator });
            current = current.slice(splitAt + (separator ? 1 : 0));
        }
        current += part;
    }
    if (current) chunks.push({ text: current, separator: '' });
    return chunks;
}

function hashNews(item) {
    return createHash('sha256')
        .update(JSON.stringify([TRANSLATION_REVISION, item.title, item.description, item.content, item.image, item.link, item.publishedAt]))
        .digest('hex');
}

function validateNews(item) {
    if (!item || !/^[a-z0-9-]{1,100}$/.test(item.slug || '')) {
        throw new Error('资讯 slug 无效');
    }
    for (const field of ['id', 'sourceName', 'title', 'description', 'content', 'link', 'publishedAt']) {
        if (typeof item[field] !== 'string') throw new Error(`资讯字段 ${field} 无效`);
    }
    if (!Number.isFinite(Date.parse(item.publishedAt))) throw new Error('资讯 publishedAt 无效');
    const sourceUrl = new URL(item.link);
    if (!['http:', 'https:'].includes(sourceUrl.protocol)) throw new Error('资讯原始链接无效');
    if (item.image && !['http:', 'https:'].includes(new URL(item.image).protocol)) {
        throw new Error('资讯封面链接无效');
    }
}

function renderMarkdown(item) {
    const frontmatter = {
        title: item.title,
        pubDate: new Date(item.publishedAt).toISOString(),
        draft: false,
        description: item.description,
        image: item.image || '',
        slugId: item.slug,
        category: item.sourceName,
    };
    const yaml = Object.entries(frontmatter)
        .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
        .join('\n');
    return `---\n${yaml}\n---\n\n${item.content}\n\n---\n\n[查看 ${item.sourceName} 原文](${item.link})\n`;
}
