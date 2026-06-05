import { defHttp } from '@/utils/http/axios';

enum Api {
  getRTManagementList = '/internal/RtMaster/list', // 获取RT管理列表
  exportXls = '/cssz/subsidiaryMaster/exportXls', // 导出
  importExcel = '/cssz/subsidiaryMaster/importExcel', // 导入
  getTree = '/internal/basics/getTree', // 获取树形数据
  getRtDetail = '/internal/rt/get', // 获取RT详情
  updateRt = '/internal/RtMaster/edit', // 更新RT
  deleteRt = '/internal/RtMaster/del', // 删除RT
  changeStatus = '/internal/rt/changeStatus', // 启用/禁用RT状态
  getProcessInfo = '/internal/basics/get', // 获取流程信息详情
  getRiskInfo = '/internal/rt/getRiskInfo', // 获取风险点列表
  getRiskInfoById = '/internal/rt/getRiskInfoByld', // 根据ID获取风险信息
  getProcessMatrixList = '/internal/ProcessMatrix/list', // 获取内控矩阵分类列表

  getFileList = '/internal/RtKcpInfo/listOwner', // 获取流程OWNER
  getFlatUnits = '/internal/responsibility/getFlatUnits', //获取作战单元
  getControlPointList = '/internal/RtKcpInfo/listByRtMasterId', // 获取控制点列表
  handleOaCallback = '/internal/RtMaster/handleOaCallback', // OA回调
  getTopTimeAndInitiator = '/internal/RtMaster/getTopTimeAndInitiator', //查询承诺关闭时间
  getSpecialCloseDetail = '/internal/RtMaster/getSpecial', // 获取特殊关闭详情
  specialCloseSubmit = '/internal/RtMaster/specialSubmit', // 特殊关闭 --- 提交
  handleOaCallbackSimulate = '/internal/RtMaster/handleOaCallbackSimulate', // 模拟OA回调
  getRegOrgTree = '/cssz/regorgunit/web/tree', // 获取区域/国家/子公司/作战单元树
  getOperationLog = '/internal/OperationLog/get', // 获取操作记录

  //保存的接口
  rectifyInitiate = '/internal/RtMaster/add', // 整改发起 --- 保存（新增）
  rectifyInitiateSubmit = '/internal/RtMaster/addSubmit', // 整改发起 --- 提交（编辑）

  rectifyAssign = '/internal/RtMaster/rectifyAssign', // 整改分配
  rectifyAssignSubmit = '/internal/RtMaster/rectifyAssignSubmit', // 整改分配 --- 提交

  rectifyRootCause = '/internal/RtMaster/rectifyRootCause', // 根因分析
  rectifyRootCauseSubmit = '/internal/RtMaster/rectifyRootCauseSubmit', // 根因分析 --- 提交
  getRejectInfo = '/internal/RtMaster/getRejectInfo', //驳回记录

  rectifyMeasure = '/internal/RtMaster/rectifyMeasure', // 整改措施
  rectifyMeasureSubmit = '/internal/RtMaster/rectifyMeasureSubmit', // 整改措施 --- 提交

  rectifyExecution = '/internal/RtMaster/rectifyExecute', // 整改执行
  rectifyExecutionSubmit = '/internal/RtMaster/rectifyExecuteSubmit', // 整改执行 --- 提交

  rectifyAcceptance = '/internal/RtCheck/checkSave', // 整改验收
  rectifyAcceptanceSubmit = '/internal/RtCheck/checkSubmit', // 整改验收 --- 提交

  getPostponeDetail = '/internal/RtPostpones/get', //延期获取详情
  rectifyPostpone = '/internal/RtPostpones/add', //延期保存
  rectifyPostponeSubmit = '/internal/RtPostpones/submit', //延期提交

  // rectifyClosure = '/internal/RtMaster/rectifyClosure', // 整改结束

  // 获取各步骤详情接口
  getInitiateDetail = '/internal/RtMaster/get', // 获取整改发起详情

  getAssignDetail = '/internal/RtMaster/getAssign', // 获取整改分配详情

