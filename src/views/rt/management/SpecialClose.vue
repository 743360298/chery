<!-- 特殊关闭 -->
<template>
  <a-layout class="company-cancellation-form p-[16px]" :key="id">
    <a-spin tip="Loading..." :spinning="loading">
      <a-layout-content class="p-[10px] mh-[280px] m-0">
        <CsCard :title="t('main.rt.基本信息')">
          <a-form ref="formRef" :model="formData" layout="vertical">
            <!-- 1. 缺陷编码 -->
            <a-row :gutter="24">
              <a-col :span="8">
                <a-form-item :label="t('main.rt.缺陷编码')" name="coding">
                  <a-input v-model:value="formData.coding" disabled />
                </a-form-item>
              </a-col>
              <!-- 2. 缺陷名称 -->
              <a-col :span="8">
                <a-form-item :label="t('main.rt.缺陷名称')" name="name">
                  <a-input v-model:value="formData.name" disabled />
                </a-form-item>
              </a-col>
              <!-- 3. 大区/地区部 -->
              <a-col :span="8">
                <a-form-item :label="t('main.rt.大区/地区部')" name="regionName">
                  <a-input v-model:value="formData.regionName" disabled />
                </a-form-item>
              </a-col>
              <!-- </a-row>

            4. 子公司名称
            <a-row :gutter="24"> -->
              <a-col :span="8">
                <a-form-item :label="t('main.rt.子公司名称')" name="companyName">
                  <a-input v-model:value="formData.companyName" disabled />
                </a-form-item>
              </a-col>
              <!-- 5. 缺陷类型 -->
              <a-col :span="8">
                <a-form-item :label="t('main.rt.缺陷类型')" name="flawType">
                  <a-input v-model:value="formData.flawType_dictText" disabled />
                </a-form-item>
              </a-col>
              <!-- 6. 缺陷等级 -->
              <a-col :span="8">
                <a-form-item :label="t('main.rt.缺陷等级')" name="flawLevel">
                  <a-input v-model:value="formData.flawLevel_dictText" disabled />
                </a-form-item>
              </a-col>
              <!-- </a-row>

            7. 内控矩阵分类
            <a-row :gutter="24"> -->
              <a-col :span="8">
                <a-form-item :label="t('main.rt.内控矩阵分类')" name="processMatrixId">
                  <a-input v-model:value="formData.processMatrixId" disabled />
                </a-form-item>
              </a-col>
              <!-- 8. 业务领域 -->
              <a-col :span="8">
                <a-form-item :label="t('main.rt.业务领域')" name="businessDomain">
                  <a-input v-model:value="formData.businessDomain_dictText" disabled />
                </a-form-item>
              </a-col>
              <!-- 9. 流程名称 -->
              <a-col :span="8">
                <a-form-item :label="t('main.rt.流程名称')" name="processName">
                  <a-input v-model:value="formData.processName" disabled />
                </a-form-item>
              </a-col>
              <!-- </a-row>

            10. 缺陷来源
            <a-row :gutter="24"> -->
              <a-col :span="8">
                <a-form-item :label="t('main.rt.缺陷来源')" name="flawSource">
                  <a-input v-model:value="formData.flawSource_dictText" disabled />
                </a-form-item>
              </a-col>
              <!-- 11. 计划制定方式 -->
              <a-col :span="8" v-if="formData.stage > 2">
                <a-form-item :label="t('main.rt.计划制定方式')" name="planType">
                  <a-input v-model:value="planTypeText" disabled />
                </a-form-item>
              </a-col>
              <!-- 12. 期望关闭日期 -->
              <a-col :span="8">
                <a-form-item :label="t('main.rt.期望关闭日期')" name="expectCloseTime">
                  <a-input v-model:value="formData.expectCloseTime" disabled />
                </a-form-item>
              </a-col>
              <!-- </a-row>

            13. 状态
            <a-row :gutter="24"> -->
              <a-col :span="8">
                <a-form-item :label="t('main.rt.整改状态')" name="state">
                  <a-input :value="render.renderSwitch(String(formData.state), getDictItemsFromCache('rt_rectify_state'))" disabled />
                </a-form-item>
              </a-col>
              <!-- 14. 跟进人/跟进人部门 -->
              <a-col :span="8" v-if="formData.stage > 2">
                <a-form-item :label="t('main.rt.跟进人')" name="followUpName">
                  <a-input v-model:value="formData.followUpName" disabled />
                </a-form-item>
              </a-col>
              <a-col :span="8" v-if="formData.stage > 2">
                <a-form-item :label="t('main.rt.跟进人部门')" name="followUpDepartment">
                  <a-input v-model:value="formData.followUpDepartment" disabled />
                </a-form-item>
              </a-col>
              <!-- </a-row>

            15. 缺陷详细描述
            <a-row :gutter="24"> -->
              <a-col :span="24">
                <a-form-item :label="t('main.rt.缺陷详细描述')" name="flawDescribe">
                  <a-textarea v-model:value="formData.flawDescribe" :rows="3" disabled />
                </a-form-item>
              </a-col>
            </a-row>
          </a-form>
        </CsCard>

        <CsCard :title="t('main.rt.特殊场景')" class="mt-[16px]">
          <a-form ref="closeFormRef" :model="closeData" layout="vertical">
            <a-row :gutter="24">
              <a-col :span="8">
                <a-form-item
                  :label="t('main.rt.关闭原因')"
                  name="closeReason"
                  :rules="[{ required: true, message: t('main.rt.关闭原因') + t('sys.form.不能为空'), trigger: 'change' }]"
                >
                  <a-select
                    v-model:value="closeData.closeReason"
                    :options="closeReasonOptions"
                    :placeholder="t('main.index.请选择')"
                    :disabled="isDetails"
                  />
                </a-form-item>
              </a-col>
              <a-col v-if="closeDisabled" :span="8">
                <a-form-item :label="t('main.rt.缺陷编码')" name="codingId" :rules="codingIdRules">
                  <a-input
                    v-model:value="closeData.codingId"
                    :readonly="isDetails"
                    @click="!isDetails && openSelectModal()"
                    :placeholder="t('main.index.请选择')"
                    :disabled="isDetails"
                  ></a-input>
                </a-form-item>
              </a-col>
              <a-col v-if="closeDisabled" :span="8">
                <a-form-item :label="t('main.rt.缺陷名称')" name="repetitiveDefectName">
                  <a-input v-model:value="closeData.repetitiveDefectName" disabled />
                </a-form-item>
              </a-col>
            </a-row>
            <a-row :gutter="24">
              <a-col v-if="closeDisabled" :span="8">
                <a-form-item :label="t('main.rt.缺陷来源')" name="flawSource">
                  <a-select v-model:value="closeData.flawSource" :options="flawSourceOptions" disabled />
                </a-form-item>
              </a-col>
              <a-col v-if="closeDisabled" :span="8">
                <a-form-item :label="t('main.rt.整改状态')" name="state">
                  <a-select v-model:value="closeData.state" :options="stageOptions" disabled />
                </a-form-item>
              </a-col>
            </a-row>
            <a-row :gutter="24">
              <a-col v-if="!closeDisabled" :span="24">
                <a-form-item :label="t('main.rt.说明')" name="closeExplanation">
                  <a-textarea
                    v-model:value="closeData.closeExplanation"
                    :rows="3"
                    :maxlength="2000"
                    :placeholder="t('sys.form.请输入')"
                    :disabled="isDetails"
                  />
                </a-form-item>
              </a-col>
            </a-row>
          </a-form>
        </CsCard>

        <!-- 1. 附件 -->
        <a-row :gutter="24">
          <a-col :span="24">
            <RtUploadFile class="mt-[16px]" :title="t('main.rt.附件信息')" v-model="formData.baseFiles" :margin-bottom="16" :disabled="isDetails" />
          </a-col>
        </a-row>
        <div class="form-footer">
          <!-- <a-button type="primary" @click="handleOaCallbackSimulateFn(1)"> {{ t('sys.btn.审批中') }} </a-button>
          <a-button type="primary" @click="handleOaCallbackSimulateFn(2)"> {{ t('sys.btn.审批通过') }} </a-button>
          <a-button type="primary" @click="handleOaCallbackSimulateFn(3)"> {{ t('sys.btn.审批拒绝') }} </a-button> -->
          <a-button v-if="!isDetails" type="primary" @click="handleSubmit"> {{ t('sys.btn.提交') }} </a-button>
          <a-button @click="handleCancel">{{ t('sys.btn.关闭') }}</a-button>
        </div>
      </a-layout-content>
    </a-spin>

    <!-- 选择缺陷对话框 -->
    <a-modal
      v-model:open="selectModalVisible"
      :title="t('main.rt.选择缺陷')"
      width="1200px"
      @cancel="handleModalCancel"
      @ok="handleSelectConfirm"
      :okButtonProps="{ disabled: !selectedRow }"
    >
      <BasicTable @register="registerSelectTable" :rowSelection="selectRowSelection" :can-resize="true" />
    </a-modal>
  </a-layout>
