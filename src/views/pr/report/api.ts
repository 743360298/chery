import { defHttp } from '@/utils/http/axios';

enum Api {
  prReportList = '/internal/prReport/list', // 获取PR报告列表
  publishPrReport = '/internal/prReport/release', // 发布PR报告
  prReportDetail = '/internal/prReport/getReportDetail', // PR报告详情
}

/**
 * 列表接口
 * @param params
 */
export const prReportList = (params) => defHttp.post({ url: Api.prReportList, params }, { joinParamsToUrl: true });

/**
 * 发布PR报告接口
 * @param params { id: number }
 */
export const publishPrReport = (params) => defHttp.post({ url: Api.publishPrReport, params }, { joinParamsToUrl: true });

/**
 * 获取PR报告详情接口
 * @param params { id: number }
 */
export const getPrReportDetail = (params) => defHttp.post({ url: Api.prReportDetail, params }, { joinParamsToUrl: true });
