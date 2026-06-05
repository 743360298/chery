import { defHttp } from '@/utils/http/axios';

enum Api {
  list = '/internal/RectifyMaster/standingList', // 缺陷台账-列表
  saveAndUpdate = '/internal/RectifyMaster/add', // 发起整改-保存提交编辑

  // 获取缺陷
  getAuditIssues = '/audit/AuditIssue/getIds',
  getRectifyMaster = '/internal/RectifyMaster/getIds',

  saveHandmade = '/internal/RectifyIssue/Handmade/save', // 保存手工缺陷
  submitHandmade = '/internal/RectifyIssue/Handmade/submit', // 提交手工缺陷
  detailHandmade = '/internal/RectifyIssue/Handmade/get', // 获取手工缺陷详情
  delHandmade = '/internal/RectifyIssue/Handmade/delete', // 删除手工缺陷(草稿状态)
}

/**
 * 列表接口
 * @param params
 */
export const list = (params) => defHttp.post({ url: Api.list, params });

/**
 * 保存提交编辑
 * @param params
 */
export const saveAndUpdate = (params) => defHttp.post({ url: Api.saveAndUpdate, params });

/**
 * 获取缺陷
 * @param params
 */
export const getAuditIssueApi = (params) => defHttp.post({ url: Api.getAuditIssues, params });
// 获取手工添加的缺陷
export const getRectifyMasterIssuesApi = (params) => defHttp.post({ url: Api.getRectifyMaster, params });

/**
 * 获取手工缺陷详情
 * @param params
 */
export const detailHandmade = (params) => defHttp.post({ url: Api.detailHandmade, params }, { joinParamsToUrl: true });

/**
 * 保存&提交手工缺陷
 * @param params
 * @param isSubmit
 */
export const saveOrSubmit = (params, isSubmit = false) => {
  const url = isSubmit ? Api.submitHandmade : Api.saveHandmade;
  return defHttp.post(
    { url, params },
    {
      successMessageMode: 'none', // 不显示成功提示
    }
  );
};

/**
 * 删除手工缺陷(草稿状态)
 */
export const deleteOne = (params) => defHttp.delete({ url: Api.delHandmade, params }, { joinParamsToUrl: true });
