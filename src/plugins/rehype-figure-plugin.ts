import { visit } from 'unist-util-visit';
import { isScsImage } from '../../script/scs-image.mjs';
import type { Element, Root } from 'hast';
import type { VFile } from 'vfile';

/** 给正文图片套上 <figure>，将 title 作为图注 */
export function customFigurePlugin() {
  return (tree: Root, file: VFile) => {
    const astro = file?.data?.astro as { frontmatter?: { category?: string } } | undefined;
    const scs = astro?.frontmatter?.category === 'SCS Software';
    if (scs) {
      visit(tree, { type: 'element', tagName: 'a' }, (link, index, parent) => {
        if (index === undefined || !parent || link.children.length !== 1) return;
        const image = link.children[0];
        const href = link.properties.href;
        if (image.type !== 'element' || image.tagName !== 'img' || typeof href !== 'string') return;
        if (!isScsImage(href)) return;
        image.properties['data-full'] = href;
        parent.children[index] = image;
      });
    }
    visit(tree, { type: 'element', tagName: 'img' }, (node, index, parent) => {
      if (index === undefined || !parent) return;
      if (scs) node.properties.loading = 'lazy';

      const title = node.properties?.title;
      const figureChildren: Element['children'] = [node];

      if (typeof title === 'string' && title) {
        figureChildren.push({
          type: 'element',
          tagName: 'figcaption',
          properties: {
            className: ['text-center', 'text-sm', 'text-[var(--text-color-70)]'],
          },
          children: [{ type: 'text', value: title }],
        });
      }

      parent.children[index] = {
        type: 'element',
        tagName: 'figure',
        properties: { style: 'text-align: center;' },
        children: figureChildren,
      };
    });
  };
}
