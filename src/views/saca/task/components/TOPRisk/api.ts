import { defHttp } from '@/utils/http/axios';
import type { ItemType, searchParams, SaveOrUpdateParams } from './type.d';
import type { RegOrgNode } from './type2.d';

export const Api = {
  fetchTableList: '/risk/RkList/list',
  deleteRecord: '/risk/RkList/del',
  exportExcel: '/risk/RkList/export',
  importExcel: '/risk/RkList/importExcel',
  saveRecord: '/risk/RkList/add',
  updateRecord: '/risk/RkList/edit',
  fetchDetail: '/risk/RkList/get',
  fetchStrategyList: '/risk/RkStrategyStore/list',
  fetchPositionList: '/sys/cssz/position/list',
  getRegOrgTree: '/cssz/regorgunit/web/tree', // 获取区域/国家/子公司/作战单元树
} as const;

export const fetchTableList = (params: Partial<searchParams>) => defHttp.post({ url: Api.fetchTableList, params });

export const deleteRecord = (id: string) => defHttp.delete({ url: `${Api.deleteRecord}?id=${id}` });

export const exportExcel = (params) => defHttp.post({ url: Api.exportExcel, params });

export const saveRecord = (params: SaveOrUpdateParams) => defHttp.post({ url: Api.saveRecord, params });

export const updateRecord = (params: SaveOrUpdateParams) => defHttp.post({ url: Api.updateRecord, params });

export const fetchDetail = (id: string) => defHttp.get<ItemType>({ url: Api.fetchDetail + '?id=' + id });

export const fetchStrategyList = (
  params: Partial<{
    pageNo: number;
    pageSize: number;
    controlMeasures: string;
    formulatedBy: string;
    formulatedByOrg: string;
  }>
) => defHttp.post({ url: Api.fetchStrategyList, params });

export const fetchPositionList = () => defHttp.get({ url: Api.fetchPositionList, params: { pageNo: 1, pageSize: 100 } });

/**
 * 获取区域/国家/子公司/作战单元树
 */
export const getRegOrgTree = async () => {
  const res = await defHttp.get<RegOrgNode[]>({ url: Api.getRegOrgTree });

  function syncKey(arr: RegOrgNode[]) {
    arr.forEach((item) => {
      item.key = item.unitCode;
      if (item.children) {
        syncKey(item.children);
      }
    });
  }

  syncKey(res);

  return res;
};
