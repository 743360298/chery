import { defHttp } from '@/utils/http/axios';

enum Api {
  flatUnits = '/internal/responsibility/getFlatUnits', // 列表形式查询作战单元-支持搜索大区,国家,子公司,和作战单元
  ctMasterlist = '/internal/CtMaster/list', // 获取CT计划管理列表
  importExcel = '/internal/sampling/importExcel', // 测试抽样
  save = '/internal/CtMaster/add', // 保存
  submitPlan = '/internal/CtMaster/subAdd', // 提交
  edit = '/internal/CtMaster/edit', // 编辑
  detail = '/internal/CtMaster/get', // 详情
  del = '/internal/CtMaster/del', // 删除
  kcpWrappersByMatrixIds = '/internal/kcp/getKcpWrappersByMatrixIds', // 获取KCP信息
  testOA = '/internal/CtMaster/testOA', // 模拟提交OA通过
  kcpRelate = '/internal/CtKcpInfo/getKcpRelate', // CT执行-点击控制点带出关联信息
  voidPlan = '/internal/CtMaster/voidPlan', // 作废CT计划（只有待开始状态的计划可以作废）
  generateReport = '/internal/CtMaster/generateReport', // 生成CT报告

  // ct任务
  taskEdit = '/internal/CtTask/edit', // 保存-CT任务
  mockSubmit = '/internal/CtTask/mockSubmit', // 提交-CT任务

  // 测试复核-BC发起CT任务复核
  submitTaskReview = '/internal/CtTaskReject/subReview', // 提交-测试复核
  saveTaskReview = '/internal/CtTaskReject/saveReview', // 保存-测试复核

  reviewRecord = '/internal/CtTaskReject/list',

  // 新的支持搜索大区,国家,子公司,和作战单元的查询测试人员信息接口
  testerInfoSearch = '/cssz/regorgunit/web/plat/filter/group',

  // ct-任务-执行测试接口-获取详情
  ctCheckInfo = '/internal/CtTask/getInfo',
  // 保存抽样和缺陷数据
  saveCtCheck = '/internal/CtTask/save',
  //查看审批
  viewApproval = '/internal/CtMaster/getJumpLink',
}

/**
 * 删除计划item
 */
export const deleteOne = (params) => defHttp.delete({ url: Api.del, params }, { joinParamsToUrl: true });

/**
 * 列表形式查询作战单元-支持搜索大区,国家,子公司,和作战单元
 * @param params
 */
export const flatUnits = (params) => defHttp.post({ url: Api.flatUnits, params });

/**
 * 获取KCP信息
 * @param params
 */
export const kcpWrappersByMatrixIds = (params) => defHttp.post({ url: Api.kcpWrappersByMatrixIds, params });

/**
 * 测试抽样
 * @param params
 */
export const importExcel = (params, headers) => defHttp.post({ url: Api.importExcel, params, headers });

/**
 * 列表接口
 * @param params
 */
export const ctMasterlist = (params) => defHttp.post({ url: Api.ctMasterlist, params });

/**
 * 详情
 * @param params
 */
export const detail = (params) => defHttp.get({ url: Api.detail, params });

/**
 * 作废CT计划（只有待开始状态的计划可以作废）
 * @param params
 */
export const voidPlan = (params) => defHttp.post({ url: Api.voidPlan, params }, { joinParamsToUrl: true });

/**
 * 生成CT报告生成CT报告
 * @param params
 */
export const generateReport = (params) => defHttp.post({ url: Api.generateReport, params }, { joinParamsToUrl: true, successMessageMode: 'none' });

/**
 * 保存或者更新
 * @param params
 * @param isUpdate
 */
export const saveOrUpdate = (params, isUpdate) => {
  let url = isUpdate ? Api.edit : Api.save;
  return defHttp.post({ url: url, params }, { successMessageMode: 'none' });
};

/**
 * 提交CT计划
 */
export const submitPlan = (params) => defHttp.post({ url: Api.submitPlan, params }, { successMessageMode: 'none' });

/**
 * 提交CT计划OA审批
 */
export const testOA = (params) => defHttp.post({ url: Api.testOA, params }, { joinParamsToUrl: true });

/**
 * CT执行-点击控制点带出关联信息
 */
export const kcpRelate = (params) => defHttp.post({ url: Api.kcpRelate, params }, { joinParamsToUrl: true });

/**
 * 保存-CT任务
 */
export const taskEdit = (params) => defHttp.post({ url: Api.taskEdit, params }, { successMessageMode: 'none' });

/**
 * 提交-CT任务
 */
export const mockSubmit = (params) => defHttp.post({ url: Api.mockSubmit, params }, { successMessageMode: 'none', joinParamsToUrl: true });

/**
 * 测试复核-BC发起CT任务复核 提交
 */
export const submitTaskReview = (params) => defHttp.post({ url: Api.submitTaskReview, params }, { successMessageMode: 'none' });

/**
 * 测试复核-BC发起CT任务复核 保存
 */
export const saveTaskReview = (params) => defHttp.post({ url: Api.saveTaskReview, params }, { successMessageMode: 'none' });

/**
 * 查询复核记录
 */
export const reviewRecord = (params) => defHttp.get({ url: Api.reviewRecord, params });

/**
 * 列表形式查询作战单元-支持搜索大区,国家,子公司,和作战单元
 * @param params
 */
export const testerInfoSearch = (params) => defHttp.get({ url: Api.testerInfoSearch, params });

/**
 * ct-任务-执行测试接口-获取详情
 * @param params
 */
export const ctCheckInfo = (params) => defHttp.post({ url: Api.ctCheckInfo, params });

/**
 * ct-任务-执行测试接口-保存抽样和缺陷数据
 * @param params
 */
export const saveCtCheck = (params) => defHttp.post({ url: Api.saveCtCheck, params });

/**
 * ct-计划-查看审批
 * @param params
 */
export const viewApproval = (params) =>
  defHttp.get<{ success: boolean; message: string; code: number; result: string; timestamp: string }>({ url: Api.viewApproval, params });
