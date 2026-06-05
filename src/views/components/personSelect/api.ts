import { defHttp } from '@/utils/http/axios';
enum Api {
  userList = '/sys/api/userList',
}

/**
 * 列表接口(查询全部用户，不通过租户隔离)
 * @param params
 */
export const userListApi = (params) => defHttp.get({ url: Api.userList, params });
