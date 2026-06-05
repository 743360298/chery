import { defHttp } from '@/utils/http/axios';

enum Api {
  queryAllDict = '/sys/common/queryAllDict',
}

/**
 * @description: 获取后台菜单权限和按钮权限
 */
export function queryAllDict() {
  return defHttp.get({ url: Api.queryAllDict });
}
