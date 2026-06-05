import { defHttp } from '@/utils/http/axios';

enum Api {
  save = '/internal/responsibility/add',
  list = '/internal/responsibility/list',
  edit = '/internal/responsibility/edit',
  detail = '/internal/responsibility/get',
  deleteOne = '/internal/responsibility/del',
  dateCountry = '/cssz/regorgunit/web/tree',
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
export const save = (params) => defHttp.post({ url: Api.save, params });

/**
 * 编辑
 * @param params
 */
export const edit = (params) => defHttp.post({ url: Api.edit, params });

export const saveOrUpdate = (params, isUpdate) => {
  let url = isUpdate ? Api.edit : Api.save;
  return defHttp.post({ url: url, params });
};

/**
 * 获取详情
 * @param id
 */
export const detail = (id) => defHttp.post({ url: `${Api.detail}?id=${id}` });

/**
 * 获取左侧数据
 */
export const dateCountry = () => defHttp.get({ url: Api.dateCountry });

/**
 * 删除单个
 */
export const deleteOne = (params, handleSuccess) => {
  return defHttp.delete({ url: Api.deleteOne, params }, { joinParamsToUrl: true }).then(() => {
    handleSuccess();
  });
};
