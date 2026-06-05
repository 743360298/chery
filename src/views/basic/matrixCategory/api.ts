import { defHttp } from '@/utils/http/axios';

enum Api {
  List = '/internal/ProcessMatrix/list',
  Add = '/internal/ProcessMatrix/add',
  Edit = '/internal/ProcessMatrix/edit',
  Delete = '/internal/ProcessMatrix/del',
  Detail = '/internal/ProcessMatrix/get',
}

export const getMatrixCategoryList = (params) => defHttp.post({ url: Api.List, params });

export const getMatrixCategoryDetail = (params: { id: string | number }) => defHttp.post({ url: Api.Detail, params }, { joinParamsToUrl: true });

export const saveOrUpdateMatrixCategory = (params, isUpdate = false) => {
  const url = isUpdate ? Api.Edit : Api.Add;
  return defHttp.post(
    { url, params },
    {
      successMessageMode: 'none',
    }
  );
};

export const deleteMatrixCategory = (params: { id: string | number }) => defHttp.delete({ url: Api.Delete, params }, { joinParamsToUrl: true });
