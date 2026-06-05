import { queryAllDict } from '@/api/sys/dict';

/**
 * @description 字典类型
 */
export interface IDictItem {
  text: string;
  title: string;
  sortNo: number;
  value: string;
  disabled?: boolean;
  sysDictItemList: Array<TDictSysItem>;
}

export interface TDictSysItem {
  createTime: string;
  description: string;
  dictId: string;
  id: string;
  itemColor: string;
  itemText: string;
  itemValue: string;
  sortOrder: number;
  status: number;
  updateBy: string;
  updateTime: string;
}
/**
 * @description 单项字典列表返回响应，即某个appCode下的dictCode的字典项
 */
export type TDictResponse = Array<IDictItem>;

/**
 * @description 某个appCode下的全部字典，类型中的key为dictCode
 */
export interface IAllDictResponse {
  [key: string]: TDictResponse;
}

/**
 * @description dictCode为键字典映射表类型
 */
export interface IDictMap {
  [dictCode: string]: Array<IDictItem>;
}

/**
 * @description appCode为键的字典映射表
 */
export interface IDictMapWithCode {
  [appCode: string]: IDictMap;
}

import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useDictStore = defineStore('dict', () => {
  const dictItems = ref<TDictResponse>([]);

  async function queryAllDictItems() {
    const data = await queryAllDict();
    setAllDictItems(data);
    return data;
  }

  /**
   * @description 设置字典缓存
   */
  async function setAllDictItems(data: TDictResponse) {
    dictItems.value = data;
  }

  /**
   * @description 清空字典缓存
   */
  function clearDictItems() {
    dictItems.value = [];
  }

  return {
    dictItems,
    queryAllDictItems,
    setAllDictItems,
    clearDictItems,
  };
});
