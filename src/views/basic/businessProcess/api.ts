import { defHttp } from '@/utils/http/axios';

enum Api {
  save = '/internal/basics/add',
  list = '/internal/basics/getTree',
  edit = '/internal/basics/edit',
  detail = '/internal/basics/get',
  changeStatus = '/internal/basics/changeStatus',
  deleteOne = '/internal/basics/del',
  getRegOrgTree = '/cssz/regorgunit/web/tree', // 获取区域/国家/子公司/作战单元树
}

/**
 * 列表接口
 * @param params
 */
export const list = (params) => defHttp.post({ url: Api.list, params });

/**
 * 新增流程节点
 * @param params
 */
export const save = (params) => defHttp.post({ url: Api.save, params }, { successMessageMode: 'none' });

/**
 * 编辑
 * @param params
 */
export const update = (params) => defHttp.post({ url: Api.edit, params });

/**
 * 获取详情
 * @param params
 */
export const detail = (id) => defHttp.post({ url: `${Api.detail}?id=${id}` });

/**
 * 切换流程节点状态（启用⇄禁用）
 * @param id
 */
export const changeStatusApi = (id) => defHttp.post({ url: `${Api.changeStatus}?id=${id}` });

/**
 * 删除单个
 */
export const deleteOne = (params, handleSuccess) => {
  return defHttp.delete({ url: Api.deleteOne, params }, { joinParamsToUrl: true }).then(() => {
    handleSuccess();
  });
};

/**
 * 获取区域/国家/子公司/作战单元树
 */
export const getRegOrgTree = () => defHttp.get({ url: Api.getRegOrgTree });
