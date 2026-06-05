<!-- 根因分析 -->
<template>
  <div class="rt-step-analysis">
    <a-form ref="formRef" :model="stepData" layout="vertical" :disabled="disabled">
      <CsCard v-if="stepData.checkRecord" :title="t('main.rt.验收记录')">
        <div class="review-record">
          <div class="review-record__toolbar">
            <a-button type="primary" @click="handleReject">{{ t('main.rt.驳回记录') }}</a-button>
          </div>
          <a-row :gutter="24" class="review-record__row">
            <CsFormItem
              :span="3"
              :label="t('main.rt.缺陷是否关闭')"
              form-type="radio"
              :options="yesNoOptions"
              v-model="stepData.checkRecord.flawIsClose"
              disabled-item
            />
            <CsFormItem
              :span="3"
              :label="t('main.rt.复核人')"
              form-type="input"
              v-model="stepData.checkRecord.createBy_dictText"
              disabled-item
              :maxlength="50"
            />
            <CsFormItem
              :span="3"
              :label="t('main.rt.复核时间')"
              form-type="datePicker"
              value-format="YYYY-MM-DD HH:mm:ss"
              v-model="stepData.checkRecord.acceptanceTime"
              disabled-item
            />
          </a-row>
          <a-row :gutter="24">
            <CsFormItem
              :span="1"
              :label="t('main.rt.驳回原因')"
              form-type="textarea"
              :rows="5"
              v-model="stepData.checkRecord.msg"
              disabled-item
              :maxlength="2000"
            />
          </a-row>
        </div>
      </CsCard>

      <CsCard :title="t('main.rt.根因分析')" class="mt-[16px]">
        <a-row :gutter="24">
          <CsFormItem
            :span="1"
            :label="t('main.rt.根因分析')"
            prop="rootCauseAnalysis"
            form-type="textarea"
            :rows="6"
            v-model="stepData.rootCauseAnalysis"
            required
            :maxlength="2000"
          />
        </a-row>
      </CsCard>

      <RtUploadFile :title="t('main.rt.附件信息')" v-model="stepData.baseFiles" :disabled="disabled" stage="根因分析" />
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
  import { useI18n } from '@/hooks/web/useI18n';
  import { useRoute } from 'vue-router';
  import { router } from '@/router';
  import RtUploadFile from '../components/RtUploadFile.vue';
  import OperationRecords from '@/views/rt/management/components/OperationRecords.vue';
  import microHelper from '@/utils/microHelper';

  const { t } = useI18n();
  const route = useRoute();

  interface CheckRecordForm {
    flawIsClose: number | string;
    createBy_dictText: string;
    acceptanceTime: string;
    msg: string;
  }

  interface OperationRecord {
    id: number;
    stage: string;
    operator: string;
    department: string;
    action: string;
    time: string;
  }

  interface AnalysisStepForm {
    checkRecord?: CheckRecordForm;
    rootCauseAnalysis: string;
    baseFiles: File[];
    operationRecords: OperationRecord[];
  }

  const { stepData: rawStepData, disabled, registerValidator, unregisterValidator } = useStepForm('analysis');
  const stepData = rawStepData as unknown as WritableComputedRef<AnalysisStepForm>;

  const formRef = ref();
  provide('ruleFormRef', formRef);
  provide('disabled', disabled);

  const yesNoOptions = [
    { text: t('main.index.是'), value: '1' },
    { text: t('main.index.否'), value: '2' },
  ];

  const ensureDefaults = () => {
    const current = (stepData.value && typeof stepData.value === 'object' ? stepData.value : {}) as Partial<AnalysisStepForm>;
    const checkRecord = current.checkRecord || null;

    stepData.value = {
      checkRecord: checkRecord
        ? {
            flawIsClose: checkRecord.flawIsClose ?? '2',
            createBy_dictText: checkRecord.createBy_dictText ?? '',
            acceptanceTime: checkRecord.acceptanceTime ?? '',
            msg: checkRecord.msg ?? '',
          }
        : undefined,
      rootCauseAnalysis: current.rootCauseAnalysis ?? '',
      baseFiles: current.baseFiles ?? [],
      operationRecords: current.operationRecords ?? [],
    };
  };

  ensureDefaults();

  onMounted(() => {
    registerValidator?.('analysis', async () => {
      if (!formRef.value) return true;
      await formRef.value.validate();
      return true;
    });
  });

  onBeforeUnmount(() => {
    unregisterValidator?.('analysis');
  });

  const handleReject = () => {
    // 确保从路由参数中正确获取ID
    const rtId = route.params.id as string;
    if (rtId) {
      microHelper.forcePush({
        name: 'Reject',
        query: { rtId: rtId, tab: t('main.rt.驳回记录') },
      });
    }
  };

  defineExpose({ stepData });
</script>

<style scoped lang="less">
  .rt-step-analysis {
    min-height: 320px;
  }

  .review-record__toolbar {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 12px;
  }

  .review-record__row {
    margin-bottom: 12px;
  }
</style>
