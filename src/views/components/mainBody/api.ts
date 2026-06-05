import { defHttp } from '@/utils/http/axios';
import type { RegOrgNode } from './type';

enum Api {
  getRegOrgTree = '/cssz/regorgunit/web/tree', // 获取区域/国家/子公司/作战单元树
  getRegOrgTreeByUser = '/cssz/regorgunit/treeBySelf', // 获取 用户 区域/国家/子公司/作战单元树
}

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

export const getRegOrgTreeByUser = async () => {
  const res = await defHttp.get<RegOrgNode[]>({ url: Api.getRegOrgTreeByUser });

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
