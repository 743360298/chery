<template>
  <a-form ref="ruleFormRef" :model="formState" name="basic" layout="vertical" autocomplete="off" :disabled="disabled">
    <!--缺陷确认-->
    <DefectConfirmation
      ref="defectConfirmationRef"
      v-model="formState"
      :disabled="disabled"
      :rt-master="rtMaster"
      :control-point="formState.ctKcpInfoGradeDetailResults"
      :hyperlink-fn="hyperlinkFn"
      @clearValidate="clearValidate"
    />
  </a-form>
</template>

<script lang="ts" name="RiskCluesDefectConfirmationForm" setup>
  import DefectConfirmation from './DefectConfirmation.vue';
  import { provide, ref, nextTick, onMounted, reactive, computed, watch } from 'vue';
  import { Form } from 'ant-design-vue';
  import microHelper from '@/utils/microHelper';
  import { useRoute, useRouter } from 'vue-router';
  import { useI18n } from '@/hooks/web/useI18n';
  import { CtKcpInfo, ExecuteTestsFormData } from '@/views/ct/plan/type.d';
  import { useMessage } from '@/hooks/web/useMessage';
  import microConfirm from '@/utils/microConfirm';
  import { addRtFromOther } from '@/views/pr/plan/api';
  import { RtDetailItem } from '@/views/clue/riskClues/type';

  interface Props {
    viewId?: string;
    rtMaster: RtDetailItem[];
    hyperlinkFn?: () => void;
  }
  const props = withDefaults(defineProps<Props>(), {
    viewId: '',
  });

  const defectConfirmationRef = ref<InstanceType<typeof DefectConfirmation> | null>(null);
  const { createMessage } = useMessage();
  const { t } = useI18n();
  const route = useRoute();
  const router = useRouter();
  const id = route.params.id;
  const kcpId = route.params.kcpId;
  const pageType = route.params.type;
  const loading = ref(false);
  const loadingTip = ref('Loading...');
  const formState = reactive(new ExecuteTestsFormData());
  const ruleFormRef = ref<typeof Form>();

  provide('ruleFormRef', ruleFormRef);

  const emit = defineEmits(['loading']);

  const disabled = computed(() => {
    return pageType === 'detail' ? true : false;
  });

  watch(
    () => props.rtMaster,
    (newVal) => {
      const entity = {
        ...newVal,
        rtMasterFromOtherAddParams: newVal?.rtMasterList || [],
        needRectify: newVal?.cluesInfo?.needRectify || '',
        noNeedReason: newVal?.cluesInfo?.noNeedReason || '',
      };
      Object.assign(formState, entity);
    },
    { immediate: true, deep: true }
  );

  const clearValidate = async (fieldName: string) => {
    await nextTick();
    await ruleFormRef?.value?.clearValidate(fieldName);
  };

  const validateForm = async () => {
    const valid = ruleFormRef?.value?.validate();
    if (valid) {
      await scrollToFirstError();
    }
    return valid;
  };

  const scrollToFirstError = async () => {
    await nextTick();
    await new Promise((r) => setTimeout(r, 30));
    const errorElements = document.querySelectorAll('.ant-form-item-explain-error');
    if (errorElements.length > 0) {
      errorElements[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleSubmit = async () => {
    const isSubmit = await handleSave(false);
    if (!isSubmit) return;
    await microHelper.closeAndPush({ name: props.viewId });
    await resetForm();
  };

  const handleSave = async (close = true) => {
    const valid = await validateForm();
    if (!valid) return false;

    const isSubmit = close ? await microConfirm.confirmSave() : await microConfirm.confirmSubmission();
    if (!isSubmit) return false;
    const params =
      defectConfirmationRef.value.hasDefect === '1'
        ? formState.rtMasterFromOtherAddParams
        : [
            {
              flawSource: '5',
              sourceId: route.params.id,
              needRectify: '2',
              noNeedReason: formState.noNeedReason,
            },
          ];
    emit('loading', true);
    try {
      await addRtFromOther(params);
      createMessage.success(t('main.index.提交成功'));
      await microHelper.reloadPage(props.viewId);
      await microHelper.closeCurrent();
      emit('loading', false);
    } catch (error) {
      emit('loading', false);
    }
  };

  const resetForm = async () => {
    await nextTick();
    await ruleFormRef?.value?.resetFields();
  };

  const getEntity = async () => {};

  onMounted(async () => {
    // await getEntity();
    // Object.assign(formState, props.rtMaster);
  });

  defineExpose({
    handleSubmit,
    handleSave,
    resetForm,
    getEntity,
  });
</script>
