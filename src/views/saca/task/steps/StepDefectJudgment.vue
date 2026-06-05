<!-- 缺陷判断 -->
<template>
  <div class="step-defect-judgment">
    <a-form layout="vertical" :model="stepData" ref="formRef">
      <DefectJudgment
        ref="qxpdComponentRef"
        :title="t('main.saca.缺陷判断')"
        v-model="stepData"
        :flaw-level-options="flawLevelOptions"
        :flaw-type-options="flawTypeOptions"
        :currency-options="currencyOptions"
        :business-domain-options="businessDomainOptions"
        :disabled="disabled"
        @validate="handleInnerValidate"
      />
      <RtUploadFile :title="t('main.ct.附件信息')" v-model="stepData.evaluationFiles" :disabled="disabled" stage="缺陷判断" />
    </a-form>
  </div>
</template>

<script lang="ts" setup>
  import { computed, inject, ref } from 'vue';
  import { riskStepInjectionKey } from './context';
  import DefectJudgment from '../components/DefectJudgment.vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { getDictItemsFromCache } from '@/utils/dict';
  import RtUploadFile from '@/views/rt/management/components/RtUploadFile.vue';

  const { t } = useI18n();

  const formRef = ref();
  const context = inject(riskStepInjectionKey);
  const disabled = computed(() => {
    const baseDisabled = context?.disabled || false;
    const stepDisabled = context?.isStepDisabled?.('defectJudgment') || false;
    return baseDisabled || stepDisabled;
  });

  const stepData = computed({
    get: () => {
      const data = context?.formState.defectJudgment || {};
      if (!data.hasDefect) data.hasDefect = '2';
      if (!data.flawList) data.flawList = [];
      if (!data.baseFiles) data.baseFiles = [];
      return data;
    },
    set: (val) => context?.updateStepData('defectJudgment', val),
  });

  const handleInnerValidate = () => formRef.value?.validate();

  defineExpose({
    validate: () => formRef.value?.validate(),
    clearValidate: () => formRef.value?.clearValidate(),
  });

  // 缺陷等级-下拉列表
  const flawLevelOptions = computed(() => getDictItemsFromCache('defect_level'));
  // 缺陷类型-下拉列表
  const flawTypeOptions = computed(() => getDictItemsFromCache('ct_defect_type'));
  // 币种-下拉列表
  const currencyOptions = computed(() => getDictItemsFromCache('currency'));
  // 业务领域-下拉列表
  const businessDomainOptions = computed(() => getDictItemsFromCache('business_domain'));
</script>
