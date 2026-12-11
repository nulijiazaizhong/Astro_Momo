import assert from 'node:assert/strict';
import test from 'node:test';
import { htmlToMarkdown } from './html-to-markdown.mjs';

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
