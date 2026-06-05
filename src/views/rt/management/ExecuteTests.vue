<template>
  <a-layout class="execute-tests p-[16px]">
    <a-spin :tip="loadingTip" :spinning="loading">
      <a-layout-content class="p-[10px] mh-[280px] m-0">
        <a-form ref="ruleFormRef" :model="formState" name="basic" layout="vertical" autocomplete="off" :disabled="disabled">
          <!--样本信息-->
          <SampleInfo v-model="formState" :disabled="disabled" @clearValidate="clearValidate" @loading="getLoading" />

          <!--执行结果-->
          <ExecutionResult v-model="formState" :disabled="disabled" @clearValidate="clearValidate" />
        </a-form>

        <div class="form-footer">
          <a-space>
            <template v-if="!disabled">
              <a-button type="primary" @click="handleSave">{{ t('sys.btn.保存') }}</a-button>
            </template>
            <a-button @click="handleCancel">{{ t('sys.btn.关闭') }}</a-button>
          </a-space>
        </div>
      </a-layout-content>
    </a-spin>
  </a-layout>
</template>
<script lang="ts" name="RTExecuteTestsForm" setup>
  import RtUploadFile from '@/views/rt/management/components/RtUploadFile.vue';
  import SampleInfo from '@/views/rt/management/components/SampleInfo.vue';
  import ExecutionResult from './components/ExecutionResult.vue';
  import DefectConfirmation from '@/views/ct/plan/components/DefectConfirmation.vue';
  import { provide, ref, nextTick, onMounted, reactive, computed } from 'vue';
  import { Form } from 'ant-design-vue';
  import microHelper from '@/utils/microHelper';
  import microConfirm from '@/utils/microConfirm';
  import { useRoute, useRouter } from 'vue-router';
  import { useI18n } from '@/hooks/web/useI18n';
  import { rtCheckInfo, saveRtCheck } from './api';
  import { RtKcpInfo, ExecuteTestsFormData, SampleDataItem, RtKcpInfoGradeResult } from '@/views/rt/management/type.d';
  import { useMessage } from '@/hooks/web/useMessage';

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
  const viewName = 'RTForm';
  provide('ruleFormRef', ruleFormRef);
  const entity = JSON.parse(decodeURIComponent(route.query.entity));

  const disabled = computed(() => {
    return pageType === 'detail' ? true : false;
  });

  const clearValidate = async (fieldName: string) => {
    await nextTick();
    await ruleFormRef?.value?.clearValidate(fieldName);
  };
  const getLoading = async (show, tip = 'Loading...') => {
    loadingTip.value = tip;
    loading.value = show;
  };

  const validateForm = async () => {
    const valid = ruleFormRef.value.validate();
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

  const handleSave = async () => {
    const valid = await validateForm();
    if (!valid) return false;

    await saveRtCheck(formState);
    createMessage.success(t('main.index.保存成功'));
    await microHelper.reloadPage(viewName);
    await microHelper.closeCurrent();
  };

  const resetForm = async () => {
    await nextTick();
    await ruleFormRef?.value?.resetFields();
  };

  const goBack = async () => {
    await microHelper.closeCurrent();
    // await microHelper.closeCurrent({
    //   name: viewName,
    //   params: { type: 'edit', id: entity.id },
    //   query: { tab: `${entity.name}-${t('main.rt.RT管理')}-${t('sys.btn.编辑')}`, step: 6 },
    // });
  };

  const handleCancel = async () => {
    // 显示取消确认提示
    if (pageType === 'detail') {
      await goBack();
    } else {
      const isClose = await microConfirm.confirmClose(false);
      if (!isClose) return;
      await nextTick();
      await resetForm();
      await goBack();
    }
  };

  const getEntity = async () => {
    try {
      const params = {
        rtCheckId: id,
        rtKcpInfoId: kcpId,
      };

      const res = await rtCheckInfo(params);
      Object.assign(formState, new ExecuteTestsFormData(), res);

      formState.rtKcpInfo = res.rtKcpInfo || new RtKcpInfo();
      formState.rtKcpInfoGradeResult = res.rtKcpInfoGradeResult || new RtKcpInfoGradeResult();

      formState.samplingType = formState?.rtKcpInfoGradeResult?.samplingType || formState.rtKcpInfo?.samplingType;

      formState.isSample = formState?.rtKcpInfoGradeResult?.isSample?.toString() || '';

      formState.obey = formState?.rtKcpInfoGradeResult?.obey?.toString() || '';
      formState.testDoc = formState?.rtKcpInfoGradeResult?.testDoc?.toString() || '';

      formState.samplingFile = res.rtKcpInfoGradeResult?.samplingFile || '';
      formState.samplingFileName = res.rtKcpInfoGradeResult?.samplingFileName || '';

      formState.samplingId = formState?.rtKcpInfoGradeResult?.sampling?.id || formState.rtKcpInfo?.sampling?.id;
      formState.samplingName = formState?.rtKcpInfoGradeResult?.sampling?.schemeName || formState.rtKcpInfo?.sampling?.schemeName;
    } catch (error) {}
  };

  onMounted(async () => {
    await getEntity();
  });
</script>

<style scoped></style>
