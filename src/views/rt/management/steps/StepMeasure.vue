<!-- 整改措施 -->
<template>
  <div class="rt-step-measure">
    <a-form ref="formRef" :model="stepData" layout="vertical" :disabled="disabled">
      <CsCard :title="t('main.rt.整改说明')">
        <div class="rectify-description">
          <a-row :gutter="24">
            <CsFormItem
              :span="1"
              :label="t('main.rt.整改措施')"
              prop="rectificationMeasures"
              form-type="textarea"
              :rows="6"
              v-model="stepData.rectificationMeasures"
              required
              :maxlength="2000"
            />
          </a-row>
          <a-row :gutter="24" class="mt-[16px]">
            <CsFormItem
              :span="1"
              :label="t('main.rt.后续举措说明')"
              prop="subsequentMeasures"
              form-type="textarea"
              required
              :rows="6"
              v-model="stepData.subsequentMeasures"
              :maxlength="2000"
            />
          </a-row>
        </div>
      </CsCard>

      <RtUploadFile class="mt-[16px]" :title="t('main.rt.附件信息')" v-model="stepData.baseFiles" :disabled="disabled" stage="整改措施" />

      <OperationRecords :operation-records="stepData.operationRecords ?? []" />
    </a-form>
  </div>
</template>

<script lang="ts" setup>
  import { onBeforeUnmount, onMounted, provide, ref } from 'vue';
  import type { WritableComputedRef } from 'vue';
  import CsCard from '@/components/CsCard/index.vue';
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import { useStepForm } from './useStepForm';
  import RtUploadFile from '@/views/rt/management/components/RtUploadFile.vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import OperationRecords from '@/views/rt/management/components/OperationRecords.vue';

  const { t } = useI18n();

  interface OperationRecord {
    id: number;
    stage: string;
    operator: string;
    department: string;
    action: string;
    time: string;
  }

  interface AttachmentRecord {
    key?: string | number;
    attachmentId: string;
    attachmentName: string;
    createBy?: string;
    createTime?: string;
    uploadDepartment?: string;
    uploadDepartmentDictText?: string;
  }

  interface MeasureStepForm {
    rectificationMeasures?: string;
    subsequentMeasures?: string;
    baseFiles?: AttachmentRecord[];
    operationRecords?: OperationRecord[];
  }

  const { stepData: rawStepData, disabled, registerValidator, unregisterValidator } = useStepForm('measure');
  const stepData = rawStepData as unknown as WritableComputedRef<MeasureStepForm>;

  const formRef = ref();
  provide('ruleFormRef', formRef);
  provide('disabled', disabled);

  const ensureDefaults = () => {
    const current = stepData.value || ({} as Partial<MeasureStepForm>);

    if (current.rectificationMeasures === undefined) {
      stepData.value.rectificationMeasures = '';
    }
    if (current.subsequentMeasures === undefined) {
      stepData.value.subsequentMeasures = '';
    }

    if (!Array.isArray(current.operationRecords)) {
      stepData.value.operationRecords = [];
    }
    if (!Array.isArray(current.baseFiles)) {
      stepData.value.baseFiles = [];
    }
  };

  ensureDefaults();

  onMounted(() => {
    registerValidator?.('measure', async () => {
      if (!formRef.value) return true;
      await formRef.value.validate();
      return true;
    });
  });

  onBeforeUnmount(() => {
    unregisterValidator?.('measure');
  });

  defineExpose({ stepData });
</script>

<style scoped lang="less">
  .rt-step-measure {
    min-height: 320px;
  }
</style>
