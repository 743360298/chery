import { defHttp } from '@/utils/http/axios';

enum Api {
  actuatorList = '/actuator/jeecghttptrace/',
}

/**
 * 追踪信息
 */
export const getActuatorList = (query: string, order: string) => {
  return defHttp.get({ url: Api.actuatorList + query + '/' + order }, { isTransformResponse: false });
};
