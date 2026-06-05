import * as _ from 'lodash-es';

/**
 * 分块执行异步任务队列
 * @param list 待处理数组
 * @param asyncFunc 处理函数
 * @param chunkNum 每块大小，默认10
 * @param flatten 是否扁平化结果，默认true
 */
export const queryInQueue = async (list: any[], asyncFunc: (item: any, index?: number) => Promise<unknown> | any, chunkNum = 10, flatten = true) => {
  // 空数组直接返回
  if (!list?.length) {
    return [];
  }

  // 分块处理
  const chunks = _.chunk(list, chunkNum);
  const results = [] as any[];

  for await (const chunk of chunks) {
    const chunkResults = await Promise.all(chunk.map((item, index) => asyncFunc(item, index)));
    results.push(...chunkResults);
  }

  return flatten ? results.flat() : results;
};
