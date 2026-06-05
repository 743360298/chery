import { defHttp } from '@/utils/http/axios';

enum Api {
  getReportManagementList = '/internal/RtReport/list', // 获取Report管理列表
  publishReport = '/internal/RtReport/publishReport', // 发布RT报告
  rectifyEnd = '/internal/RtMaster/rectifyEnd', // RT报告详情---RT整改结束步骤的接口
}

/**
 * 列表接口
 * @param params
 */
export const getReportManagementList = (params) => defHttp.post({ url: Api.getReportManagementList, params });

/**
 * 发布RT报告接口
 * @param params { id: number }
 */
export const publishReport = (params) => defHttp.post({ url: Api.publishReport, params }, { joinParamsToUrl: true, successMessageMode: 'none' });

/**
 * 获取RT报告详情接口
 * @param params { id: number }
 */
export const getReportDetail = (params) => defHttp.post({ url: Api.rectifyEnd, params }, { joinParamsToUrl: true });
