import { defHttp } from '@/utils/http/axios';

enum Api {
  getSacaPlanList = '/internal/SacaMaster/list', // 获取SACA计划列表
  exportXls = '/cssz/subsidiaryMaster/exportXls', // 导出
  importExcel = '/cssz/subsidiaryMaster/importExcel', // 导入
  delSacaPlan = '/internal/SacaMaster/del', // 删除SACA计划
  cancelSacaPlan = '/internal/SacaMaster/cancel', // 作废SACA计划
}

/**
 * 列表接口
 * @param params
 */
export const getSacaPlanListApi = (params) => defHttp.post({ url: Api.getSacaPlanList, params });

/**
 * 导出接口 URL
 */
export const getExportUrl = Api.exportXls;

/**
 * 导入接口 URL
 */
export const getImportUrl = Api.importExcel;

/**
 * 删除SACA计划接口
 * @param params
 */
export const delSacaPlanApi = (params) => defHttp.delete({ url: Api.delSacaPlan, params }, { joinParamsToUrl: true });

/**
 * 作废SACA计划接口
 * @param params
 */
export const cancelSacaPlanApi = (params) => defHttp.post({ url: Api.cancelSacaPlan, params }, { joinParamsToUrl: true });
