import { defHttp } from '@/utils/http/axios';

enum Api {
  list = '/internal/SacaTask/list', // 获取SACA任务管理列表
  getRTManagementList = '/internal/RtMaster/list', // 获取RT管理列表
  exportXls = '/cssz/subsidiaryMaster/exportXls', // 导出
  importExcel = '/cssz/subsidiaryMaster/importExcel', // 导入
  getPm = '/internal/SacaTask/getPm', // 获取待办页详情
  savePm = '/internal/SacaTask/savePm', // 保存待办页
  submitPm = '/internal/SacaTask/submitPm', // 提交待办页
  submitSacaMaster = '/internal/SacaMaster/Submit', // sp
  getOperationLog = '/internal/OperationLog/get', // 获取操作记录
  getKcpInfo = '/internal/RtKcpInfo/getKcpInfo', // 获取KCP信息
  generateReport = '/internal/SacaTask/generateReport', // 生成报告

  addSacaMaster = '/internal/SacaMaster/add', // 发起评估-新增/编辑---保存接口
  subSacaMaster = '/internal/SacaMaster/subAdd', // 发起评估-新增/编辑---提交接口

  saveBusinessAssessment = '/internal/SacaTask/save', // 业务评估-新增/编辑---保存接口
  subBusinessAssessment = '/internal/SacaTask/submit', // 业务评估-新增/编辑---提交接口

  saveRiskIdentification = '/internal/SacaTaskRiskInfo/save', // 风险识别-新增/编辑---保存接口
  subRiskIdentification = '/internal/SacaTaskRiskInfo/submit', // 风险识别-新增/编辑---提交接口

  saveDefectJudgment = '/internal/SacaTaskDefect/save', // 缺陷判断-新增/编辑---保存接口
  subDefectJudgment = '/internal/SacaTaskDefect/submit', // 缺陷判断-新增/编辑---提交接口

  saveAssessmentAcceptance = saveBusinessAssessment, // 评估验收-新增/编辑---保存接口
  subAssessmentAcceptance = subBusinessAssessment, // 评估验收-新增/编辑---提交接口

  getInitiateDataUrl = '/internal/SacaMaster/get', //获取-发起评估步骤-数据-地址
  getBusinessAssessmentDataUrl = '/internal/SacaTask/get', //获取-业务评估步骤-数据-地址
  getRiskIdentificationDataUrl = '/internal/SacaTaskRiskInfo/get', //获取-风险识别步骤-数据-地址
  getDefectJudgmentDataUrl = '/internal/SacaTaskDefect/get', //获取-缺陷判断步骤-数据-地址
  getAssessmentAcceptanceDataUrl = getBusinessAssessmentDataUrl, //获取-评估验收步骤-数据-地址
  getAssessmentCompletionDataUrl = '/internal/SacaTask/getAllFiles', //获取-评估完成步骤-数据-地址
  getAllFiles = '/internal/SacaTask/getAllFiles', //获取-所有文件
}

/**
 * 列表接口
 * @param params
 */
export const list = (params) => defHttp.post({ url: Api.list, params });

/**
 * 导出接口 URL
 */
export const getExportUrl = Api.exportXls;

/**
 * 导入接口 URL
 */
export const getImportUrl = Api.importExcel;

/**
 * 获取待办页详情接口
 * @param params
 */
export const getPmApi = (params) => defHttp.get({ url: Api.getPm, params }, { successMessageMode: 'none' });

/**
 * 保存待办页接口
 * @param params
 */
export const savePmApi = (params) =>
  defHttp.post({ url: Api.savePm, params }, { successMessageMode: 'none', errorMessageMode: 'none', isTransformResponse: false });

/**
 * 提交待办页接口
 * @param params
 */
export const submitPmApi = (params) =>
  defHttp.post({ url: Api.submitPm, params }, { successMessageMode: 'none', errorMessageMode: 'none', isTransformResponse: false });

/**
 * 模拟OA回调接口
 * @param params
 */
export const handleOaCallbackSimulateApi = (params) => defHttp.post({ url: Api.submitSacaMaster, params }, { joinParamsToUrl: true });

/**
 * 获取操作记录接口
 * @param params { id: number } - RT主表ID
 */
export const getOperationLog = (params) => defHttp.post({ url: Api.getOperationLog, params }, { joinParamsToUrl: true, successMessageMode: 'none' });

/**
 * 获取KCP信息接口
 * @param params
 */
export const getKcpInfoApi = (params) => defHttp.post({ url: Api.getKcpInfo, params }, { joinParamsToUrl: true, successMessageMode: 'none' });