  getAnalysisDetail = '/internal/RtMaster/getRootCause', // 获取根因分析详情

  getMeasureDetail = '/internal/RtMaster/getMeasure', // 获取整改措施详情

  // getExecutionDetail = '/internal/RtMaster/getExecute', // 获取整改执行列表
  // getCheck = '/internal/RtMaster/getDetail', // 获取整改执行列表--详情
  // getExecuteDetail = '/internal/RtMaster/getExecute', // 获取整改执行记录列表
  getExecuteDetailById = '/internal/RtMaster/getDetail', // 获取整改执行记录详情

  getCheckDetail = '/internal/RtCheck/get', // 根据任务主ID查询Rt验收记录
  getCheckDetailById = '/internal/RtCheck/historyGet', // 验收记录
  getSamplingList = '/internal/sampling/list', // 抽样方案分页查询
  samplingImportExcel = '/internal/sampling/importExcel', // 抽样接口

  getClosureDetail = '/internal/RtMaster/rectifyEnd', // 获取整改结束详情

  generateReport = '/internal/RtMaster/generateReport', // 生成报告

  // rt-任务-执行测试接口-获取详情
  rtCheckInfo = '/internal/RtCheck/getInfo',
  // 保存抽样和缺陷数据
  saveRtCheck = '/internal/RtCheck/save',
}

/**
 * 列表接口
 * @param params
 */
export const getRTManagementList = (params) => defHttp.post({ url: Api.getRTManagementList, params });

/**
 * 导出接口 URL
 */
export const getExportUrl = Api.exportXls;

/**
 * 导入接口 URL（需要时取消注释）
 */
export const getImportUrl = Api.importExcel;

/**
 * 获取树形数据接口
 * @param params
 */
export const getTree = (params?) => defHttp.post({ url: Api.getTree, params });

/**
 * 获取RT详情接口
 * @param params
 */
export const getRtDetail = (params) => defHttp.post({ url: Api.getRtDetail, params }, { joinParamsToUrl: true });

/**
 * 删除RT接口
 * @param params { id: number }
 */
export const deleteRt = (params) => defHttp.delete({ url: Api.deleteRt, params }, { joinParamsToUrl: true });

// /**
//  * 批量删除RT接口
//  * @param params
//  */
// export const deleteRtBatch = (params) => defHttp.post({ url: Api.deleteRtBatch, params });

/**
 * 启用/禁用RT状态接口（自动切换）
 * @param params { id: number }
 */
export const changeStatus = (params) => defHttp.post({ url: Api.changeStatus, params }, { joinParamsToUrl: true });

/**
 * 获取内控文件列表接口
 * @param params 搜索参数
 */
export const getInternalFileList = (params) => defHttp.post({ url: '/internal/nkfile/list', params });

/**
 * 获取流程信息详情接口
 * @param params { businessDomain: string, processNodeId: string }
 */
export const getProcessInfo = (params) => defHttp.post({ url: Api.getProcessInfo, params }, { joinParamsToUrl: true });

/**
 * 获取风险点列表接口
 * @param params 搜索参数
 */
export const getRiskInfo = (params?) => defHttp.post({ url: Api.getRiskInfo, params });

/**
 * 根据ID获取风险信息详情接口
 * @param params { id: number }
 */
export const getRiskInfoById = (params) => defHttp.post({ url: Api.getRiskInfoById, params }, { joinParamsToUrl: true });

/**
 * 获取流程OWNER列表接口
 * @param params 搜索参数
 */
export const getFileList = (params?) => defHttp.post({ url: Api.getFileList, params }, { successMessageMode: 'none', errorMessageMode: 'none' });

/**
 * 获取作战单元列表接口
 * @param params 搜索参数
 */
export const getFlatUnits = (params?) => defHttp.post({ url: Api.getFlatUnits, params });

/**
 * 获取控制点列表接口
 * @param params 搜索参数
 */
export const getControlPointList = (params?) =>
  defHttp.post({ url: Api.getControlPointList, params }, { successMessageMode: 'none', errorMessageMode: 'none' });

