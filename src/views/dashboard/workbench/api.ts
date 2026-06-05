import { defHttp } from '/@/utils/http/axios';

/**
 * 工作台相关API
 */
enum Api {
  // 获取工作台概览数据
  getWorkbenchOverview = '/cssz/home/workbench',
  // 获取待办列表数据（分页）
  getDoneList = '/sys/systodo/page',
  //获取用户信息
  getUserData = '/sys/user/login/setting/getUserData',
}

/**
 * 获取工作台概览数据
 */
export const getWorkbenchOverview = (params?: any) =>
  defHttp.get({ url: Api.getWorkbenchOverview, params });



/**
 * 获取待办列表数据（分页）
 */
export const getDoneList = (params?: any) =>
  defHttp.get({ url: Api.getDoneList, params });

/**
 * 获取用户信息
 */
export const getUserData = (params?: any) =>
  defHttp.get({ url: Api.getUserData, params });