/**
 * 生成报告接口
 * @param params
 */
export const generateReportApi = (params) => defHttp.post({ url: Api.generateReport, params }, { joinParamsToUrl: true, isTransformResponse: false });

/**
 * 计划发起新增/保存
 * @param params
 */
export const addSacaMasterApi = (params) =>
  defHttp.post({ url: Api.addSacaMaster, params }, { successMessageMode: 'none', isTransformResponse: false });

/**
 * 计划发起提交接口
 * @param params
 */
export const subSacaMasterApi = (params) =>
  defHttp.post({ url: Api.subSacaMaster, params }, { successMessageMode: 'none', isTransformResponse: false });

/**
 * 业务评估-新增/编辑---保存接口
 * @param params
 */
export const saveBusinessAssessmentApi = (params) =>
  defHttp.post({ url: Api.saveBusinessAssessment, params }, { successMessageMode: 'none', isTransformResponse: false });

/**
 * 业务评估-新增/编辑---提交接口
 * @param params
 */
export const subBusinessAssessmentApi = (params) =>
  defHttp.post({ url: Api.subBusinessAssessment, params }, { successMessageMode: 'none', isTransformResponse: false });

/**
 * 风险识别-新增/编辑---保存接口
 * @param params
 */
export const saveRiskIdentificationApi = (params) =>
  defHttp.post({ url: Api.saveRiskIdentification, params }, { successMessageMode: 'none', isTransformResponse: false });

/**
 * 风险识别-新增/编辑---提交接口
 * @param params
 */
export const subRiskIdentificationApi = (params) =>
  defHttp.post({ url: Api.subRiskIdentification, params }, { successMessageMode: 'none', isTransformResponse: false });

/**
 * 缺陷判断-新增/编辑---保存接口
 * @param params
 */
export const saveDefectJudgmentApi = (params) =>
  defHttp.post({ url: Api.saveDefectJudgment, params }, { successMessageMode: 'none', isTransformResponse: false });

/**
 * 缺陷判断-新增/编辑---提交接口
 * @param params
 */
export const subDefectJudgmentApi = (params) =>
  defHttp.post({ url: Api.subDefectJudgment, params }, { successMessageMode: 'none', isTransformResponse: false });

/**
 * 评估验收-新增/编辑---保存接口
 * @param params
 */
export const saveAssessmentAcceptanceApi = (params) =>
  defHttp.post({ url: Api.saveAssessmentAcceptance, params }, { successMessageMode: 'none', isTransformResponse: false });

/**
 * 评估验收-新增/编辑---提交接口
 * @param params
 */
export const subAssessmentAcceptanceApi = (params) =>
  defHttp.post({ url: Api.subAssessmentAcceptance, params }, { successMessageMode: 'none', isTransformResponse: false });

/**
 * 获取-发起评估步骤-数据接口
 * @param params
 */
export const getInitiateDataApi = (params) =>
  defHttp.post({ url: Api.getInitiateDataUrl, params }, { joinParamsToUrl: true, successMessageMode: 'none' });
/**
 * 获取-业务评估步骤-数据接口
 * @param params
 */
export const getBusinessAssessmentDataApi = (params) =>
  defHttp.get({ url: Api.getBusinessAssessmentDataUrl, params }, { joinParamsToUrl: true, successMessageMode: 'none' });
/**
 * 获取-风险识别步骤-数据接口
 * @param params
 */
export const getRiskIdentificationDataApi = (params) =>
  defHttp.get({ url: Api.getRiskIdentificationDataUrl, params }, { joinParamsToUrl: true, successMessageMode: 'none' });
/**
 * 获取-缺陷判断步骤-数据接口
 * @param params
 */
export const getDefectJudgmentDataApi = (params) =>
  defHttp.get({ url: Api.getDefectJudgmentDataUrl, params }, { joinParamsToUrl: true, successMessageMode: 'none' });
/**
 * 获取-评估验收步骤-数据接口
 * @param params
 */
export const getAssessmentAcceptanceDataApi = (params) =>
  defHttp.get({ url: Api.getAssessmentAcceptanceDataUrl, params }, { joinParamsToUrl: true, successMessageMode: 'none' });
/**
 * 获取-评估完成步骤-数据接口
 * @param params
 */
export const getAssessmentCompletionDataApi = (params) =>
  defHttp.get({ url: Api.getAssessmentCompletionDataUrl, params }, { joinParamsToUrl: true, successMessageMode: 'none' });
