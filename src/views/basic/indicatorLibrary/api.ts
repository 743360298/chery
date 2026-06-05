import { defHttp } from '@/utils/http/axios';

enum Api {
  list = '/internal/indicatorInfo/list',
  add = '/internal/indicatorInfo/add',
  edit = '/internal/indicatorInfo/edit',
  detail = '/internal/indicatorInfo/get',
  delete = '/internal/indicatorInfo/delete',
  export = '/internal/indicatorInfo/export',
  importExcel = '/chery/internal/indicatorInfo/import',
  toggleStatus = '/internal/indicatorInfo/toggleStatus',
}

export const list = (params) => defHttp.post({ url: Api.list, params });

export const changeStatus = (params) => defHttp.post({ url: Api.toggleStatus, params }, { joinParamsToUrl: true });

export const addApi = (params) =>
  defHttp.post(
    { url: Api.add, params },
    {
      isTransformResponse: false,
    }
  );

export const editApi = (params) =>
  defHttp.post(
    { url: Api.edit, params },
    {
      isTransformResponse: false,
    }
  );

export const getExportUrl = Api.export;

export const getImportUrl = Api.importExcel;

export const deleteApi = (params) => defHttp.delete({ url: Api.delete, params }, { joinParamsToUrl: true });

// 处理后再输出
export const getDetailApi = async (params: { id: string | number }) => {
  // 先处理参数，再调用接口
  const res = await defHttp.get({ url: Api.detail, params }, { joinParamsToUrl: true });
  const data = { ...res, deptIds: res.deptIds.split(','), sourceSystem: res.sourceSystem ? res.sourceSystem.split(',') : [] };
  return data;
};
