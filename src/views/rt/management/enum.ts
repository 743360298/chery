import { useI18n } from '@/hooks/web/useI18n';
const { t } = useI18n();
/**
 * KCP 相关枚举定义
 */

/**
 * 状态枚举
 */
export enum RtStatus {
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
export const RtStatusMap: Record<number, string> = {
  [RtStatus.ENABLED]: '启用',
  [RtStatus.DISABLED]: '禁用',
  [RtStatus.DRAFT]: '草稿',
};

/**
 * 状态选项（用于下拉选择）
 */
export const RtStatusOptions = [
  { label: '启用', value: RtStatus.ENABLED },
  { label: '禁用', value: RtStatus.DISABLED },
  { label: '草稿', value: RtStatus.DRAFT },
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
  [YesNo.YES]: t('main.index.是'),
  [YesNo.NO]: t('main.index.否'),
};

/**
 * 是否选项
 */
export const YesNoOptions = [
  { label: t('main.index.是'), value: YesNo.YES },
  { label: t('main.index.否'), value: YesNo.NO },
];

/**
 * 获取状态文本
 * @param status 状态值
 * @returns 状态文本
 */
export function getStatusText(status: number): string {
  return RtStatusMap[status] ?? '未知';
}

/**
 * 获取是否文本
 * @param value 是否值
 * @returns 是否文本
 */
export function getYesNoText(value: number): string {
  return YesNoMap[value] || '未知';
}
