import { defHttp } from '@/utils/http/axios';

enum Api {
  list = '/internal/RectifyMaster/rectifyList', // 整改管理-列表

  save = '/internal/RectifyIssue/setRm', // 整改措施-问题整改

  // 第一步详情 根据整改id获取
  getRectifyMasterInfo = '/internal/RectifyIssue/getRectifyMasterInfo',

  // 第二步详情 根据整改id,获取所有整改问题详情
  getRmInfo = '/internal/RectifyIssue/getRmInfo', // 根据整改id,获取所有整改问题详情

  // 第三步详情 根据整改id,获取所有整改问题详情
  getPcInfo = '/internal/RectifyIssue/getPcInfo',

  // 第四步详情 根据整改id,获取所有整改问题详情
  getIrInfo = '/internal/RectifyEvolve/getIrInfo',

  // 第五-六步详情 根据整改id,获取所有整改问题详情
  getRcInfo = '/internal/RectifyConfirm/getRcInfo',

  // 第七步详情 根据整改id,获取所有整改问题详情
  getPigeonholeInfo = '/internal/RectifyIssue/getPigeonholeInfo',

  // 状态8详情
  getSrInfo = '/internal/RectifyIssue/getSrInfo',

  // 方案确认-复核-验收
  rectifyConfirmSave = '/internal/RectifyConfirm/add',

  // 整改执行-新增整改进展
  rectifyEvolveSave = '/internal/RectifyEvolve/add',

  // del
  del = '/internal/RectifyMaster/del',

  // 转交任务
  deliverTo = '/internal/RectifyMaster/deliverTo',

  // 复核记录 方案确认-复核-验收 列表 传入整改id
  reviewRecord = '/internal/RectifyConfirm/list',

  // 复核记录 方案确认-复核-验收 获取是否有驳回记录
  getIsRejection = '/internal/RectifyConfirm/getIsRejection',

  // 根据整改id,获取方案确认，方案复核，整改复核，整改验收这四个阶段的复核记录
  getAllStagesReview = '/internal/RectifyMaster/getAllStagesReview',
}

/**
 * 列表接口
 * @param params
 */
export const list = (params) => defHttp.post({ url: Api.list, params });

/**
 * 第一步详情 根据整改id获取
 */
export const getRectifyMasterInfo = (id: string) => defHttp.get({ url: `${Api.getRectifyMasterInfo}?id=${id}` });

/**
 * 第二步详情 根据整改id,获取所有整改问题详情
 */
export const getRmInfo = (id: string) => defHttp.get({ url: `${Api.getRmInfo}?id=${id}` });

/**
 * 第三步详情 根据整改id,获取所有整改问题详情
 */
export const getPcInfo = (id: string) => defHttp.get({ url: `${Api.getPcInfo}?id=${id}` });

/**
 * 第四步详情 根据整改id,获取所有整改问题详情
 */
export const getIrInfo = (id: string) => defHttp.get({ url: `${Api.getIrInfo}?id=${id}` });

/**
 * 第五-六步详情 根据整改id,获取所有整改问题详情
 */
export const getRcInfo = (id: string, type) => defHttp.get({ url: `${Api.getRcInfo}?id=${id}&type=${type}` });

/**
 * 第七步详情 根据整改id,获取所有整改问题详情
 */
export const getPigeonholeInfo = (id: string) => defHttp.get({ url: `${Api.getPigeonholeInfo}?id=${id}` });

/**
 * 第8步详情 根据整改id,获取所有整改问题详情
 */
export const getSrInfo = (id: string) => defHttp.get({ url: `${Api.getSrInfo}?id=${id}` });

/**
 * 复核记录 方案确认-复核-验收 列表 传入整改id
 */
export const reviewRecord = (id: string, type: string) => defHttp.get({ url: `${Api.reviewRecord}?id=${id}&type=${type}` });

/**
 * 复核记录 方案确认-复核-验收 获取是否有驳回记录
 */
export const isRejectionApi = (id: string, type: string) => defHttp.get({ url: `${Api.getIsRejection}?id=${id}&type=${type}` });

/**
 * 保存
 * @param params
 */
export const save = (params: any) => defHttp.post({ url: Api.save, params });

/**
 * 方案确认-复核-验收 保存
 * @param params
 */
export const rectifyConfirmSave = (params: any) => defHttp.post({ url: Api.rectifyConfirmSave, params });

/**
 * 整改执行-新增整改进展
 * @param params
 */
export const rectifyEvolveSave = (params: any) => defHttp.post({ url: Api.rectifyEvolveSave, params });

/**
 * 删除
 */
export const deleteOne = (params) => defHttp.delete({ url: Api.del, params }, { joinParamsToUrl: true });

/**
 * 转交任务
 */
export const deliverTo = (params) => defHttp.post({ url: Api.deliverTo, params });

/**
 * 获取操作记录接口
 * @param params { id: number } - RT主表ID
 */
export const getAllStagesReview = (params) => defHttp.get({ url: Api.getAllStagesReview, params });
