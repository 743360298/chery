/**
 * 职责项类型定义
 */
export interface DuTies {
  /** 职责代码 */
  code: string;
  /** 职责名称 */
  name: string;
  /** 说明 */
  dutyExplain: string;
  /** 冲突职责代码列表 */
  conflictDuties?: string[];
}

/**
 * SOD (职责分离) 数据类型定义
 */
export interface SodFormData {
  /** 主键ID */
  id: number;
  /** 编号 */
  coding: string;
  /** 名称 */
  name: string;
  /** 状态 1-启用 2-禁用 3-草稿 */
  status: number;
  /** 职责列表（包含各自的冲突关系） */
  duties?: DuTies[];
  /** 创建人 */
  createBy_dictText?: string;
  /** 创建时间 */
  createTime?: string;
  /** 更新人 */
  updateBy?: string;
  /** 更新时间 */
  updateTime?: string;
  /** 创建人部门 */
  sysOrgCode_dictText?: string;
  // /** 删除标志 0-正常 1-已删除 */
  // delFlag?: number;
}
