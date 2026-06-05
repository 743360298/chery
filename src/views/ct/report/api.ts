import { defHttp } from '@/utils/http/axios';

enum Api {
  ctReportList = '/internal/CtMaster/reportList', // 获取CT报告列表
  publishCtReport = '/internal/CtMaster/publishReport', // 发布CT报告
  ctReportDetail = '/internal/CtMaster/reportDetail', // CT报告详情
}

/**
 * 列表接口
 * @param params
 */
export const ctReportList = (params) => defHttp.post({ url: Api.ctReportList, params });

/**
 * 发布CT报告接口
 * @param params { id: number }
 */
export const publishCtReport = (params) => defHttp.post({ url: Api.publishCtReport, params }, { joinParamsToUrl: true });

/**
 * 获取CT报告详情接口
 * @param params { id: number }
 */
export const getReportDetail = (params) => defHttp.get({ url: Api.ctReportDetail, params }, { joinParamsToUrl: true });
