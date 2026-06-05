import { defHttp } from '@/utils/http/axios';

// PR 检查库列表接口（具体地址请根据后端实际情况调整）
enum Api {
  getPCheckLibraryList = '/internal/prCheck/list',
  importExcel = '/internal/prCheck/importExcel',
  downloadTemplate = '/internal/prCheck/downloadTemplate',
  getPCheckLibraryDetail = '/internal/prCheck/items',
  editPCheckLibraryDetail = '/internal/prCheck/edit',
  deletePCheckLibrary = '/internal/prCheck/delete',
  editPCheckLibraryVersion = '/internal/prCheck/uploadVersion',
  getPCheckLibraryHistory = '/internal/prCheck/history',
}

// pr检查库列表查询（pageNo/pageSize/createTime_begin/createTime_end 走 query，其它条件走 body）
export const getPCheckLibraryList = (params: Record<string, any> = {}) => {
  const { pageNo, pageSize, createTime_begin, createTime_end, ...body } = params;
  const query: string[] = [];
  if (pageNo !== undefined && pageNo !== null) {
    query.push(`pageNo=${encodeURIComponent(pageNo)}`);
  }
  if (pageSize !== undefined && pageSize !== null) {
    query.push(`pageSize=${encodeURIComponent(pageSize)}`);
  }
  if (createTime_begin !== undefined && createTime_begin !== null) {
    query.push(`createTime_begin=${encodeURIComponent(createTime_begin)}`);
  }
  if (createTime_end !== undefined && createTime_end !== null) {
    query.push(`createTime_end=${encodeURIComponent(createTime_end)}`);
  }
  const queryStr = query.length ? `?${query.join('&')}` : '';

  return defHttp.post({
    url: `${Api.getPCheckLibraryList}${queryStr}`,
    params: body,
  });
};

/**
 * 导入Excel接口（multipart/form-data）
 * @param params 上传参数 { file, data }
 */
export const prCheckimportExcel = (params, headers?: any) =>
  defHttp.post(
    {
      url: Api.importExcel,
      params,
      headers: {
        'Content-Type': 'multipart/form-data',
        ...(headers || {}),
      },
    },
    { successMessageMode: 'none', errorMessageMode: 'none' }
  );

/**
 * 下载模板接口
 */
// export const downloadTemplate = () => defHttp.post({ url: Api.downloadTemplate });

/**
 * 获取检查库详情（检查项列表）
 * @param id 检查库ID 或者 params 对象 { id, pageNo, pageSize, ...body }
 */
export const getPCheckLibraryDetail = (params) => {
  // 兼容旧调用：传入单个 id
  if (typeof params === 'string' || typeof params === 'number') {
    const id = params;
    return defHttp.post({ url: `${Api.getPCheckLibraryDetail}/${id}` });
  }

  const { id, pageNo, pageSize, ...body } = params || {};
  const query: string[] = [];
  if (pageNo !== undefined && pageNo !== null) {
    query.push(`pageNo=${encodeURIComponent(pageNo)}`);
  }
  if (pageSize !== undefined && pageSize !== null) {
    query.push(`pageSize=${encodeURIComponent(pageSize)}`);
  }
  const queryStr = query.length ? `?${query.join('&')}` : '';

  return defHttp.post({
    url: `${Api.getPCheckLibraryDetail}/${id}${queryStr}`,
    params: body,
  });
};

// /**
//  * 保存检查库事项
//  * @param params { id, items: Array }
//  */
export const editPCheckLibraryDetail = (params) => defHttp.post({ url: Api.editPCheckLibraryDetail, params }, { successMessageMode: 'none' });

/**
 * 删除检查库
 * @param id 检查库ID
 */
export const deletePCheckLibrary = (id) => defHttp.delete({ url: `${Api.deletePCheckLibrary}?id=${id}` });

/**
 * 更新检查库版本
 * @param params { id, version }
 */
export const editPCheckLibraryVersion = (params) =>
  defHttp.post(
    {
      url: Api.editPCheckLibraryVersion,
      params,
      headers: {
        'Content-Type': 'multipart/form-data',
        // ...(headers || {}),
      },
    },
    { successMessageMode: 'none', errorMessageMode: 'none' }
  );

/**
 * 获取检查库历史版本
 * @param id 检查库ID
 */
export const getPCheckLibraryHistory = (id) => {
  // 将 id 转换为 long 类型（数字）
  //const idAsNumber = typeof id === 'string' ? Number(id) : id;
  return defHttp.post({ url: `${Api.getPCheckLibraryHistory}?id=${id}` }, { successMessageMode: 'none' });
};
