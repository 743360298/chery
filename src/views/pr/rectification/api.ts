import { defHttp } from '@/utils/http/axios';

enum Api {
  list = '/internal/prMaster/getRectificationTallyList', // 获取PR整改台账列表
}

/**
 * 列表接口
 * @param params
 */
export const list = (params) => defHttp.post({ url: Api.list, params });
