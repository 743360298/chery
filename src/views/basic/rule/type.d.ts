/**
 * 规则数据类型定义
 */
export const STATUS_ENABLED = '1';
export const STATUS_DISABLED = '0';

export interface RuleFormData {
  id: number;
  createBy: string;
  createTime: string;
  updateBy: string;
  updateTime: string;
  sysOrgCode: string;
  delFlag: string;
  ruleCode: string;
  ruleName: string;
  samplingMethod: string;
  samplingRuleId: string;
  autoAssignFrequency: string;
  schemeName: string;
  status: number;
  createBy_dictText?: string;
  sysOrgCode_dictText?: string;
  timestamp: string;
  createTimeStart: string;
  createTimeEnd: string;
}
