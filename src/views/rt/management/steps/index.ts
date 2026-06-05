import type { Component } from 'vue';

// import StepAcceptance from './StepAcceptance.vue';
import StepRectification from './StepRectification.vue';
import StepAnalysis from './StepAnalysis.vue';
import StepAssign from './StepAssign.vue';
import StepClosure from './StepClosure.vue';
import StepExecution from './StepExecution.vue';
import StepInitiate from './StepInitiate.vue';
import StepMeasure from './StepMeasure.vue';
import type { RTStepKey } from '../type';
import { useI18n } from '@/hooks/web/useI18n';
const { t } = useI18n();

export interface RTStepConfig {
  key: RTStepKey;
  title: string;
  component: Component;
}

export const rtStepConfigs: RTStepConfig[] = [
  {
    key: 'initiate',
    title: t('main.rt.整改发起'),
    component: StepInitiate,
  },
  {
    key: 'assign',
    title: t('main.rt.整改分配'),
    component: StepAssign,
  },
  {
    key: 'analysis',
    title: t('main.rt.根因分析'),
    component: StepAnalysis,
  },
  {
    key: 'measure',
    title: t('main.rt.整改措施'),
    component: StepMeasure,
  },
  {
    key: 'execution',
    title: t('main.rt.整改执行'),
    component: StepExecution,
  },
  {
    key: 'acceptance',
    title: t('main.rt.整改验收'),
    component: StepRectification,
  },
  {
    key: 'closure',
    title: t('main.rt.整改结束'),
    component: StepClosure,
  },
];
