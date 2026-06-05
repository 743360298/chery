import { i18n } from '@/locales/setupI18n';

interface I18nGlobalTranslation {
  (key: string): string;
  (key: string, locale: string): string;
  (key: string, locale: string, list: unknown[]): string;
  (key: string, locale: string, named: Record<string, unknown>): string;
  (key: string, list: unknown[]): string;
  (key: string, named: Record<string, unknown>): string;
}

type I18nTranslationRestParameters = [string, any];

function getKey(namespace: string | undefined, key: string) {
  if (!namespace) {
    return key;
  }
  if (key.startsWith(namespace)) {
    return key;
  }
  return `${namespace}.${key}`;
}

export function useI18n(namespace?: string): {
  t: I18nGlobalTranslation;
  f: (key: string, ...args: any[]) => string;
  d: (key: string) => string;
} {
  const normalFn = {
    t: (key: string) => {
      return getKey(namespace, key);
    },
    f: (key: string) => {
      return getKey(namespace, key);
    },
    d: (key: string) => {
      return getKey(namespace, key);
    },
  };

  if (!i18n) {
    return normalFn;
  }

  const methods = i18n.global;
  const t = (i18n.global as unknown as { t: I18nGlobalTranslation }).t;

  const tFn: I18nGlobalTranslation = (key: string, ...arg: any[]) => {
    if (!key) return '';
    if (!key.includes('.') && !namespace) return key;
    return t(getKey(namespace, key), ...(arg as I18nTranslationRestParameters));
  };

  /**
   * 格式化字符串
   * @param key - i18n key
   * @param args - 格式化参数
   * @example
   * ('是否删除选中的%0个文档: 《%2》、《%1》', 2, '活着', '钢铁是怎么炼成的')
   * 格式化后的字符串为：
   * 是否删除选中的2个文档: 《钢铁是怎么炼成的》、《活着》
   * @returns 格式化后的字符串
   */
  const f = (key: string, ...args: any[]) => {
    if (!key) return '';
    let result = tFn(key);
    const matches = result.match(/%\d+/g);

    if (args.length > 0 && matches) {
      for (const match of matches) {
        result = result.replace(match, args[match.substring(1) || 0]);
      }
    }

    return result;
  };

  /**
   * 获取字典翻译
   * @param key - i18n key
   * @returns 如果key未翻译，返回key，否则返回翻译后的值
   */
  const d = (key: string) => {
    if (!key) return '';

    const fn = (key: string) => {
      const _key = `dict.${key}`;
      const result = tFn(_key);

      return _key === result ? key : result;
    };

    return typeof key === 'string'
      ? key
          .split(',')
          .map((item) => item.trim())
          .map(fn)
          .join(',')
      : key;
  };

  return {
    ...methods,
    t: tFn,
    f,
    d,
  };
}

// Why write this function？
// Mainly to configure the vscode i18nn ally plugin. This function is only used for routing and menus. Please use useI18n for other places

// 为什么要编写此函数？
// 主要用于配合vscode i18nn ally插件。此功能仅用于路由和菜单。请在其他地方使用useI18n
export const t = (key: string) => key;
