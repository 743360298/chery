import { defHttp } from '@/utils/http/axios';

enum Api {
  getRuleList = '/internal/rule/list', // 获取规则列表
  exportXls = '/cssz/subsidiaryMaster/exportXls', // 导出
  importExcel = '/cssz/subsidiaryMaster/importExcel', // 导入
  addRule = '/internal/rule/add', // 新增
  updateRule = '/internal/rule/edit', // 更新
  deleteRule = '/internal/rule/del', // 删除
  getRuleDetail = '/internal/rule/get', //详情
  changeStatus = '/internal/rule/changeStatus', //切换状态
}

/**
 * 列表接口
 * @param params
 */
export const getRuleList = (params) => defHttp.post({ url: Api.getRuleList, params });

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
 * 获取规则详情接口
 * @param params
 */
export const getRuleDetail = (params) => defHttp.post({ url: `${Api.getRuleDetail}?id=${params.id}`, params });

/**
 * 新增接口
 * @param params
 */
export const addRule = (params) => defHttp.post({ url: Api.addRule, params }, { successMessageMode: 'none' });

/**
 * 更新接口
 * @param params
 */
export const updateRule = (params) => defHttp.post({ url: Api.updateRule, params });

/**
 * 删除接口
 * @param params
 */
export const deleteRule = (params) => defHttp.delete({ url: `${Api.deleteRule}?id=${params.id}`, params });

/**
 * 切换流程节点状态（启用⇄禁用）
 * @param id
 */
export const changeRuleStatus = (id) => defHttp.post({ url: `${Api.changeStatus}?id=${id}` });

// /**
//  * 批量删除接口
//  * @param params
//  */
// export const deleteRuleBatch = (params) => defHttp.post({ url: Api.deleteRuleBatch, params });
