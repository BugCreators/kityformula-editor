import enUs from '../i18n/en_us.json';
import zhCn from '../i18n/zh_cn.json';
import zhTw from '../i18n/zh_tw.json';

const messages = { en_us: enUs, zh_cn: zhCn, zh_tw: zhTw };

export function resolveLocale(locale) {
  return Object.prototype.hasOwnProperty.call(messages, locale) ? locale : 'zh_cn';
}

export function localize(message, locale) {
  if (locale === undefined && typeof window.i18n?.localize === 'function') {
    return window.i18n.localize(message);
  }

  return messages[resolveLocale(locale)][message] ?? message;
}
