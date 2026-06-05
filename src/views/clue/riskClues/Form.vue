<template>
  <a-layout class="ct-plan-form p-[16px]">
    <a-spin tip="Loading..." :spinning="loading">
      <PlanForm
        v-if="['2', '3'].includes(clueType)"
        ref="planFormRef"
        :disabled="disabled"
        view-id="RiskClues"
        :model-value="riskEntity"
        :hyperlink-fn="hyperlinkFn"
        is-clue
        :clues-id="id"
        @loading="getLoading"
      />
      <DefectConfirmationForm
        v-if="clueType === '1'"
        ref="defectConfirmationFormRef"
        :rt-master="riskEntity"
        :disabled="disabled"
        view-id="RiskClues"
        :hyperlink-fn="hyperlinkFn"
        @loading="getLoading"
      />

      <IauForm
        v-if="['4', '5', '6'].includes(clueType)"
        ref="iauFormRef"
        @loading="getLoading"
        view-id="RiskClues"
        :hyperlink-fn="hyperlinkFn"
        @getstate="disabledState = $event"
      />

      <div class="form-footer">
        <a-space>
          <a-button type="primary" v-if="!disabled" @click="handleSubmit">{{ t('sys.btn.提交') }}</a-button>
          <a-button @click="handleCancel">{{ t('sys.btn.关闭') }}</a-button>
        </a-space>
      </div>
    </a-spin>
  </a-layout>
</template>

<script lang="ts" name="RiskCluesForm" setup>
  import PlanForm from '@/views/ct/plan/components/PlanForm.vue';
  import DefectConfirmationForm from './components/DefectConfirmationForm.vue';
  import IauForm from './components/IauForm.vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import microHelper from '@/utils/microHelper';
  import { computed, ref, nextTick, onMounted, reactive, defineAsyncComponent } from 'vue';
  import { useRoute } from 'vue-router';
  import microConfirm from '@/utils/microConfirm';
  import { getRtDetail, getCtDetail } from '@/views/clue/riskClues/api';
  import { RtDetailItem } from '@/views/clue/riskClues/type.d';
  import { navigateToRiskInfo } from '@/views/clue/riskClues/riskNavigation';

  const { t } = useI18n();

  const route = useRoute();
  const id = route.params.id;
  const pageType = route.params.type;
  const clueType = route.params?.clueType?.toString(); // 线索类型：1 rt, 2/3 ct
  const planFormRef = ref<InstanceType<typeof PlanForm> | null>(null);
  const defectConfirmationFormRef = ref<InstanceType<typeof DefectConfirmationForm> | null>(null);
  const iauFormRef = ref<InstanceType<typeof IauForm> | null>(null);
  const loading = ref(false);
  const riskEntity = reactive(new RtDetailItem());
  const disabledState = ref(false);

  const disabled = computed(() => {
    return pageType === 'detail' || disabledState.value;
  });

  const reloadPage = async () => {
    await microHelper.reloadPage('RiskClues');
  };

  const getLoading = async (show) => {
    loading.value = show;
  };

  const handleSubmit = async () => {
    if (!clueType) return;
    if (['2', '3'].includes(clueType)) {
      await planFormRef.value.handleSubmit();
    } else if (clueType === '1') {
      await defectConfirmationFormRef.value.handleSubmit();
    } else {
      await iauFormRef.value.handleSubmit();
    }
  };

  const handleCancel = async () => {
    // 显示取消确认提示
    if (pageType === 'detail') {
      await microHelper.closeAndPush({ name: 'RiskClues' });
    } else {
      const isClose = await microConfirm.confirmClose(false);
      if (!isClose) return;
      await nextTick();
      await planFormRef?.value?.resetForm();
      await microHelper.closeAndPush({ name: 'RiskClues' });
    }
  };

  const getRtEntity = async () => {
    loading.value = true;
    const res = await getRtDetail({ id });
    Object.assign(riskEntity, res);
    loading.value = false;
  };

  const getCtEntity = async () => {
    loading.value = true;
    const res = await getCtDetail({ id });
    Object.assign(riskEntity, res);
    loading.value = false;
  };

  // 风险信息查看
  const hyperlinkFn = async () => {
    const riskRelationId = riskEntity?.cluesInfo?.riskRelationId ?? '';
    await navigateToRiskInfo(clueType, riskRelationId);
  };

  onMounted(async () => {
    if (!clueType) return;
    try {
      switch (clueType) {
        case '1':
          await getRtEntity();
          break;
        case '2':
        case '3':
          await getCtEntity();
          break;
        case '4':
        case '5':
        case '6':
          iauFormRef.value.getEntity();
          break;
        default:
          // 处理未知状态
          break;
      }
    } catch (error) {}
  });
</script>
