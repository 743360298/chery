<!-- 评估验收 -->
<template>
  <div class="step-assessment-acceptance">
    <a-form ref="formRef" :model="stepData" layout="vertical">
      <SelfManagement :title="t('main.saca.自我管理机制')" v-model="stepData" :disabled="disabled" type="assessmentAcceptance" />
      <!-- <AuditVerify :title="t('main.saca.审计验证')" v-model="stepData.relatedPrList" :disabled="disabled" /> -->
      <SacaEvaluationResult :title="t('main.saca.SACA评估结果')" v-model="stepData" :disabled="disabled" />
    </a-form>
  </div>
</template>

<script lang="ts" setup>
  import { computed, inject, ref } from 'vue';
  import { riskStepInjectionKey } from './context';
  import type { FormInstance } from 'ant-design-vue';
  import { useI18n } from 'vue-i18n';
  import SacaEvaluationResult from '../components/SacaEvaluationResult.vue';
  import AuditVerify from '../components/AuditVerify.vue';
  import SelfManagement from '../components/SelfManagement.vue';

  const { t } = useI18n();

  const formRef = ref<FormInstance>();
  const context = inject(riskStepInjectionKey);
  const disabled = computed(() => {
    const baseDisabled = context?.disabled || false;
    const stepDisabled = context?.isStepDisabled?.('assessmentAcceptance') || false;
    return baseDisabled || stepDisabled;
  });

  const stepData = computed({
    get: () => context?.formState.assessmentAcceptance || {},
    set: (val) => context?.updateStepData('assessmentAcceptance', val),
  });

  defineExpose({
    validate: async () => await formRef.value?.validate(),
    clearValidate: () => formRef.value?.clearValidate(),
  });
</script>
