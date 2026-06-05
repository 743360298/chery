import { defHttp } from '@/utils/http/axios';
import { useUserStore } from '@/store/modules/user';
import { getAuthCache } from '@/utils/auth';
import { DB_DICT_DATA_KEY } from '@/enums/cacheEnum';
import { IAllDictResponse, useDictStore } from '@/store/modules/dict';
import { useI18n } from '@/hooks/web/useI18n';

/**
 * 从缓存中获取字典配置 新版获取字典方法 回显
 * @param { string } value
 * @param { string } dictCode
 */
export const getTextFromDict = (value: string, dictCode: string) => {
  const dict = useDictStore().dictItems;

  const dictItem = dict.find((item) => item.value === dictCode);
  if (dictItem && dictItem.sysDictItemList.length > 0) {
    // 兼容单个value和多个value的情况
    if (Array.isArray(value) || value.split(',').length > 1) {
      const arrVal = Array.isArray(value) ? value : value.split(',');
      const dictTexts = arrVal.map((val) => {
        const dictText = dictItem.sysDictItemList.find((item) => item.itemValue === val);
        return dictText ? dictText.itemText : val;
      });
      return dictTexts.join(', ');
    }
    const dictText = dictItem.sysDictItemList.find((item) => item.itemValue === value);
    return dictText ? dictText.itemText : dictCode;
  }
  return value || '';
};
/**
 * 从缓存中获取字典配置 新版获取字典方法 获取options
 * 始终返回包含 text/label/value 的 Option[]，避免返回原始的 sysDictItemList 类型
 * @param { string } dictCode
 */
export const getDictItemsFromCache = (dictCode: string): { text: string; label?: string; value: string | number }[] => {
  const dict = useDictStore().dictItems;
  const { d } = useI18n();

  const dictItem = dict.find((item) => item.value === dictCode);
  const list = dictItem ? dictItem.sysDictItemList : [];
  if (list && list.length > 0) {
    return list.map((item) => {
      return {
        text: d(item.itemText),
        label: d(item.itemText),
        value: d(item.itemValue),
        itemColor: d(item.itemColor),
      };
    });
  }
  return [];
};

/**
 * 从缓存中获取字典配置
 * @param code
 */
export const getDictItemsByCode = (code) => {
  const userStore = useUserStore();
  const dictItems = userStore.getAllDictItems;
  if (null != dictItems && typeof dictItems === 'object' && dictItems[code]) {
    return dictItems[code];
  }

  const authCache = getAuthCache(DB_DICT_DATA_KEY) as IAllDictResponse;

  //兼容以前的旧写法
  if (authCache && authCache[code]) {
    return authCache[code];
  }
};
/**
 * 从缓存中获取Pop字典配置
 * @param text
 * @param code
 */
export const getPopDictByCode = (text, codeStr) => {
  const [code, dictCode, dictText] = codeStr.split(',');
  if (!code || !dictCode || !dictText) {
    return [];
  }
  return defHttp.get(
    { url: `/online/api/cgreportGetDataPackage`, params: { code, dictText, dictCode, dataList: text } },
    { isTransformResponse: false }
  );
};
/**
 * 获取字典数组
 * @param dictCode 字典Code
 * @return List<Map>
 */
export const initDictOptions = (code) => {
  //1.优先从缓存中读取字典配置
  if (getDictItemsByCode(code)) {
    return new Promise((resolve, reject) => {
      resolve(getDictItemsByCode(code));
    });
  }
  //2.获取字典数组

  if (code.indexOf(',') > 0 && code.indexOf(' ') > 0) {
    // 编码后类似sys_user%20where%20username%20like%20xxx' 是不包含空格的,这里判断如果有空格和逗号说明需要编码处理
    code = encodeURI(code);
  }

  return defHttp.get({ url: `/sys/dict/getDictItems/${code}` });
};
/**
 * 获取字典数组
 * @param code 字典Code
 * @param params 查询参数
 * @param options 查询配置
 * @return List<Map>
 */
export const ajaxGetDictItems = (code, params, options?) => defHttp.get({ url: `/sys/dict/getDictItems/${code}`, params }, options);
