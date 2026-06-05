/**
 * 抽样 相关枚举定义
 */

/**
 * 状态枚举
 */
export enum RuleState {
  /** 草稿 */
  DRAFT = 0,
  /** 启用 */
  ENABLED = 1,
  /** 禁用 */
  DISABLED = 2,
}

/**
 * 状态文本映射
 */
export const RuleStateMap: Record<number, string> = {
  [RuleState.DRAFT]: '草稿',
  [RuleState.ENABLED]: '启用',
  [RuleState.DISABLED]: '禁用',
};

/**
 * 状态选项（用于下拉选择）
 */
export const RuleStateOptions = [
  { label: '草稿', value: RuleState.DRAFT },
  { label: '启用', value: RuleState.ENABLED },
  { label: '禁用', value: RuleState.DISABLED },
];

/**
 * 删除标志枚举
 */
export enum DelFlag {
  /** 正常 */
  NORMAL = 0,
  /** 已删除 */
  DELETED = 1,
}

/**
 * 删除标志文本映射
 */
export const DelFlagMap: Record<number, string> = {
  [DelFlag.NORMAL]: '正常',
  [DelFlag.DELETED]: '已删除',
};

/**
 * 获取状态文本
 * @param status 状态值
 * @returns 状态文本
 */
export function getStateText(status: number): string {
  return RuleStateMap[status] ?? '未知';
}

/**
 * 获取删除标志文本
 * @param delFlag 删除标志值
 * @returns 删除标志文本
 */
export function getDelFlagText(delFlag: number): string {
  return DelFlagMap[delFlag] ?? '未知';
}