/**
 * 获取内控矩阵分类列表接口
 * @param params 搜索参数
 */
export const getProcessMatrixList = (params?) => defHttp.post({ url: Api.getProcessMatrixList, params });

/**
 * 整改发起保存接口
 * @param params
 */
export const rectifyInitiate = (params) => defHttp.post({ url: Api.rectifyInitiate, params }, { successMessageMode: 'none' });

/**
 * 整改发起提交接口
 * @param params
 */
export const rectifyInitiateSubmit = (params) => defHttp.post({ url: Api.rectifyInitiateSubmit, params }, { successMessageMode: 'none' });

/**
 * 整改分配接口
 * @param params
 */
export const rectifyAssign = (params) => defHttp.post({ url: Api.rectifyAssign, params }, { successMessageMode: 'none' });

/**
 * 整改分配提交接口
 * @param params
 */
export const rectifyAssignSubmit = (params) => defHttp.post({ url: Api.rectifyAssignSubmit, params }, { successMessageMode: 'none' });

/**
 * 根因分析保存接口
 * @param params
 */
export const rectifyRootCause = (params) => defHttp.post({ url: Api.rectifyRootCause, params }, { successMessageMode: 'none' });

/**
 * 根因分析提交接口
 * @param params
 */
export const rectifyRootCauseSubmit = (params) => defHttp.post({ url: Api.rectifyRootCauseSubmit, params }, { successMessageMode: 'none' });

/**
 * 驳回记录接口
 * @param params
 */
export const getRejectInfo = (params) => defHttp.post({ url: Api.getRejectInfo, params }, { joinParamsToUrl: true });

/**
 * 获取大区/国家/子公司/作战单元树
 */
export const getRegOrgTree = () => defHttp.get({ url: Api.getRegOrgTree });

/**
 * 整改措施保存接口
 * @param params
 */
export const rectifyMeasure = (params) => defHttp.post({ url: Api.rectifyMeasure, params }, { successMessageMode: 'none' });

/**
 * 整改措施提交接口
 * @param params
 */
export const rectifyMeasureSubmit = (params) => defHttp.post({ url: Api.rectifyMeasureSubmit, params }, { successMessageMode: 'none' });

/**
 * 整改执行接口
 * @param params
 */
export const rectifyExecution = (params) => defHttp.post({ url: Api.rectifyExecution, params }, { successMessageMode: 'none' });

/**
 * 整改执行提交接口
 * @param params
 */
export const rectifyExecutionSubmit = (params) => defHttp.post({ url: Api.rectifyExecutionSubmit, params }, { successMessageMode: 'none' });

/**
 * 延期保存接口
 * @param params
 */
export const rectifyPostpone = (params) => defHttp.post({ url: Api.rectifyPostpone, params }, { successMessageMode: 'none' });

/**
 * 延期提交接口
 * @param params
 */
export const rectifyPostponeSubmit = (params) => defHttp.post({ url: Api.rectifyPostponeSubmit, params }, { successMessageMode: 'none' });

/**
 * 整改验收接口
 * @param params
 */
export const rectifyAcceptance = (params) => defHttp.post({ url: Api.rectifyAcceptance, params }, { successMessageMode: 'none' });

/**
 * 整改验收提交接口
 * @param params
 */
export const rectifyAcceptanceSubmit = (params) => defHttp.post({ url: Api.rectifyAcceptanceSubmit, params }, { successMessageMode: 'none' });

//-------------------------------------------------详情接口-------------------------------------------------

/**
 * 获取整改发起详情接口
 * @param params { id: number }
 */
export const getInitiateDetail = (params) => defHttp.post({ url: Api.getInitiateDetail, params }, { joinParamsToUrl: true });

/**
 * 获取整改分配详情接口
 * @param params { id: number }
 */
export const getAssignDetail = (params) => defHttp.post({ url: Api.getAssignDetail, params }, { joinParamsToUrl: true });

/**
 * 获取根因分析详情接口
 * @param params { id: number }
 */
export const getAnalysisDetail = (params) => defHttp.post({ url: Api.getAnalysisDetail, params }, { joinParamsToUrl: true });

