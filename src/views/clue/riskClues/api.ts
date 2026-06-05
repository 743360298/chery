import { defHttp } from '@/utils/http/axios';

enum Api {
  list = '/internal/CluesInfo/list', // 查询线索信息列表
  getCluesInfoRtDetail = '/internal/CluesInfo/getRtDetail', // 详情
  getCluesInfoCtDetail = '/internal/CluesInfo/getCtDetail', // 详情
  getAuditDetail = '/internal/CluesInfo/getAuditDetail', // 详情
  saveAuditClues = '/internal/CluesInfo/saveAuditClues', // 保存审计线索信息
  reopenApi = '/internal/CluesInfo/reopen', // 重新打开线索

  // 转交任务
  deliverTo = '/internal/CluesInfo/deliverTo',
}

/**
 * 列表接口
 * @param params
 */
export const riskCluesApi = (params) => defHttp.post({ url: Api.list, params });

/**
 * 获取详情接口
 * @param params
 */
export const getRtDetail = (params) => defHttp.get({ url: `${Api.getCluesInfoRtDetail}`, params });
export const getCtDetail = (params) => defHttp.get({ url: `${Api.getCluesInfoCtDetail}`, params });
export const getAuditDetail = (params) => defHttp.get({ url: `${Api.getAuditDetail}`, params });

/**
 * 保存
 * @param params
 */
export const saveAudit = (params) => {
  return defHttp.post({ url: `${Api.saveAuditClues}`, params }, { successMessageMode: 'none' });
};

/**
 * 重新打开线索
 * @param params
 */
export const reopenApi = (params) => {
  return defHttp.post({ url: `${Api.reopenApi}`, params }, { successMessageMode: 'none', joinParamsToUrl: true });
};

/**
 * 转交任务
 */
export const deliverTo = (params) => defHttp.post({ url: Api.deliverTo, params });
