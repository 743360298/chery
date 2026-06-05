import type { InjectionKey } from 'vue';
import type { RTStepKey, RTStepState } from '../type';

import type { Ref } from 'vue';

export interface RTRectifyContext {
  /** 聚合的全部步骤数据 */
  formState: RTStepState;
  /** 更新指定步骤的数据 */
  updateStepData: (key: RTStepKey, value: Record<string, any>) => void;
  /** 是否只读 */
  disabled: boolean;
  /** 当前步骤索引（响应式 ref） */
  currentStepIndexRef: Ref<number>;
  /** 当前步骤索引（普通值，用于显示） */
  currentStepIndex: number;
  /** 当前阶段（1-7），从接口返回的 stage 字段获取（响应式 ref） */
  currentStageRef: Ref<number | null>;
  /** 判断指定步骤是否应该被禁用（根据接口返回的 stage 值） */
  isStepDisabled: (stepKey: RTStepKey) => boolean;
  /** 注册步骤校验方法 */
  registerValidator?: (key: RTStepKey, validator: () => Promise<boolean | void>) => void;
  /** 注销步骤校验方法 */
  unregisterValidator?: (key: RTStepKey) => void;
  /** 内控矩阵分类列表数据（响应式 ref） */
  processMatrixListRef?: Ref<any[]>;
  /** 初始数据是否已加载完成（响应式 ref），用于子组件判断是否可以注册 watch */
  initDataReadyRef?: Ref<boolean>;
  /** 组织树数据（响应式 ref） */
  orgTreeRef?: Ref<any[]>;
  /** 组织节点映射表（Map） */
  orgNodeMapRef?: Ref<Map<string, any>>;
}

export const rtStepInjectionKey: InjectionKey<RTRectifyContext> = Symbol('rt-step-context');
