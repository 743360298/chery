<!-- Saca计划待办 -->
<template>
  <div class="p-[16px]" :key="id as string">
    <a-spin tip="Loading..." :spinning="loading">
      <div class="title bg-white">{{ stepData.title }}</div>
      <div>
        <a-form layout="vertical" :model="stepData" ref="formRef">
          <BasicInformation
            :title="t('main.saca.基本信息')"
            v-model="stepData.sacaMaster"
            :disabled="true"
            :sacaPlanStatusOptions="sacaPlanStatusOptions"
            :businessDivisionOptions="businessDivisionOptions"
            :namePrefix="['sacaMaster']"
          />

          <cs-card :title="t('main.saca.舞弊合规')" :showExtra="true">
            <FraudComplianceToDo v-model="stepData.fraudInfoList" v-model:fraudMsg="stepData.fraudMsg" :disabled="!disabled" />
            <a-form-item :label="t('main.saca.说明')" name="fraudMsg">
              <a-textarea :rows="3" v-model:value="stepData.fraudMsg" :disabled="!disabled" show-count :maxlength="2000" />
            </a-form-item>
          </cs-card>

          <RtUploadFile :title="t('main.rt.附件信息')" v-model="stepData.fraudFiles" :disabled="!disabled" stage="舞弊合规" />
        </a-form>
      </div>
      <!-- 底部按钮区域 -->
      <div class="form-footer">
        <a-space>
          <!-- 保存按钮 -->
          <a-button v-if="disabled" type="primary" @click="handleSave"> {{ t('sys.btn.保存') }} </a-button>
          <!-- 提交按钮 -->
          <a-button v-if="disabled" type="primary" @click="handleSubmit"> {{ t('sys.btn.提交') }} </a-button>
          <!-- 关闭按钮 -->
          <a-button @click="handleCancel">{{ t('sys.btn.关闭') }}</a-button>
        </a-space>
      </div>
    </a-spin>
  </div>
</template>

<script lang="ts" name="SacaTaskToDo" setup>
  import { useRoute } from 'vue-router';
  import { useI18n } from '@/hooks/web/useI18n';
  import { computed, ref, watch } from 'vue';
  import CsCard from '@/components/CsCard/index.vue';
  import FraudComplianceToDo from './components/FraudComplianceToDo.vue';
  import BasicInformation from './components/BasicInformation.vue';
  import { getDictItemsFromCache } from '/@/utils/dict';
  import RtUploadFile from '@/views/rt/management/components/RtUploadFile.vue';
  import { getPmApi, savePmApi, submitPmApi } from '/@/views/saca/task/api';
  import { useMessage } from '@/hooks/web/useMessage';
  import microHelper from '/@/utils/microHelper';
  import microConfirm from '@/utils/microConfirm';

  const { t } = useI18n();
  const route = useRoute();
  const id = route.params.id;
  const pageType = route.params.type;

  const loading = ref(false);
  const disabled = ref(false);
  const { createMessage } = useMessage();

  const formRef = ref(); // 子组件实例引用

  interface strpDataType {
    title: string;
    coding: string;
    createBy: string;
    createBy_dictText: string;
    createTime: string;
    fraudFiles: Array<any>;
    fraudInfoList: Array<any>;
    fraudMsg: string;
    id: string;
    sacaMaster: object;
    sacaMasterId: string;
    sacaTestPersonnel: string;
    sacaTestPersonnelList: object;
    stage: string;
    stage_dictText: string;
    state: string;
    todoStatus: string;
    state_dictText: string;
    sysOrgCode: string;
    sysOrgCode_dictText: string;
  }

  const stepData = ref<strpDataType>({
    title: '',
    coding: '',
    createBy: '',
    createBy_dictText: '',
    createTime: '',
    fraudFiles: [],
    fraudInfoList: [],
    fraudMsg: '',
    id: '',
    sacaMaster: {},
    sacaMasterId: '',
    sacaTestPersonnel: '',
    sacaTestPersonnelList: {},
    stage: '',
    stage_dictText: '',
    state: '',
    todoStatus: '',
    state_dictText: '',
    sysOrgCode: '',
    sysOrgCode_dictText: '',
  });

  const sacaPlanStatusOptions = computed(() =>
    getDictItemsFromCache('saca_plan_state').map((item) => ({
      label: item.label,
      value: item.value,
    }))
  );
  const businessDivisionOptions = computed(() =>
    getDictItemsFromCache('saca_business_division').map((item) => ({
      label: item.label,
      value: item.value,
    }))
  );

  // 初始化报告数据
  const initReportData = async () => {
    loading.value = true;
    try {
      const res = await getPmApi({ id });
      if (res) {
        stepData.value = res;
      }
    } catch (error) {
      // createMessage.error('获取待办页详情失败:');
    } finally {
      loading.value = false;
    }
  };

  // 保存待办页数据
  const handleSave = async () => {
    loading.value = true;
    try {
      const res = await savePmApi(stepData.value);
      if (res && res.code === 200) {
        createMessage.success('保存成功');
      } else {
        // createMessage.error(res?.message || '保存失败');
      }

      await microHelper.refreshCurrent();
    } catch (error) {
    } finally {
      loading.value = false;
    }
  };

  // 提交待办页数据
  const handleSubmit = async () => {
    loading.value = true;
    try {
      // 触发当前步骤表单校验
      if (formRef.value?.validate) {
        await formRef.value.validate();
      }

      const ecqr = await microConfirm.confirmSubmission();
      if (!ecqr) {
        return;
      }

      // 提交数据
      const res = await submitPmApi(stepData.value);
      if (res && res.code === 200) {
        createMessage.success('提交成功');
      } else {
        createMessage.error(res?.message || '提交失败');
      }

      await microHelper.closeCurrent({ name: 'SacaTaskList' });
      await microHelper.reloadPage('SacaTaskList');
    } catch (error) {
      createMessage.error('提交失败：表单校验未通过');
    } finally {
      loading.value = false;
    }
  };

  // 关闭待办页
  const handleCancel = async () => {
    if (pageType === 'detail') {
      await microHelper.closeAndPush({ name: 'SacaTaskList' });
    } else {
      await microConfirm.confirmClose(true, { name: 'SacaTaskList' });
    }
    await microHelper.reloadPage('SacaTaskList');
  };

  watch(
    () => stepData.value,
    (newVal) => {
      if (newVal) {
        disabled.value = newVal.todoStatus === '2';
      }
    },
    { immediate: true, deep: true }
  );

  // 组件挂载时初始化数据
  initReportData();
</script>

<style scoped lang="less">
  .title {
    font-size: 18px;
    font-weight: bold;
    line-height: 55px;
    text-align: center;
    margin-bottom: 10px;
  }
</style>
