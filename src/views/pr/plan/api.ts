import { defHttp } from '@/utils/http/axios';

enum Api {
  getPRPlanList = '/internal/prMaster/list',
  getRegOrgTree = '/cssz/regorgunit/web/tree',
  editPRPlan = '/internal/prMaster/edit',
  getPRPlanDetail = '/internal/prMaster/getById',
  submitPRPlan = '/internal/prMaster/submit',
  getPrSampleFile = '/internal/prMaster/getPrSampleFile',
  addRtFromOther = '/internal/RtMaster/addFromOther',
  deletePRPlan = '/internal/prMaster/delete',
  invalidPRPlan = '/internal/prMaster/cancel',
  generateReport = '/internal/prMaster/generateReport',
  getCheckSubInfo = '/internal/prTask/getDetail',
  executeCheckSub = '/internal/prTask/execute',
  getKcpInfo = '/internal/RtKcpInfo/getKcpInfo',
}

// PR计划列表查询（参数通过 POST body 传递，避免 URL 编码中文问题）
export const getPRPlanList = (params: Record<string, any> = {}) => {
  // 清理空值，避免传递 null、undefined、空字符串
  const cleanedParams: Record<string, any> = {};
  Object.keys(params).forEach((key) => {
    const value = params[key];
    // 跳过空值、null、undefined、空字符串
    if (value !== null && value !== undefined && value !== '') {
      // 跳过数组类型（日期范围已经在 index.vue 中拆分为两个字段）
      if (!Array.isArray(value)) {
        cleanedParams[key] = value;
      }
    }
  });
  return defHttp.post({ url: Api.getPRPlanList, params: cleanedParams }, { joinParamsToUrl: true });
};

/**
 * 获取大区/国家/子公司/作战单元树
 */
export const getRegOrgTree = () => defHttp.get({ url: Api.getRegOrgTree });

/**
 * 编辑PR计划
 */
export const editPRPlan = (params: Record<string, any> = {}) => defHttp.post({ url: Api.editPRPlan, params }, { errorMessageMode: 'none' });

/**
 * 获取PR计划详情
 */
export const getPRPlanDetail = (id) => defHttp.post({ url: `${Api.getPRPlanDetail}?id=${id}` });

/**
 * 提交PR计划
 * @param id 计划ID（数字类型）
 */
export const submitPRPlan = (id: string | number) =>
  defHttp.post({ url: `${Api.submitPRPlan}?id=${id}` }, { successMessageMode: 'none', errorMessageMode: 'none' });

/**
 * 上传文件后解析文件内容（multipart/form-data）
 * @param params FormData，字段：
 *  - file
 *  - param: Blob(JSON.stringify({ samplingId, unitNames }), 'param.json')
 *  - parseParams: JSON.stringify({ samplingId, unitNames })
 * @param headers 可选的请求头对象，会与默认的 Content-Type 合并
 */
export const getPrSampleFile = (params: any, headers?: any) =>
  defHttp.post(
    {
      url: Api.getPrSampleFile,
      params,
      headers: {
        'Content-Type': 'multipart/form-data',
        ...(headers || {}),
      },
    }
    // { successMessageMode: 'none', errorMessageMode: 'none' }
  );

/**
 * PR 缺陷同步到 RT
 */
export const addRtFromOther = (params: any) =>
  defHttp.post({ url: Api.addRtFromOther, params }, { successMessageMode: 'none', errorMessageMode: 'none' });

/**
 * 删除PR计划
 */
export const deletePRPlan = (id: string | number) => defHttp.delete({ url: `${Api.deletePRPlan}?id=${id}` });

/**
 * 作废PR计划
 */
export const invalidPRPlan = (id: string | number) => defHttp.post({ url: `${Api.invalidPRPlan}?id=${id}` });

/**
 * 生成报告
 */
export const generateReport = (id: string | number) => defHttp.post({ url: `${Api.generateReport}?id=${id}` });

/**
 * 获取检查项详情
 */
export const getCheckSubInfo = (params: Record<string, any> = {}) => defHttp.post({ url: Api.getCheckSubInfo, params }, { joinParamsToUrl: true });

/**
 * 执行检查项
 */
export const executeCheckSub = (params: Record<string, any> = {}) =>
  defHttp.post({ url: Api.executeCheckSub, params }, { successMessageMode: 'none', errorMessageMode: 'none' });

/**
 * 获取KCP信息
 */
export const getKcpInfo = (params: Record<string, any> = {}) => defHttp.post({ url: Api.getKcpInfo, params }, { joinParamsToUrl: true });
