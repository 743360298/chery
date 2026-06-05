import { computed, inject } from 'vue';
import { rtStepInjectionKey } from './context';
import type { RTStepKey } from '../type';
import { rtStepConfigs } from './index';

export function useStepForm(stepKey: RTStepKey) {
  const context = inject(rtStepInjectionKey);

  if (!context) {
    throw new Error('RT 整改上下文未初始化，请在 Form.vue 中调用 provide。');
  }

  const stepData = computed({
    get() {
      return context.formState[stepKey];
    },
    set(value: Record<string, any>) {
      context.updateStepData(stepKey, value);
    },
  });

  // 计算当前步骤是否应该被禁用
  // 如果全局禁用，或者接口返回的 stage 值大于该步骤索引+1，则禁用
  const isStepDisabled = computed(() => {
    // 全局禁用（详情页）
    if (context.disabled) {
      return true;
    }
    // 根据接口返回的 stage 值判断：如果 stage 值减1大于该步骤索引，则禁用该步骤
    // 直接访问响应式的 currentStageRef.value，确保 computed 能正确追踪依赖
    const currentStageValue = context.currentStageRef.value;
    const stepIndex = rtStepConfigs.findIndex((config) => config.key === stepKey);
    if (stepIndex < 0) {
      return false;
    }
    // 如果没有 stage 值（新增页面），不禁用
    if (currentStageValue === null) {
      return false;
    }
    // stage 值范围是 1-7，对应步骤索引 0-6
    // 如果 stage 对应的索引大于该步骤索引，则禁用该步骤
    // 例如：stage = 5（索引4）时，步骤索引 0,1,2,3 应该被禁用
    const result = currentStageValue - 1 > stepIndex;
    // eslint-disable-next-line no-console
    console.log(
      `【步骤禁用检查】步骤: ${stepKey}, 步骤索引: ${stepIndex}, 接口返回stage: ${currentStageValue}, stage对应索引: ${currentStageValue - 1}, 是否禁用: ${result}`
    );
    return result;
  });

  return {
    stepData,
    disabled: isStepDisabled,
    formState: context.formState,
    registerValidator: context.registerValidator,
    unregisterValidator: context.unregisterValidator,
  } as const;
}
