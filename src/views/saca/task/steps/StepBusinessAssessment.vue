<!-- 业务评估 -->
<template>
  <div class="step-business-assessment">
    <a-form ref="formRef" :model="stepData" layout="vertical">
      <ProcessICAssessment :title="t('main.saca.流程内控评估')" v-model="stepData.relatedCtList" :disabled="disabled" />

      <!-- <Cbnk v-model="stepData.financialCtList" :formData="stepData" v-model:baseFiles="stepData.financialFiles" :disabled="disabled" /> -->
      <FinancialReportIC
        :title="t('main.saca.财报内控')"
        v-model="stepData.financialCtList"
        v-model:financialReport="stepData.financialReport"
        v-model:baseFiles="stepData.financialFiles"
        :disabled="disabled"
      />

      <SelfManagement :title="t('main.saca.自我管理机制')" v-model="stepData" :disabled="disabled" type="businessAssessment" />

      <FraudCompliance
        :title="t('main.saca.舞弊合规')"
        v-model="stepData.fraudInfoList"
        v-model:fraudMsg="stepData.fraudMsg"
        v-model:baseFiles="stepData.fraudFiles"
        v-model:sacaMaster="stepData.sacaMaster"
        :disabled="true"
      />

      <!-- <AuditVerify :title="t('main.saca.审计验证')" v-model="stepData.relatedPrList" :disabled="disabled" /> -->
      <!-- <ApprovalRecord v-model="stepData.approvalRecords" :disabled="disabled" /> -->

      <AssessmentDiscussion
        :title="t('main.saca.评估论述')"
        v-model:formData="stepData"
        v-model:baseFiles="stepData.evaluationFiles"
        :disabled="disabled"
      />
    </a-form>
  </div>
</template>

<script lang="ts" setup>
  import { computed, inject, ref } from 'vue';
  import { riskStepInjectionKey } from './context';
  import { useI18n } from '@/hooks/web/useI18n';
  import ProcessICAssessment from '../components/ProcessICAssessment.vue';
  import FinancialReportIC from '../components/FinancialReportIC.vue';
  import AuditVerify from '../components/AuditVerify.vue';
  import AssessmentDiscussion from '../components/AssessmentDiscussion.vue';
  import type { FormInstance } from 'ant-design-vue';
  import FraudCompliance from '../components/FraudCompliance.vue';
  import SelfManagement from '../components/SelfManagement.vue';

  const { t } = useI18n();
  const formRef = ref<FormInstance>();
  const wbhgRef = ref();

  const context = inject(riskStepInjectionKey);
  const disabled = computed(() => {
    const baseDisabled = context?.disabled || false;
    const stepDisabled = context?.isStepDisabled?.('businessAssessment') || false;
    return baseDisabled || stepDisabled;
  });
  const stepData = computed({
    get: () => {
      const data = context?.formState.businessAssessment || {};
      if (!data.relatedCtList) data.relatedCtList = { ctInfoList: [] };
      if (!data.financialCtList) data.financialCtList = { ctInfoList: [] };
      if (!data.financialFiles) data.financialFiles = [];
      if (!data.evaluationFiles) data.evaluationFiles = [];
      if (!data.relatedPrList) data.relatedPrList = [];
      return data;
    },
    set: (val) => context?.updateStepData('businessAssessment', val),
  });

  defineExpose({
    validate: async () => await formRef.value?.validate(),
    clearValidate: () => formRef.value?.clearValidate(),
  });
</script>
