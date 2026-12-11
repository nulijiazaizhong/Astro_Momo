import { h } from 'hastscript';
import type { Element, ElementContent, Properties } from 'hast';

/** YouTube 视频卡片（::youtube{id="videoId"}），标题与频道由 oEmbed 异步获取 */
export function YoutubeCardComponent(
  properties: Properties,
  children: ElementContent[],
): Element {
  if (Array.isArray(children) && children.length !== 0) {
    return h('div', { class: 'hidden' }, [
      'Invalid directive. ("youtube" directive must be leaf type "::youtube{id=\"videoId\"}")',
    ]);
  }

  const videoId = typeof properties.id === 'string' ? properties.id : '';
  if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
    return h('div', { class: 'hidden' }, [
      'Invalid video id. ("id" must be a valid 11-character YouTube video ID)',
    ]);
  }

  const cardUuid = `YC${Math.random().toString(36).slice(-6)}`;
  const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const oEmbedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(videoUrl)}&format=json`;

  return h(
    `a#${cardUuid}-card`,
    {
      class: 'card-youtube no-styling',
      href: videoUrl,
      target: '_blank',
      rel: 'noopener noreferrer nofollow',
      'aria-label': 'Watch on YouTube',
      'data-video-id': videoId,
    },
    [
      h(`img#${cardUuid}-thumbnail`, {
        class: 'youtube-thumbnail',
        src: `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
        alt: '',
        loading: 'lazy',
        decoding: 'async',
      }),
      h('div', { class: 'youtube-header' }, [
        h(`div#${cardUuid}-title`, { class: 'youtube-title' }, 'YouTube video'),
        h(`div#${cardUuid}-author`, { class: 'youtube-author' }),
      ]),
      h('div', { class: 'youtube-play', 'aria-hidden': 'true' }, [
        h('svg', { viewBox: '0 0 24 24' }, [
          h('path', { d: 'M8 5v14l11-7z', fill: 'currentColor' }),
        ]),
      ]),
      h('div', { class: 'youtube-footer' }, [
        h('span', { class: 'youtube-watch' }, 'Watch on'),
        h('span', { class: 'youtube-brand' }, [
          h('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, [
            h('path', { d: 'M8 5v14l11-7z', fill: 'currentColor' }),
          ]),
          'YouTube',
        ]),
      ]),
      h(
        `script#${cardUuid}-script`,
        { type: 'text/javascript' },
        `
        (function() {
            const card = document.getElementById('${cardUuid}-card');
            if (!card || card.dataset.loaded === "true") return;
            card.dataset.loaded = "true";

            const thumbnail = document.getElementById('${cardUuid}-thumbnail');
            const useFallback = () => {
                if (thumbnail.src.endsWith('/hqdefault.jpg')) return;
                thumbnail.src = 'https://i.ytimg.com/vi/${videoId}/hqdefault.jpg';
            };
            thumbnail.addEventListener('error', useFallback);
            if (thumbnail.complete && thumbnail.naturalWidth === 0) useFallback();

            fetch('${oEmbedUrl}', { referrerPolicy: "no-referrer" })
                .then(response => {
                    if (!response.ok) throw new Error("oEmbed request failed");
                    return response.json();
                })
                .then(data => {
                    if (!card.isConnected) return;
                    const title = typeof data.title === 'string' ? data.title : 'YouTube video';
                    document.getElementById('${cardUuid}-title').textContent = title;
                    document.getElementById('${cardUuid}-author').textContent = data.author_name || '';
                    card.setAttribute('aria-label', title + ' - YouTube');
                })
                .catch(err => {
                    console.warn("[YOUTUBE-CARD] Error loading ${videoId}:", err);
                });
        })();
        `,
      ),
    ],
  );
}
