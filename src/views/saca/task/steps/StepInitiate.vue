<!-- 发起评估 -->
<template>
  <div class="step-initiate">
    <a-form layout="vertical" :model="stepData" ref="formRef">
      <BasicInformation
        :title="t('main.saca.基本信息')"
        v-model="stepData"
        :disabled="disabled"
        :sacaPlanStatusOptions="sacaPlanStatusOptions"
        :businessDivisionOptions="businessDivisionOptions"
        @validate="handleValidate"
      />
      <!--测试人员信息-->
      <TesterInfo v-model="stepData.sacaTestPersonnelList" :disabled="disabled" name="sacaTestPersonnelList" @validate="handleValidate" />
      <RtUploadFile :title="t('main.ct.附件信息')" v-model="stepData.baseFiles" :disabled="disabled" stage="发起评估" />
    </a-form>
  </div>
</template>

<script lang="ts" setup>
  import { computed, inject, ref } from 'vue';
  import TesterInfo from '../components/TesterInfo.vue';
  import { riskStepInjectionKey } from './context';
  import { useI18n } from '@/hooks/web/useI18n';
  import BasicInformation from '../components/BasicInformation.vue';
  import RtUploadFile from '@/views/rt/management/components/RtUploadFile.vue';
  import { getDictItemsFromCache } from '@/utils/dict';
  import type { OperationRecord } from '@/views/rt/management/steps/useOperationRecords';

  const { t } = useI18n();
  const { d } = useI18n();

  // 定义 Props
  const props = defineProps({
    operationLogResDate: {
      type: Array as PropType<OperationRecord[]>,
      default: () => [],
    },
  });

  const operationLogResDate = computed(() => props.operationLogResDate);

  const formRef = ref();
  const context = inject(riskStepInjectionKey);
  const disabled = computed(() => {
    const baseDisabled = context?.disabled || false;
    const stepDisabled = context?.isStepDisabled?.('initiate') || false;
    return baseDisabled || stepDisabled;
  });

  const sacaPlanStatusOptions = computed(() =>
    getDictItemsFromCache('saca_plan_state').map((item) => ({
      label: d(item.label),
      value: d(item.value),
    }))
  );
  const businessDivisionOptions = computed(() =>
    getDictItemsFromCache('saca_business_division').map((item) => ({
      label: d(item.label),
      value: d(item.value),
    }))
  );

  const stepData = computed({
    get: () => context?.formState.initiate || {},
    set: (val) => context?.updateStepData('initiate', val),
  });

  const handleValidate = (name: string | string[]) => {
    formRef.value?.validateFields(name);
  };

  defineExpose({
    validate: () => formRef.value?.validate(),
    clearValidate: () => formRef.value?.clearValidate(),
  });
</script>
