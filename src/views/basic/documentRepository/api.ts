import { defHttp } from '@/utils/http/axios';

enum Api {
  save = '/internal/nkfile/add',
  list = '/internal/nkfile/list',
  deleteOne = '/internal/nkfile/del',
  // 批量删除文件记录
  deleteBatch = '/internal/nkfile/batchDelete',
  browse = '/internal/nkfile/browse',
}

/**
 * 查询对应的责任体系人员
 * @param params
 */
export const list = (params) => defHttp.post({ url: Api.list, params });

/**
 * 新增责任体系人员
 * @param params
 */
export const save = (params) => defHttp.post({ url: Api.save, params }, { successMessageMode: 'none' });

/**
 * 删除单个
 */
export const deleteOne = (params, handleSuccess) => {
  return defHttp.post({ url: Api.deleteOne, params }, { joinParamsToUrl: true }).then(() => {
    handleSuccess();
  });
};

/**
 * 删除多个
 */
export const deleteBatch = (params, handleSuccess) => {
  return defHttp.post({ url: Api.deleteBatch, params }, { joinParamsToUrl: true }).then(() => {
    handleSuccess();
  });
};

/**
 * 预览
 */
export const previewApi = (id) => defHttp.get({ url: `${Api.browse}?id=${id}` });

/**
 * 下载文件接口 单个
 */
export const downApi = '/internal/nkfile/downloadFile';
/**
 * 下载文件接口 多个
 */
export const batchDownloadApi = '/internal/nkfile/batchDownload';
