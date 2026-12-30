import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import test from 'node:test';
import { promisify } from 'node:util';

const cdn = 'https://yean.img.goodnightan.com/news';
const image = (name) => `<p><a href="${cdn}/${name}.jpg"><img src="${cdn}/preview.jpg" loading="lazy"></a></p>`;

test('分来源同步 62 篇 SCS，旧译文只换图，后续正文变化仍翻译', async (t) => {
    const cwd = await mkdtemp(path.resolve('.sync-test-'));
    t.after(() => rm(cwd, { recursive: true, force: true }));
    const dir = path.join(cwd, 'src/content/blog');
    const article = (item) => path.join(dir, item.slug, 'zh-cn.md');
    const scs = Array.from({ length: 62 }, (_, i) => ({
        id: `scs:${i}`, slug: `news-${i}`, source: 'scs', sourceName: 'SCS Software',
        title: 'Road', description: 'News', publishedAt: '2026-10-17T15:00:00.000Z',
        link: `https://blog.scssoft.com/${i}`, image: `${cdn}/cover.jpg`, content: `<p>Hello</p>${image('full')}`,
    }));
    const previous = (item) => `---\ntitle: "中文标题"\npubDate: "${item.publishedAt}"\ndraft: false\ndescription: "旧摘要"\nimage: "${cdn}/old.jpg"\nslugId: "${item.slug}"\ncategory: "SCS Software"\n---\n\n手工译文\n\n![图](${cdn}/old.jpg "图注")\n\n---\n\n[查看 SCS Software 原文](${item.link})\n`;
    const state = {};
    for (const item of scs) {
        await mkdir(path.dirname(article(item)), { recursive: true });
        await writeFile(article(item), previous(item));
        state[item.id] = 'a'.repeat(64);
    }
    scs[0].content += image('another');
    scs[1].content = scs[1].content.replace('/full.jpg', '/guide');
    delete state[scs[2].id];
    const credit = scs[3];
    const creditBody = previous(credit).replace(`![图](${cdn}/old.jpg "图注")`,
        `[![](${cdn}/old.jpg)\\](${cdn}/old-full.jpg)[署名](https://example.org/)`);
    await writeFile(article(credit), creditBody);
    const newArticle = scs[4];
    await rm(article(newArticle));
    delete state[newArticle.id];
    newArticle.content = `${image('one')}${image('two')}`;
    const ambiguous = scs[5];
    const customBody = previous(ambiguous).replace('![图]', '`![图]').replace('"图注")', '"图注")`');
    await writeFile(article(ambiguous), customBody);
    state[scs[6].id] = { textHash: 'unknown' };
    const statePath = path.join(dir, 'news-state.json');
    await writeFile(statePath, JSON.stringify(state));
    const translations = [];
    const lists = [];
    const server = createServer((req, res) => {
        const url = new URL(req.url, 'http://localhost');
        if (url.pathname === '/api/v1/news/list') {
            const source = url.searchParams.get('source');
            lists.push([source, url.searchParams.get('limit')]);
            res.end(JSON.stringify({ code: 200, data: source === 'truckersmp' ? [] : scs }));
        } else if (url.pathname === '/api/v1/other/translation') {
            const text = url.searchParams.get('text');
            translations.push(text);
            res.end(JSON.stringify({ code: 200, data: text.replace('Revised', '更新译文') }));
        } else res.writeHead(404).end();
    });
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    t.after(() => server.close());
    const run = () => promisify(execFile)(process.execPath, [path.resolve('script/sync-news.mjs')], {
        cwd, env: { TMP_API_BASE_URL: `http://127.0.0.1:${server.address().port}` },
    });
    await run();
    assert.deepEqual(lists.sort(), [['scs', '100'], ['truckersmp', '100']]);
    assert.ok((await readFile(article(credit), 'utf8')).includes(`[![](${cdn}/preview.jpg)](${cdn}/full.jpg)[署名](https://example.org/)`));
    assert.ok((await readFile(article(newArticle), 'utf8')).includes(`[![](${cdn}/preview.jpg)](${cdn}/two.jpg)`));
    assert.equal(await readFile(article(ambiguous), 'utf8'), customBody);
    const migrated = JSON.parse(await readFile(statePath));
    for (const item of [...scs.slice(0, 3), ambiguous, scs[6]]) assert.deepEqual(migrated[item.id], state[item.id]);
    assert.deepEqual(translations, ['Road', 'News']);
    translations.length = 0;
    const last = scs.at(-1);
    const expected = previous(last).replace('/old.jpg', '/cover.jpg')
        .replace(`![图](${cdn}/old.jpg "图注")`, `[![图](${cdn}/preview.jpg "图注")](${cdn}/full.jpg)`);
    assert.equal(await readFile(article(last), 'utf8'), expected);
    for (const item of scs.slice(0, 3)) assert.equal(await readFile(article(item), 'utf8'), previous(item));
    last.content = last.content.replace('/full.jpg', '/new.jpg');
    await run();
    assert.equal(await readFile(article(last), 'utf8'), expected.replace('/full.jpg', '/new.jpg'));
    assert.equal(translations.length, 0);
    last.content = last.content.replace('Hello', 'Revised');
    await run();
    assert.match(await readFile(article(last), 'utf8'), /更新译文/);
    assert.ok(translations.every((text) => !text.includes('https://')));
    translations.length = 0;
    await run();
    assert.equal(translations.length, 0);
});
