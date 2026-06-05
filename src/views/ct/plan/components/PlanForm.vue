<template>
  <div class="plan-form-container" v-if="!isClue">
    <div class="plan-form-header" v-if="pageType === 'detail' && !!formState.oaState && !showApproval">
      <a-button type="primary" @click="handleViewApproval">
        {{ t('main.ct.查看审批') }}
      </a-button>
    </div>
  </div>
  <a-form ref="ruleFormRef" :model="formState" name="basic" layout="vertical" autocomplete="off" :disabled="disabled">
    <!--基本信息-->
    <BaseForm v-model="formState" :disabled="disabled" current="0" :coding="formState.coding" :hyperlink-fn="hyperlinkFn" :is-clue="isClue" />

    <template v-if="isClue ? formState.needRectify === '1' : true">
      <!--测试人员信息-->
      <TesterInfo v-model="formState" :disabled="disabled" @clearValidate="clearValidate" />

      <!--关联控制点-->
      <RelatedControl v-model="formState" :disabled="disabled" @clearValidate="clearValidate" />

      <!--计划描述-->
      <ProjectDescription v-model="formState" :disabled="disabled" @clearValidate="clearValidate" />

      <!--样本信息-->
      <!--<SampleInfo v-model="formState" :disabled="disabled" @clearValidate="clearValidate" @loading="getLoading" />-->

      <!--测试材料-->
      <RtUploadFile v-model="formState.baseFiles" :title="t('main.ct.评估材料')" :disabled="disabled" :limit="999" stage="CT计划发起" />
    </template>
  </a-form>
</template>

<script lang="ts" setup>
  import BaseForm from './BaseForm.vue';
  import TesterInfo from './TesterInfo.vue';
  import RelatedControl from './RelatedControl.vue';
  import ProjectDescription from './ProjectDescription.vue';
  // import SampleInfo from './SampleInfo.vue';
  import RtUploadFile from '@/views/rt/management/components/RtUploadFile.vue';
  import { ref, nextTick, watch, provide, reactive, onMounted } from 'vue';
  import { useRoute } from 'vue-router';
  import { useI18n } from '@/hooks/web/useI18n';
  import { Form, message } from 'ant-design-vue';
  import { detail, saveOrUpdate, submitPlan, viewApproval } from '@/views/ct/plan/api';
  import microHelper from '@/utils/microHelper';
  import microConfirm from '@/utils/microConfirm';
  import { FormData } from '@/views/ct/plan/type.d';

  interface Props {
    modelValue?: Record<string, any>; // 更明确的类型定义
    disabled?: boolean;
    showApproval?: boolean;
    isClue?: boolean;
    current?: number;
    id?: string;
    viewId?: string;
    cluesId?: string;
    hyperlinkFn?: () => void;
  }
  const props = withDefaults(defineProps<Props>(), {
    disabled: false,
    showApproval: false,
    isClue: false,
    viewId: 'CTPlanList',
    current: 0,
  });

  const ruleFormRef = ref<typeof Form>();

  provide('ruleFormRef', ruleFormRef);

  const { t } = useI18n();
  const route = useRoute();
  const pageType = route.params.type;
  const formState = reactive(new FormData());

  const emit = defineEmits(['update:modelValue', 'clearValidate', 'loading']);

  watch(
    () => props.modelValue,
    (newVal) => {
      if (pageType === 'detail' && props.isClue) {
        const entity = {
          ...newVal?.ctMasterDetail,
          needRectify: newVal?.cluesInfo?.needRectify,
          noNeedReason: newVal?.cluesInfo?.noNeedReason,
        };
        Object.assign(formState, entity);
      }
    },
    { immediate: true, deep: true }
  );

  // const disabled = computed(() => {
  //   return pageType === 'detail'
  // });

  const clearValidate = async (key) => {
    await clearValidateFields(key);
    emit('clearValidate', key);
  };

  const clearValidateFields = async (fieldName) => {
    await nextTick();
    await ruleFormRef?.value?.clearValidate(fieldName);
  };

  const handleViewApproval = async () => {
    try {
      const res = await viewApproval({ id: route.params.id });

      // 检查不同的数据结构
      let url = '';
      if (res && res.result) {
        url = res.result;
      } else if (res && res.data && res.data.result) {
        url = res.data.result;
      } else if (typeof res === 'string') {
        url = res;
      }

      if (url) {
        if (url.includes('code":500') || url.includes('success":false') || url.includes('操作失败')) {
          message.warning(t('main.ct.暂无审批信息'));
        } else {
          // 去除链接两端的反引号和空格
          const cleanUrl = url.replace(/^`\s*|\s*`$/g, '');
          // 只有当链接有效时才跳转
          if (cleanUrl && cleanUrl.trim() && cleanUrl.startsWith('http')) {
            window.open(cleanUrl, '_blank');
          } else {
            message.warning(t('main.ct.暂无审批信息'));
          }
        }
      } else {
        message.warning(t('main.ct.暂无审批信息'));
      }
    } catch (error) {
      message.error(t('main.ct.查看审批失败'));
    }
  };

  const getLoading = async (show, tip) => {
    emit('loading', show, tip);
  };

  const getEntity = async () => {
    const ctMasterId = props.id;
    emit('loading', true);
    const res = await detail({ id: ctMasterId });
    Object.assign(formState, res);
    emit('loading', false);
  };

  const handleSave = async (close = true) => {
    if (!close) {
      const valid = await validateForm();
      if (!valid) return false;
    }

    const isSubmit = close ? await microConfirm.confirmSave() : await microConfirm.confirmSubmission();
    if (!isSubmit) return false;
    emit('loading', true);
    try {
      const params = {
        ...formState,
      };
      if (props.cluesId) {
        params.cluesId = props.cluesId;
      }
      if (close) {
        const res = await saveOrUpdate(params, props.id);
        if (!props.id) {
          await resetForm();
          await microHelper.closeAndPush({ name: 'CTPlanForm', params: { id: res, type: 'edit' }, query: { tab: route.query.tab } });
        }
      } else {
        await submitPlan(params);
        message.success(t('main.index.提交成功'));
      }
      if (close) {
        message.success(t('main.index.保存成功'));
      }
      await microHelper.reloadPage(props.viewId);
      emit('loading', false);
      return true;
    } catch (error) {
      emit('loading', false);
    }
  };

  const handleSubmit = async () => {
    const isSubmit = await handleSave(false);
    if (!isSubmit) return;
    await microHelper.closeAndPush({ name: props.viewId });
    await resetForm();
  };

  const resetForm = async () => {
    await nextTick();
    await ruleFormRef?.value?.resetFields();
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

  onMounted(async () => {
    if (props.id) {
      await getEntity();
    }
    if (props.isClue && !formState.needRectify && pageType === 'edit') {
      formState.needRectify = '2';
    }
  });

  defineExpose({
    handleSubmit,
    handleSave,
    resetForm,
    getEntity,
  });
</script>

<style scoped lang="less">
  .plan-form-header {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 15px;
  }
</style>
