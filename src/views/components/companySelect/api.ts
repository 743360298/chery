import { defHttp } from '@/utils/http/axios';

enum Api {
  list = '/cssz/partners/list', // 列表
}

/**
 * 列表接口
 * @param params
 */
export const list = (params) => defHttp.post({ url: Api.list, params });
