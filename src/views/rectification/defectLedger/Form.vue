<template>
  <a-layout class="defect-ledger-form p-[16px]">
    <a-spin :spinning="loading">
      <a-layout-content>
        <!-- 表单内容区域 -->
        <a-form ref="ruleFormRef" :model="formState" layout="vertical">
          <!-- 基本信息 - 所有 stage 都展示 -->
          <BasicInfo :modelValue="formState" :expanded="true" :disabled="disabled" />

          <!--整改问题列表-->
          <RectificationIssues :model-value="{ rectifyIssues: defectIssue, stage: 1, type: formState.type || sourceType }" disabled />

          <!--附件信息-->
          <UploadFile :title="t('main.index.附件信息')" v-model="formState.baseFiles" :limit="999" :disabled="disabled" :expanded="false" />

          <!--操作记录-->
          <!--<OperationLog />-->
        </a-form>

        <!-- 底部按钮 -->
        <div class="form-footer bg-white" style="margin-top: 24px; text-align: right">
          <template v-if="!disabled">
            <a-button type="primary" @click="handleSave(5)">{{ t('sys.btn.保存') }}</a-button>
            <a-button type="primary" @click="handleSave(1)">{{ t('sys.btn.提交') }}</a-button>
          </template>

          <a-button @click="handleClose">{{ t('sys.btn.关闭') }}</a-button>
        </div>
      </a-layout-content>
    </a-spin>
  </a-layout>
</template>

