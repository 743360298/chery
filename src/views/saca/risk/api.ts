import { defHttp } from '@/utils/http/axios';

enum Api {
  getSACAManagementList = '/internal/SacaTask/topList', // 获取RT管理列表
}

/**
 * 列表接口
 * @param params
 */
export const getSACAManagementListApi = (params) => defHttp.post({ url: Api.getSACAManagementList, params });
