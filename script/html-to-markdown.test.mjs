import assert from 'node:assert/strict';
import test from 'node:test';
import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import { customFigurePlugin } from '../src/plugins/rehype-figure-plugin.ts';
import { rehypeImageCollage } from '../src/plugins/rehype-image-collage.ts';
import { htmlToMarkdown } from './html-to-markdown.mjs';

const preview = 'https://yean.img.goodnightan.com/news/small.jpg';
const original = 'https://blogger.googleusercontent.com/img/b/id/s0/photo.jpg';

test('只有 SCS 单图链接保留高清地址，忽略危险链接和非图片地址', () => {
    const image = `<img src="${preview}" alt="Truck" title="Road">`;
    const html = (href) => `<div><a href="${href}"> ${image} </a></div>`;
    const plain = `![Truck](${preview} "Road")`;
    assert.equal(htmlToMarkdown(html(original), 'scs'), `[${plain}](${original})\n`);
    assert.equal(htmlToMarkdown(html(original), 'truckersmp'), `${plain}\n`);
    for (const full of ['https://img.yean.team/news/abc.jpg', `https://cdn.example.org/media/news/${'b'.repeat(64)}.webp`, 'https://1.bp.blogspot.com/-abc/s1600/03.jpg']) {
        assert.equal(htmlToMarkdown(html(full), 'scs'), `[${plain}](${full})\n`);
    }
    assert.equal(htmlToMarkdown(`<a href="${preview}"><img src="${original}"></a>`, 'scs'), `[![](${original})](${preview})\n`);
    for (const href of ['javascript:alert(1)', 'https://example.org/', 'https://blogger.googleusercontent.com.evil.test/img/a.jpg']) {
        assert.equal(htmlToMarkdown(html(href), 'scs'), `${plain}\n`);
    }
    assert.equal(htmlToMarkdown('<a href="https://example.org/">Link</a>', 'scs'), '[Link](https://example.org/)\n');
});

test('SCS 原图只写入 data-full，预览仍参与拼图，其他文章保留图片链接', async () => {
    const renderer = await createMarkdownProcessor({
        syntaxHighlight: false,
        rehypePlugins: [customFigurePlugin, [rehypeImageCollage, { remote: { enable: false } }]],
    });
    const markdown = `[![Truck](${preview} "Road")](${original})\n\n![](${preview})\n\n[Guide](https://example.org/)`;
    const { code } = await renderer.render(markdown, { frontmatter: { category: 'SCS Software' } });
    assert.match(code, /class="image-collage"/);
    assert.equal(code.match(/loading="lazy"/g)?.length, 2);
    assert.ok(code.includes(`data-full="${original}"`));
    assert.ok(code.includes('title="Road"'));
    assert.ok(!code.includes(`href="${original}"`));
    assert.ok(code.includes('<a href="https://example.org/">Guide</a>'));
    const other = await renderer.render(markdown, { frontmatter: { category: 'TruckersMP' } });
    assert.ok(other.code.includes(`href="${original}"`));
    assert.ok(!other.code.includes('data-full'));
});

test('资讯 HTML 转换为 Astro_Momo Markdown 与卡片', () => {
    const html = `<h2>Release</h2>
<p>Dear <strong>community</strong>, read <a href="https://example.com/guide">the guide</a>.</p>
<p><a href="https://www.youtube.com/watch?v=aqz-KE-bpKQ">Watch</a></p>
<div><a href="https://store.steampowered.com/app/227300/Euro_Truck_Simulator_2/">ETS2</a></div>
<p>Buy <a href="https://store.steampowered.com/app/270880/">ATS</a> today.</p>
<a href="https://example.com/full.jpg"><img src="https://example.com/cover.jpg" alt="Cover" title="Screenshot"></a>
<ul><li>One</li><li>Two</li></ul>
<pre><code>one := 1

two := 2</code></pre>`;
    const markdown = htmlToMarkdown(html);
    for (const expected of [
        '## Release',
        'Dear **community**, read [the guide](https://example.com/guide).',
        '::youtube{id="aqz-KE-bpKQ"}',
        '::steam{appid="227300"}',
        '[ATS](https://store.steampowered.com/app/270880/)',
        '![Cover](https://example.com/cover.jpg "Screenshot")',
        '- One\n- Two',
        '```\none := 1\n\ntwo := 2\n```',
    ]) {
        assert.ok(markdown.includes(expected), `missing ${expected}\n${markdown}`);
    }
    assert.ok(!markdown.includes('<p>'));
});

test('支持安全的 YouTube 嵌入与常见链接格式', () => {
    assert.equal(
        htmlToMarkdown('<div><iframe src="https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ"></iframe></div>'),
        '::youtube{id="aqz-KE-bpKQ"}\n',
    );
    assert.equal(
        htmlToMarkdown('<p><iframe src="https://store.steampowered.com/widget/3793190/"></iframe></p>'),
        '::steam{appid="3793190"}\n',
    );
    for (const url of [
        'https://youtu.be/aqz-KE-bpKQ',
        'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
        'https://www.youtube.com/shorts/aqz-KE-bpKQ',
    ]) {
        assert.equal(htmlToMarkdown(`<p><a href="${url}">Video</a></p>`), '::youtube{id="aqz-KE-bpKQ"}\n');
    }
});

test('转义正文标记并保留空正文', () => {
    assert.equal(htmlToMarkdown(''), '');
    assert.equal(
        htmlToMarkdown('<p>#BestCommunityEver *literal* [link] A &lt; B</p>'),
        '\\#BestCommunityEver \\*literal\\* \\[link\\] A &lt; B\n',
    );
    assert.equal(htmlToMarkdown('<iframe src="https://example.com/embed"></iframe>'), '');
    assert.equal(htmlToMarkdown('<p>one<br>two</p>'), 'one\\\ntwo\n');
});
