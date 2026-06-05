export interface UpdateLifeCycleParam {
  /** 序号 */
  serial?: number;

  /** 状态 2正在处理,3提交完成,5终止,6完成(结束) */
  businessState?: string;
}
