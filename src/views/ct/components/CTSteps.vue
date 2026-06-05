<template>
  <div class="cs-steps">
    <a-steps :current="current" type="navigation" :style="stepStyle" :items="stepList" @change="handleStepChange" />
  </div>
</template>

<script lang="ts" setup>
  import { onMounted, ref, watch } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { useRoute } from 'vue-router';

  interface Props {
    modelValue?: string | number;
  }

  const props = withDefaults(defineProps<Props>(), {});

  // 定义步骤项的接口类型
  interface StepItem {
    title: string;
    status: number;
    disabled: boolean;
  }

  const stepStyle = {
    marginBottom: '20px',
    boxShadow: '0px -1px 0 0 #e8e8e8 inset',
  };

  const stepList = ref<StepItem[]>([]);

  const route = useRoute();
  const { t } = useI18n();
  const current = ref(0);
  // const step = route.params.step;
  const emit = defineEmits(['update:modelValue', 'change']);

  const bigStages = ref<string[]>(['CT计划发起', 'CT执行', '测试复核', 'CT结束']);

  watch(
    () => props.modelValue,
    (newVal) => {
      current.value = Number(newVal);
    },
    { immediate: true }
  );

  const setStepList = () => {
    const step = props.modelValue;
    const INITIAL_STEP_INDEX = step ? Number(step) : 0;
    const PROCESS_STATUS = 'process';
    const WAIT_STATUS = 'wait';
    const FINISH_STATUS = 'finish';

    stepList.value = bigStages.value.map((stage, index) => ({
      title: t(`main.ct.${stage}`),
      status: index === INITIAL_STEP_INDEX ? PROCESS_STATUS : index < INITIAL_STEP_INDEX ? FINISH_STATUS : WAIT_STATUS,
      statusCode: index + 1,
      disabled: step ? Number(step) < index : index !== INITIAL_STEP_INDEX,
    }));
  };

  // 在 setup 中添加
  const handleStepChange = (currentStep: number) => {
    // 可以添加步骤切换的业务逻辑
    current.value = currentStep;
    // 如果需要触发父组件的事件，可以使用 emit
    emit('update:modelValue', currentStep);
    emit('change', currentStep);
  };

  onMounted(() => {
    setStepList();
  });
</script>

<style lang="less">
  .cs-steps {
    border-radius: 4px;
    background-color: @component-background;

    // 针对不同移动设备的适配
    @media (max-width: 576px) {
      // 超小屏幕手机
      position: static;
      top: auto;
      z-index: auto;
    }

    @media (min-width: 577px) and (max-width: 768px) {
      // 平板设备
      position: static;
      top: auto;
      z-index: auto;
    }

    .hide-item {
      width: 1px;
      height: 1px;
      overflow: hidden;
    }
  }
</style>
