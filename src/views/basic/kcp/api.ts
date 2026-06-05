import { defHttp } from '@/utils/http/axios';

enum Api {
  getKcpList = '/internal/kcp/list', // 获取KCP列表
  exportXls = '/cssz/subsidiaryMaster/exportXls', // 导出
  importExcel = '/chery/internal/kcp/importExcel', // 导入
  getTree = '/internal/basics/getEnabledTree', // 获取树形数据
  getKcpDetail = '/internal/kcp/get', // 获取KCP详情
  addKcp = '/internal/kcp/add', // 新增KCP
  updateKcp = '/internal/kcp/edit', // 更新KCP
  deleteKcp = '/internal/kcp/del', // 删除KCP
  changeStatus = '/internal/kcp/changeStatus', // 启用/禁用KCP状态
  getProcessInfo = '/internal/basics/get', // 获取流程信息详情
  getRiskInfo = '/internal/kcp/getRiskInfo', // 获取风险点列表
  getRiskInfoById = '/internal/kcp/getRiskInfoByld', // 根据ID获取风险信息
  getProcessMatrixList = '/internal/ProcessMatrix/list', // 获取流程矩阵列表
  browse = '/internal/nkfile/browse', // 预览

  // 根据风险ids查询风险详情
  riskInfoByIds = '/risk/RkList/queryByIds',
}

/**
 * 列表接口
 * @param params
 */
export const getKcpList = (params) => defHttp.post({ url: Api.getKcpList, params });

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
 * 获取KCP详情接口
 * @param params
 */
export const getKcpDetail = (params) => defHttp.post({ url: Api.getKcpDetail, params }, { joinParamsToUrl: true });

/**
 * 新增或者更新KCP接口
 * @param params
 * @param isUpdate 是否为更新操作，默认为false（新增）
 */
export const saveOrUpdateKcp = (params, isUpdate = false) => {
  const url = isUpdate ? Api.updateKcp : Api.addKcp;
  return defHttp.post(
    { url, params },
    {
      successMessageMode: 'none', // 不显示成功提示
    }
  );
};

/**
 * 删除KCP接口
 * @param params { id: number }
 */
export const deleteKcp = (params) => defHttp.delete({ url: Api.deleteKcp, params }, { joinParamsToUrl: true });

// /**
//  * 批量删除KCP接口
//  * @param params
//  */
// export const deleteKcpBatch = (params) => defHttp.post({ url: Api.deleteKcpBatch, params });

/**
 * 启用/禁用KCP状态接口（自动切换）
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
 * 获取流程矩阵列表
 */
export const getProcessMatrixList = (params?) => defHttp.post({ url: Api.getProcessMatrixList, params }, { joinParamsToUrl: true });

/**
 * 预览
 */
export const previewApi = (id) => defHttp.get({ url: `${Api.browse}?id=${id}` });

/**
 * 根据风险ids查询风险详情
 */
export const riskInfoByIds = (params?) => defHttp.post({ url: Api.riskInfoByIds, params }, { joinParamsToUrl: true });
