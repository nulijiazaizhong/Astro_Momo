import { h } from 'hastscript';
import type { Element, ElementContent, Properties } from 'hast';

/** Steam 商店卡片（::steam{appid="appId"}），使用官方 Widget 保持商店信息实时更新 */
export function SteamCardComponent(
  properties: Properties,
  children: ElementContent[],
): Element {
  if (Array.isArray(children) && children.length !== 0) {
    return h('div', { class: 'hidden' }, [
      'Invalid directive. ("steam" directive must be leaf type "::steam{appid=\"appId\"}")',
    ]);
  }

  const appId = typeof properties.appid === 'string' ? properties.appid : '';
  if (!/^\d+$/.test(appId)) {
    return h('div', { class: 'hidden' }, [
      'Invalid app id. ("appid" attribute must contain only digits)',
    ]);
  }

  return h('div', { class: 'card-steam', 'data-app-id': appId }, [
    h('iframe', {
      class: 'steam-widget',
      src: `https://store.steampowered.com/widget/${appId}/`,
      title: `Steam app ${appId}`,
      width: '646',
      height: '190',
      loading: 'lazy',
      frameBorder: '0',
    }),
  ]);
}
