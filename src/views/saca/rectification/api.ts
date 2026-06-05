import { defHttp } from '@/utils/http/axios';

enum Api {
  list = '/internal/SacaMaster/rectificationLedger', // 获取CT计划管理列表
}

/**
 * 列表接口
 * @param params
 */
export const list = (params) => defHttp.post({ url: Api.list, params });