<script lang="ts" name="DefectLedgerForm" setup>
  import { ref, reactive, onMounted, nextTick, provide } from 'vue';
  import { useRoute } from 'vue-router';
  import type { FormInstance } from 'ant-design-vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import microHelper from '@/utils/microHelper';
  import microConfirm from '/@/utils/microConfirm';
  import UploadFile from '@/views/components/upload/UploadFile.vue';
  import BasicInfo from './components/BasicInfo.vue';
  // import OperationLog from './components/OperationLog.vue';
  import RectificationIssues from './components/RectificationIssues.vue';
  import { FormData, IssueIdItem } from './type.d';
  import { useUserStoreWithOut } from '/@/store/modules/user';
  import { useMessage } from '@/hooks/web/useMessage';
  import { Form, message } from 'ant-design-vue';
  import { saveAndUpdate, getAuditIssueApi, getRectifyMasterIssuesApi } from './api';
  import { getRectifyMasterInfo } from '@/views/rectification/management/api';

  const { t } = useI18n();
  const { createMessage } = useMessage();
  const route = useRoute();
  const formRef = ref<FormInstance>();
  provide('ruleFormRef', formRef);

  const id = route.params.id?.toString();
  const pageType = route.params.type;
  const sourceType = route.query?.sourceType || '';
  provide('pageType', pageType);
  const disabled = pageType === 'detail';
  const loading = ref(false);
  provide('loading', loading);

  const formState = reactive(new FormData());
  const defectIssue = reactive([]);
  const userStore = useUserStoreWithOut();
  const userInfo = userStore.getUserInfo;

  const ruleFormRef = ref<typeof Form>();

  provide('ruleFormRef', ruleFormRef);

  const clearValidate = async (fieldName?: any) => {
    await nextTick();
    await formRef.value?.clearValidate(fieldName);
  };

  const handleSave = async (state: number) => {
    if (state === 1) {
      const valid = await validateForm();
      if (!valid) return false;

      const confirm = await microConfirm.confirmSubmission();
      if (!confirm) return;
    }
    const params = {
      ...formState,
      state: state,
      expectCloseTime: formState.expectCloseTime ? `${formState.expectCloseTime} 23:59:59` : '',
    };
    if (id) {
      delete params.issueIds;
    }
    const res = await saveAndUpdate(params);
    if (state === 1) {
      message.success(t('main.index.提交成功'));
      await microHelper.closeAndPush({ name: 'DefectLedger' });
    } else {
      message.success(t('main.index.保存成功'));
      await microHelper.closeAndPush({ name: 'DefectLedgerForm', params: { id: res.id, type: 'edit' }, query: { tab: route.query.tab } });
    }
    await microHelper.reloadPage('DefectLedger');
    await microHelper.reloadPage('RectificationManagement');
  };

  const initEntity = async () => {
    try {
      loading.value = true;
      await ruleFormRef.value?.resetFields();
      const entity = JSON.parse(decodeURIComponent(route.query.entity));
      Object.assign(formState, {
        ...new FormData(),
        steps: 1,
        issueIds: entity.issueIds,
        // admPersonCharge: entity?.personCharge,
        // principalPersonCharge: entity?.personCharge,
        // principalPersonChargeDictText: entity?.personCharge_dictText,
        // orgCodeDictText: entity.personChargeOrg,
      });

      if (formState.issueIds && formState.issueIds.length > 0) {
        const issueIds = formState.issueIds.map((item) => item.id);
        await getAuditIssue(issueIds, route.query.sourceType);
      }
      loading.value = false;
    } catch (error) {
      loading.value = false;
    } finally {
      loading.value = false;
    }
  };

  const getEntity = async () => {
    loading.value = true;
    const res = await getRectifyMasterInfo(id);
    Object.assign(formState, res);
    if (formState.issueIds && formState.issueIds.length > 0) {
      await getAuditIssue(formState.issueIds, formState.type);
    }
    loading.value = false;
  };

  const getAuditIssue = async (issueIds, sourceType) => {
    const res = sourceType === '5' ? await getRectifyMasterIssuesApi(issueIds) : await getAuditIssueApi(issueIds);

    Object.assign(defectIssue, res);

    const principalPersonChargeInfo = res?.[0];
    if (principalPersonChargeInfo) {
      formState.admPersonCharge = formState.admPersonCharge || principalPersonChargeInfo.principalPersonCharge;
      formState.principalPersonCharge = formState.principalPersonCharge || principalPersonChargeInfo.principalPersonCharge;
      formState.orgCodeDictText = formState.orgCodeDictText || principalPersonChargeInfo.principalPersonChargeDepartment;
      formState.principalPersonChargeDictText = formState.principalPersonChargeDictText || principalPersonChargeInfo.principalPersonChargeName;

      formState.principalPersonChargeName = formState.principalPersonChargeName || principalPersonChargeInfo.principalPersonChargeName;
      formState.principalPersonCode = formState.principalPersonCode || principalPersonChargeInfo.principalPersonCode;

      if (sourceType === '5') {
        formState.supervisoryPersonName = formState.supervisoryPersonName || principalPersonChargeInfo.supervisoryPersonName;
        formState.supervisoryPersonWorkNo = formState.supervisoryPersonWorkNo || principalPersonChargeInfo.supervisoryPersonWorkNo;
        formState.supervisoryPersonCode = formState.supervisoryPersonCode || principalPersonChargeInfo.supervisoryPersonCode;

        // formState.principalPersonChargeName = formState.principalPersonChargeName || principalPersonChargeInfo.principalPersonChargeName;
        formState.principalPersonWorkNo = formState.principalPersonWorkNo || principalPersonChargeInfo.principalPersonWorkNo;
        // formState.principalPersonCode = formState.principalPersonCode || principalPersonChargeInfo.principalPersonCode;

        formState.admPersonChargeName = formState.admPersonChargeName || principalPersonChargeInfo.admPersonChargeName;
        formState.admPersonChargeWorkNo = formState.admPersonChargeWorkNo || principalPersonChargeInfo.admPersonChargeWorkNo;
        formState.admPersonChargeCode = formState.admPersonChargeCode || principalPersonChargeInfo.admPersonChargeCode;
      }
    }
  };

  // 关闭
  const handleClose = () => {
    if (disabled) {
      microHelper.closeAndPush({ name: 'DefectLedger' });
      return;
    }
    microConfirm.confirmClose(true, { name: 'DefectLedger' });
  };

  const validateForm = async () => {
    const valid = ruleFormRef?.value?.validate();
    if (valid) {
      await scrollToFirstError();
    }
    return valid;
  };

  const scrollToFirstError = async (el?: string) => {
    await nextTick();

    await new Promise((r) => setTimeout(r, 30));

    const errorElements = document.querySelectorAll(el ?? '.ant-form-item-explain-error');
    if (errorElements.length > 0) {
      errorElements[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  onMounted(() => {
    if (pageType === 'add') {
      initEntity();
    } else {
      getEntity();
    }
  });
</script>
