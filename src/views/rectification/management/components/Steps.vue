<template>
  <div class="cs-steps pos-sticky top-110px bg-white z-999 mb-20px shadow">
    <a-steps :current="current - 1" type="navigation" :style="stepStyle" :items="stepList" @change="handleStepChange" />
  </div>
</template>

<script lang="ts" setup>
  import { onMounted, ref, watch } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';

  interface Props {
    modelValue?: string | number;
    currentStep?: number;
  }

  const props = withDefaults(defineProps<Props>(), {});

  interface StepItem {
    title: string;
    disabled?: boolean;
  }

  const stepStyle = {
    marginBottom: '20px',
    boxShadow: '0px -1px 0 0 #e8e8e8 inset',
  };

  const stepList = ref<StepItem[]>([]);

  const { t } = useI18n();
  const current = ref(1);
  // const step = route.params.step;
  const emit = defineEmits(['update:modelValue', 'change']);

  // const bigStages = ref<string[]>(['整改发起', '整改措施', '方案确认', '整改执行', '整改复核', '整改验收', '整改结束']);
  const bigStages = ref<string[]>(['整改发起', '整改措施', '整改执行', '整改结束']);
  const stageCodes = ref<number[]>([1, 2, 4, 7]);
  const isInit = ref(true);

  watch(
    () => props.modelValue,
    (newVal) => {
      const next = Number(newVal);
      // current.value = Number.isFinite(next) && next > 0 ? next : 1;

      const findIndex = stageCodes.value.findIndex((code) => code === next);
      current.value = Number.isFinite(next) && next > 0 ? findIndex + 1 : 1;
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
      title: t(`main.rectification.${stage}`),
      stageCode: stageCodes.value[index],
      status:
        stageCodes.value[index] === INITIAL_STEP_INDEX ? PROCESS_STATUS : stageCodes.value[index] < INITIAL_STEP_INDEX ? FINISH_STATUS : WAIT_STATUS,
      disabled: props.currentStep ? stageCodes.value[index] > props.currentStep : false,
    }));
  };

  // 在 setup 中添加
  const handleStepChange = (currentStep: number) => {
    const stage = currentStep + 1;
    const stageCode = stageCodes.value[stage - 1] || 1;
    current.value = stageCode;
    isInit.value = false;
    emit('update:modelValue', stageCode);
    emit('change', stageCode);
  };

  onMounted(() => {
    setStepList();
  });

  watch(
    () => props.currentStep,
    () => setStepList(),
    { immediate: true }
  );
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
