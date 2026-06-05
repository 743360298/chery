import { Component } from 'vue';
import { RiskStepKey } from '../type';
import StepInitiate from './StepInitiate.vue';
import StepBusinessAssessment from './StepBusinessAssessment.vue';
import StepRiskIdentification from './StepRiskIdentification.vue';
import StepDefectJudgment from './StepDefectJudgment.vue';
import StepAssessmentAcceptance from './StepAssessmentAcceptance.vue';
import StepAssessmentCompletion from './StepAssessmentCompletion.vue';
import { useI18n } from '@/hooks/web/useI18n';

/**
 * 国际化翻译方法
 */
const { t } = useI18n();
/**
 * 风险评估步骤配置接口
 * 用于定义步骤条中每个步骤的属性
 */
export interface RiskStepConfig {
  key: RiskStepKey; // 步骤的唯一标识符
  title: string; // 步骤显示的标题
  component: Component; // 步骤对应的 Vue 组件
}

/**
 * 风险评估的所有步骤配置数组
 * 按照流程顺序定义了所有步骤及其对应的组件
 */
export const riskStepConfigs: RiskStepConfig[] = [
  {
    key: 'initiate',
    title: t('main.saca.发起评估'),
    component: StepInitiate,
  },
  {
    key: 'businessAssessment',
    title: t('main.saca.业务评估'),
    component: StepBusinessAssessment,
  },
  {
    key: 'riskIdentification',
    title: t('main.saca.风险识别'),
    component: StepRiskIdentification,
  },
  {
    key: 'defectJudgment',
    title: t('main.saca.缺陷判断'),
    component: StepDefectJudgment,
  },
  {
    key: 'assessmentAcceptance',
    title: t('main.saca.评估验收'),
    component: StepAssessmentAcceptance,
  },
  {
    key: 'assessmentCompletion',
    title: t('main.saca.评估完成'),
    component: StepAssessmentCompletion,
  },
];
