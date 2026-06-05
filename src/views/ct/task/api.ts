import { defHttp } from '@/utils/http/axios';

enum Api {
  list = '/internal/CtTask/list', // 获取CT任务管理列表
  ctTaskDetail = '/internal/CtTask/get', // 根据CT任务ID查看Ct任务详情
}

/**
 * 列表接口
 * @param params
 */
export const list = (params) => defHttp.post({ url: Api.list, params });

/**
 * 任务详情
 * @param params
 */
export const ctTaskDetail = (params) => defHttp.post({ url: Api.ctTaskDetail, params }, { joinParamsToUrl: true });