</template>

<script lang="ts" name="SpecialClose" setup>
  import { computed, onMounted, ref, watch } from 'vue';
  import { useRoute } from 'vue-router';
  import { useI18n } from '@/hooks/web/useI18n';
  import CsCard from '@/components/CsCard/index.vue';
  import { message, type FormInstance } from 'ant-design-vue';
  import { getSpecialCloseDetail, specialCloseSubmit, getRTManagementList, handleOaCallbackSimulate } from './api';
  import RtUploadFile from './components/RtUploadFile.vue';
  import microHelper from '/@/utils/microHelper';
  import microConfirm from '@/utils/microConfirm';
  import { BasicTable } from '@/components/Table';
  import { useTable } from '@/components/Table';
  import { rtManagementColumns, specialCloseSearchFormSchemas } from './data';
  import { initDictOptions } from '@/utils/dict/JDictSelectUtil';
  import { render } from '@/utils/common/renderUtils';
  import { getDictItemsFromCache } from '@/utils/dict';
  import { strict } from 'assert';

  const { t } = useI18n();
  const route = useRoute();
  const id = route.params.id;
  const type = route.params.type as string;
  const isDetails = computed(() => type === 'details');
  const loading = ref(false);
  const formData = ref<any>({
    coding: '', // 缺陷编码
    name: '', // 缺陷名称
    regionName: '', // 大区/地区部
    companyName: '', // 子公司名称
    flawType_dictText: '', // 缺陷类型
    businessDomain_dictText: '', // 业务领域
    flawLevel_dictText: '', // 缺陷等级
    processMatrixId: '', // 内控矩阵分类（接口未返回，自定义字段名）
    businessDomain: '', // 业务领域
    processName: '', // 流程名称
    flawSource_dictText: '', // 缺陷来源
    planType: null, // 计划制定方式
    expectCloseTime: '', // 期望关闭日期
    stage: '', // 状态
    followUpName: '', // 跟进人
    followUpDepartment: '', // 跟进人部门
    flawDescribe: '', // 缺陷详细描述
  });
  const formRef = ref<FormInstance>();
  const closeFormRef = ref<FormInstance>();

  const closeData = ref<any>({
    closeReason: '',
    codingId: '',
    repetitiveDefectName: '',
    flawSource: '',
    stage: '',
    closeExplanation: '',
  });

  // 计划制定方式选项
  const planTypeOptions = [
    { text: '本人制定，本人执行', value: 1 },
    { text: '本人制定，他人执行', value: 2 },
  ];

  // 计划制定方式显示文本
  const planTypeText = computed(() => {
    const planType = formData.value.planType;
    if (planType === undefined || planType === null) {
      return '';
    }
    const option = planTypeOptions.find((opt) => opt.value === planType);
    return option ? option.text : '';
  });

  // 表单校验
  const validateForm = async (): Promise<boolean> => {
    try {
      // 进行表单校验，包括条件校验规则
      await closeFormRef.value?.validate();
      return true;
    } catch (error) {
      // 表单校验失败，错误信息会显示在输入框下方
      return false;
    }
  };

  const handleOaCallbackSimulateFn = async (oaState: number) => {
    try {
      await handleOaCallbackSimulate({
        id: id,
        oaState: oaState,
      });

      await microHelper.refreshCurrent();
    } catch (error) {
      message.error(t('main.index.模拟OA回调失败'));
    }
  };

  const handleSubmit = async () => {
    // 自定义校验（包含条件校验）
    const isValid = await validateForm();
    if (!isValid) {
      return;
    }

    const confirm = await microConfirm.confirmSubmission();
    if (!confirm) {
      return;
    }

    try {
      await specialCloseSubmit({
        id: id,
        closeReason: closeData.value.closeReason,
        codingId: closeData.value.codingId,
        closeExplanation: closeData.value.closeExplanation,
        baseFiles: formData.value.baseFiles,
      })
        .then(async () => {
          message.success(t('main.index.提交成功'));
          await microHelper.closeCurrent({ name: 'RTManagement' });
        })
        .catch((err) => {
          message.error(t('main.index.提交失败') + ':' + err);
        });
    } catch (error) {
      message.error(t('main.index.提交失败'));
    }
  };

  const handleCancel = async () => {
    await microHelper.closeCurrent({ name: 'RTManagement' });
  };

  const closeDisabled = computed(() => {
    return closeData.value.closeReason === '5';
  });

  // 监听关闭原因变化，清空相关字段
  watch(
    () => closeData.value.closeReason,
    (newVal, oldVal) => {
      if (loading.value) {
        return;
      }
      // 如果关闭原因发生变化，清空相关字段
      if (newVal !== oldVal && oldVal !== undefined && oldVal !== '') {
        if (newVal === '5') {
          // 切换到"重复缺陷"，清空说明字段
          closeData.value.closeExplanation = '';
        } else {
          // 切换到其他关闭原因，清空重复缺陷相关字段
          closeData.value.codingId = '';
          closeData.value.repetitiveDefectName = '';
          closeData.value.flawSource = '';
          closeData.value.stage = '';
        }
        // 清除表单验证状态
        closeFormRef.value?.clearValidate();
      }
    }
  );

  // 缺陷编码验证规则（当关闭原因是"重复缺陷"时必填）
  const codingIdRules = computed(() => {
    if (closeDisabled.value) {
      return [
        {
          required: true,
          message: t('main.rt.缺陷编码') + t('sys.form.不能为空'),
          trigger: 'blur',
        },
      ];
    }
    return [];
  });

  // 字典选项
  const closeReasonOptions = ref<any[]>([]);
  const flawSourceOptions = ref<any[]>([]);
  const stageOptions = ref<any[]>([]);

  // 加载字典数据
  const loadDictOptions = async () => {
    try {
      const [closeReasonRes, flawSourceRes, stageRes] = await Promise.all([
        initDictOptions('rt_close_reason'),
        initDictOptions('defect_source'),
        initDictOptions('rt_rectify_state'),
      ]);
      closeReasonOptions.value = (closeReasonRes || []).map((item: any) => ({
        label: item.text || item.title || item.label,
        value: item.value,
      }));
      flawSourceOptions.value = (flawSourceRes || []).map((item: any) => ({
        label: item.text || item.title || item.label,
        value: item.value,
      }));
      stageOptions.value = (stageRes || []).map((item: any) => ({
        label: item.text || item.title || item.label,
        value: item.value,
      }));
    } catch (error) {
      // 加载字典数据失败
    }
  };

  // 选择缺陷对话框
  const selectModalVisible = ref(false);
  const selectedRow = ref<any>(null);
  const selectedRowKeys = ref<string[]>([]);

  const getRTManagementListData = (record) => {
    const params = { ...record };

    // 加上固定参数
    params.rtId = id;
    params.stateReport = 5;

    return getRTManagementList(params);
  };

  // 表格配置
  const [registerSelectTable, { reload: reloadSelectTable }] = useTable({
    api: getRTManagementListData,
    columns: rtManagementColumns,
    canResize: true,
    useSearchForm: true, // 启用搜索表单
    // 常规查询条件
    formConfig: {
      schemas: specialCloseSearchFormSchemas, // 传入搜索表单配置
      autoAdvancedCol: 3, // 超过3个字段就显示展开/收起按钮（默认是3）
      labelAlign: 'right', // 标签左对齐
      rowProps: { gutter: 10 },
      labelWidth: 105, // 标签宽度自适应
    },
    pagination: {
      pageSize: 10,
    },
  });

  // 单选配置
  const selectRowSelection = computed(() => ({
    type: 'radio' as const,
    selectedRowKeys: selectedRowKeys.value,
    onChange: (keys: string[], rows: any[]) => {
      selectedRowKeys.value = keys;
      selectedRow.value = rows[0] || null;
    },
  }));

  // 打开选择对话框
  const openSelectModal = () => {
    selectModalVisible.value = true;
    selectedRow.value = null;
    selectedRowKeys.value = [];
    reloadSelectTable();
  };

  // 确认选择
  const handleSelectConfirm = () => {
    if (selectedRow.value) {
      closeData.value.codingId = selectedRow.value.coding;
      closeData.value.repetitiveDefectName = selectedRow.value.name;
      closeData.value.flawSource = String(selectedRow.value.flawSource);
      closeData.value.state = String(selectedRow.value.state);
      selectModalVisible.value = false;
    }
  };

  // 取消选择
  const handleModalCancel = () => {
    selectModalVisible.value = false;
    selectedRow.value = null;
    selectedRowKeys.value = [];
  };

  onMounted(async () => {
    try {
      loading.value = true;
      // 加载字典数据
      await loadDictOptions();
      // 加载详情数据
      await getSpecialCloseDetail({ id }).then((res) => {
        formData.value = res;
      });
      if (isDetails.value) {
        closeData.value.closeReason = String(formData.value?.closeReason) || '';
        closeData.value.codingId = formData.value?.specialSceneList?.coding || '';
        closeData.value.repetitiveDefectName = formData.value?.specialSceneList?.name || '';
        closeData.value.flawSource = String(formData.value?.specialSceneList?.flawSource) || '';
        closeData.value.state = String(formData.value?.specialSceneList?.state) || '';
        closeData.value.closeExplanation = formData.value?.closeExplanation || '';
      }
    } catch (error) {
      message.error(t('layout.header.tooltipErrorLog') + ':' + error);
    } finally {
      loading.value = false;
    }
  });
</script>

<style scoped></style>
