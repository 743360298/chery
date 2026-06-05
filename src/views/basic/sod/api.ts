import { defHttp } from '@/utils/http/axios';

enum Api {
  getSodList = '/internal/sod/list', // 获取SOD列表
  exportXls = '/cssz/subsidiaryMaster/exportXls', // 导出
  importExcel = '/cssz/subsidiaryMaster/importExcel', // 导入
  addSod = '/internal/sod/add', // 新增SOD
  updateSod = '/internal/sod/edit', // 更新SOD
  getSodDetail = '/internal/sod/get', // 获取SOD详情
  deleteSod = '/internal/sod/del', // 删除SOD
  changeSodStatus = '/internal/sod/changeStatus', // 切换SOD状态
}

/**
 * 列表接口
 * @param params
 */
export const getSodList = (params) => defHttp.post({ url: Api.getSodList, params });

/**
 * 导出接口 URL
 */
export const getExportUrl = Api.exportXls;

/**
 * 导入接口 URL（需要时取消注释）
 */
export const getImportUrl = Api.importExcel;

/**
 * 新增或者更新SOD接口
 * @param params
 * @param isUpdate 是否为更新操作，默认为false（新增）
 */
export const saveOrUpdateSod = (params, isUpdate = false) => {
  const url = isUpdate ? Api.updateSod : Api.addSod;
  return defHttp.post(
    { url, params },
    {
      successMessageMode: 'none', // 不显示成功提示
    }
  );
};

/**
 * 获取SOD详情接口
 * @param params
 */
export const getSodDetail = (params) => defHttp.post({ url: Api.getSodDetail, params }, { joinParamsToUrl: true });

/**
 * 删除SOD接口
 * @param params { id: number }
 */
export const deleteSod = (params) => defHttp.delete({ url: Api.deleteSod, params }, { joinParamsToUrl: true });

// /**
//  * 批量删除SOD接口
//  * @param params
//  */
// export const deleteSodBatch = (params) => defHttp.post({ url: Api.deleteSodBatch, params });

/**
 * 切换SOD状态接口
 * @param params
 */
export const changeSodStatus = (params) => defHttp.post({ url: Api.changeSodStatus, params }, { joinParamsToUrl: true });
