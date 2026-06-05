/**
 * KCP 相关枚举定义
 */

/**
 * 状态枚举
 */
export enum KcpStatus {
  /** 启用 */
  ENABLED = 1,
  /** 禁用 */
  DISABLED = 2,
  /** 草稿 */
  DRAFT = 3,
}

/**
 * 状态文本映射
 */
export const KcpStatusMap: Record<number, string> = {
  [KcpStatus.ENABLED]: '启用',
  [KcpStatus.DISABLED]: '禁用',
  [KcpStatus.DRAFT]: '草稿',
};

/**
 * 状态选项（用于下拉选择）
 */
export const KcpStatusOptions = [
  { label: '启用', value: KcpStatus.ENABLED },
  { label: '禁用', value: KcpStatus.DISABLED },
  { label: '草稿', value: KcpStatus.DRAFT },
];

/**
 * 是否枚举（通用）
 */
export enum YesNo {
  /** 是 */
  YES = 1,
  /** 否 */
  NO = 2,
}

/**
 * 是否文本映射
 */
export const YesNoMap: Record<number, string> = {
  [YesNo.YES]: '是',
  [YesNo.NO]: '否',
};

/**
 * 是否选项
 */
export const YesNoOptions = [
  { label: '是', value: YesNo.YES },
  { label: '否', value: YesNo.NO },
];

/**
 * 获取状态文本
 * @param status 状态值
 * @returns 状态文本
 */
export function getStatusText(status: number): string {
  return KcpStatusMap[status] ?? '未知';
}

/**
 * 获取是否文本
 * @param value 是否值
 * @returns 是否文本
 */
export function getYesNoText(value: number): string {
  return YesNoMap[value] || '未知';
}
