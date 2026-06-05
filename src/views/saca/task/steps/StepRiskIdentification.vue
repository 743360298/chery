<!-- 风险识别 -->
<template>
  <div class="step-risk-identification">
    <RiskRecognition :title="t('main.saca.风险识别')" v-model="stepData.riskInfoList" :disabled="disabled" />
    <RtUploadFile :title="t('main.rt.附件信息')" v-model="stepData.evaluationFiles" :disabled="disabled" :showCard="true" stage="风险识别" />
  </div>
</template>

<script lang="ts" setup>
  import { computed, inject, ref } from 'vue';
  import { riskStepInjectionKey } from './context';
  import type { FormInstance } from 'ant-design-vue';
  import RtUploadFile from '@/views/rt/management/components/RtUploadFile.vue';
  import RiskRecognition from '../components/RiskRecognition.vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { useMessage } from '@/hooks/web/useMessage';

  const { t } = useI18n();
  const { createMessage } = useMessage();

  const formRef = ref<FormInstance>();
  const context = inject(riskStepInjectionKey);
  const disabled = computed(() => {
    const baseDisabled = context?.disabled || false;
    const stepDisabled = context?.isStepDisabled?.('riskIdentification') || false;
    return baseDisabled || stepDisabled;
  });

  const stepData = computed({
    get: () => context?.formState.riskIdentification || {},
    set: (val) => context?.updateStepData('riskIdentification', val),
  });

  const validate = async () => {
    if (disabled.value) {
      return;
    }
    const data: any = stepData.value || {};
    const list = Array.isArray(data.riskInfoList) ? data.riskInfoList : [];
    if (list.length === 0) {
      createMessage.error(t('main.saca.请识别TOP10风险列表中至少需要1条数据'));
      return Promise.reject(new Error('riskInfoList length less than 10'));
    }
  };

  defineExpose({
    validate,
  });
</script>
