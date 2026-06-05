import { defHttp } from '@/utils/http/axios';

enum Api {
  getSamplingList = '/internal/sampling/list', // 获取抽样列表
  exportXls = '/cssz/subsidiaryMaster/exportXls', // 导出
  importExcel = '/cssz/subsidiaryMaster/importExcel', // 导入
  addSampling = '/internal/sampling/add', // 新增
  updateSampling = '/internal/sampling/edit', // 更新
  deleteSampling = '/internal/sampling/del', // 删除
  getSamplingDetail = '/internal/sampling/get', //详情
  changeStatus = '/internal/sampling/changeStatus',
}

/**
 * 列表接口
 * @param params
 */
export const getSamplingList = (params) => defHttp.post({ url: Api.getSamplingList, params });

// /**
//  * 导出接口 URL
//  */
// export const getExportUrl = Api.exportXls;
//
// /**
//  * 导入接口 URL（需要时取消注释）
//  */
// export const getImportUrl = Api.importExcel;

/**
 * 获取抽样详情接口
 * @param params
 */
export const getSamplingDetail = (params) => defHttp.post({ url: `${Api.getSamplingDetail}?id=${params.id}`, params });

/**
 * 新增接口
 * @param params
 */
export const addSampling = (params) => defHttp.post({ url: Api.addSampling, params }, { successMessageMode: 'none' });

/**
 * 更新接口
 * @param params
 */
export const updateSampling = (params) => defHttp.post({ url: Api.updateSampling, params });

/**
 * 删除接口
 * @param params
 */
export const deleteSampling = (params) => defHttp.delete({ url: `${Api.deleteSampling}?id=${params.id}`, params });

/**
 * 切换流程节点状态（启用⇄禁用）
 * @param id
 */
export const changeSamplingStatus = (id) => defHttp.post({ url: `${Api.changeStatus}/${id}` });

// /**
//  * 批量删除KCP接口
//  * @param params
//  */
// export const deleteSamplingBatch = (params) => defHttp.post({ url: Api.deleteSamplingBatch, params });