/**
 * 获取整改措施详情接口
 * @param params { id: number }
 */
export const getMeasureDetail = (params) => defHttp.post({ url: Api.getMeasureDetail, params }, { joinParamsToUrl: true });

/**
 * 获取整改执行详情接口
 * @param params { id: number }
 */
// export const getExecutionDetail = (params) => defHttp.post({ url: Api.getExecutionDetail, params }, { joinParamsToUrl: true });

/**
 * 获取整改执行记录列表接口
 * @param params { id: number }
 */
// export const getExecuteDetail = (params) => defHttp.post({ url: Api.getExecuteDetail, params }, { joinParamsToUrl: true });

/**
 * 获取整改执行记录详情接口
 * @param params { id: number }
 */
export const getExecuteDetailById = (params) => defHttp.post({ url: Api.getExecuteDetailById, params }, { joinParamsToUrl: true });

/**
 * 整改延期详情接口
 * @param params
 */
export const getPostponeDetail = (params) => defHttp.post({ url: Api.getPostponeDetail, params }, { joinParamsToUrl: true });

/**
 * 获取整改验收详情接口
 * @param params { id: number }
 */
export const getCheckDetail = (params) => defHttp.post({ url: Api.getCheckDetail, params }, { joinParamsToUrl: true });

/**
 * 获取整改验收详情接口--详情
 * @param params { id: number }
 */
export const getCheckDetailById = (params) => defHttp.post({ url: Api.getCheckDetailById, params }, { joinParamsToUrl: true });

/**
 * 抽样接口
 * @param params FormData 或普通参数
 * @param headers 请求头（可选）
 */
export const samplingImportExcel = (params, headers?) => defHttp.post({ url: Api.samplingImportExcel, params, headers });

/**
 * 获取整改结束详情接口
 * @param params { id: number }
 */
export const getClosureDetail = (params) => defHttp.post({ url: Api.getClosureDetail, params }, { joinParamsToUrl: true });

/**
 * OA回调接口
 * @param params
 */
export const handleOaCallback = (params) => defHttp.post({ url: Api.handleOaCallback, params });

/**
 * 查询承诺关闭时间接口
 * @param params
 */
export const getTopTimeAndInitiator = (params) => defHttp.post({ url: Api.getTopTimeAndInitiator, params }, { joinParamsToUrl: true });

/**
 * 获取抽样方案列表接口（分页查询）
 * @param params { pageNo: number, pageSize: number, schemeCode?: string, schemeName?: string }
 */
export const getSamplingList = (params) => defHttp.post({ url: Api.getSamplingList, params });

/**
 * 获取特殊关闭详情接口
 * @param params { id: number }
 */
export const getSpecialCloseDetail = (params) => defHttp.post({ url: Api.getSpecialCloseDetail, params }, { joinParamsToUrl: true });

/**
 * 特殊关闭提交接口
 * @param params
 */
export const specialCloseSubmit = (params) => defHttp.post({ url: Api.specialCloseSubmit, params }, { successMessageMode: 'none' });

/**
 * 模拟OA回调接口
 * @param params
 */
export const handleOaCallbackSimulate = (params) => defHttp.post({ url: Api.handleOaCallbackSimulate, params }, { successMessageMode: 'none' });

/**
 * 获取操作记录接口
 * @param params { id: number } - RT主表ID
 */
export const getOperationLog = (params) => defHttp.post({ url: Api.getOperationLog, params }, { joinParamsToUrl: true });

/**
 * 生成报告接口
 * @param params
 */
export const generateReport = (params) => defHttp.post({ url: Api.generateReport, params }, { joinParamsToUrl: true, successMessageMode: 'none' });

/**
 * rt-任务-执行测试接口-获取详情
 * @param params
 */
export const rtCheckInfo = (params) => defHttp.post({ url: Api.rtCheckInfo, params });

/**
 * rt-任务-执行测试接口-保存抽样和缺陷数据
 * @param params
 */
export const saveRtCheck = (params) => defHttp.post({ url: Api.saveRtCheck, params });
