import {defHttp} from "@/utils/http/axios";

/**
 * 上传文件接口
 */
export const uploadApi = () => {
  return '/chery/sys/common/cssz/upload'
}
/**
 * 下载文件接口
 */
export const downApi = '/sys/common/cssz/static/';

/**
 * 预览
 */
export const kkFileViewApi = (url, type) => defHttp.get({ url: `/sys/common/cssz/kkFileView/${url}`, params : { type } });
// export const kkFileViewApiView = (url) => defHttp.get({ url: `/sys/common/cssz/kkFileView/${url}?type=view` });
// export const kkFileViewApi = '/sys/common/cssz/kkFileView';


