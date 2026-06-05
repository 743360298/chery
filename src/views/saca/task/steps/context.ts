import type { InjectionKey, Ref } from 'vue';
import type { RiskStepKey, RiskStepState } from '../type';

/**
 * 风险评估上下文接口
 * 定义了在步骤组件之间共享的数据和方法
 */
export interface RiskContext {
  /** 表单所有步骤的数据状态 */
  formState: RiskStepState;

  /** 更新特定步骤数据的函数 */
  updateStepData: (key: RiskStepKey, value: Record<string, any>) => void;

  /** 表单是否处于禁用/只读状态 */
  disabled: boolean;

  /** 当前步骤索引的响应式引用 */
  currentStepIndexRef: Ref<number>;

  /** 当前步骤索引值 */
  currentStepIndex: number;

  /** 当前阶段引用的响应式引用 (用于控制流程阶段) */
  currentStageRef: Ref<number | null>;

  /** 判断某个步骤是否禁用的函数 */
  isStepDisabled: (stepKey: RiskStepKey) => boolean;

  /** 注册步骤验证函数的钩子 (可选) */
  registerValidator?: (key: RiskStepKey, validator: () => Promise<boolean | void>) => void;

  /** 注销步骤验证函数的钩子 (可选) */
  unregisterValidator?: (key: RiskStepKey) => void;

  /** 初始化数据是否准备就绪的响应式引用 (可选) */
  initDataReadyRef?: Ref<boolean>;
}

/**
 * 风险评估步骤上下文的注入 Key
 * 用于在父组件 Provide 和子组件 Inject 时保证类型安全
 */
export const riskStepInjectionKey: InjectionKey<RiskContext> = Symbol('risk-step-context');
