import { defHttp } from '@/utils/http/axios';

enum Api {
  sacaReportList = '/internal/SacaTask/reportList', // 获取SACA报告列表
  publishSacaReport = '/internal/SacaTask/publishReport', // 发布SACA报告
  sacaReportDetail = '/internal/SacaTask/getReport', // SACA报告详情
}

/**
 * 列表接口
 * @param params
 */
export const sacaReportList = (params) => defHttp.post({ url: Api.sacaReportList, params });

/**
 * 发布SACA报告接口
 * @param params { id: number }
 */
export const publishSacaReport = (params) => defHttp.post({ url: Api.publishSacaReport, params }, { joinParamsToUrl: true });

/**
 * 获取SACA报告详情接口
 * @param params { id: number }
 */
export const getReportDetail = (params) => defHttp.post({ url: Api.sacaReportDetail, params }, { joinParamsToUrl: true });
