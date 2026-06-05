/**
 * 风险评估步骤的唯一标识符类型定义
 * 包含从发起评估到完成的所有步骤 Key
 */
export type RiskStepKey =
  | 'initiate' // 发起评估
  | 'businessAssessment' // 业务评估
  | 'riskIdentification' // 风险识别
  | 'defectJudgment' // 缺陷判断
  | 'assessmentAcceptance' // 评估验收
  | 'assessmentCompletion'; // 评估完成

/**
 * 风险评估各步骤的数据状态接口
 * 定义了每个步骤对应的数据结构
 */
export interface RiskStepState {
  initiate: any; // 发起评估阶段数据
  businessAssessment: any; // 业务评估阶段数据
  riskIdentification: any; // 风险识别阶段数据
  defectJudgment: any; // 缺陷判断阶段数据
  assessmentAcceptance: any; // 评估验收阶段数据
  assessmentCompletion: any; // 评估完成阶段数据
  [key: string]: any; // 允许动态扩展其他属性
}

/**
 * 风险评估表单整体数据结构
 */
export interface RiskFormData {
  id?: string; // 表单ID
  steps: RiskStepState; // 各步骤数据
  status?: number; // 表单状态
}
