<!-- Risk Form -->
<!-- 风险评估表单组件 -->
<template>
  <a-layout class="p-[16px]">
    <!-- 加载状态遮罩 -->
    <a-spin tip="Loading..." :spinning="loading">
      <a-layout-content class="mh-[280px] m-0">
        <!-- 步骤条头部区域 -->
        <div class="risk-step-header" v-if="stepsSwitch">
          <div class="risk-step-nav-block cs-steps">
            <!-- 步骤导航组件 -->
            <a-steps :current="currentStepIndex" type="navigation" size="small">
              <a-step
                v-for="(item, index) in stepConfigs"
                :key="item.key"
                :title="item.title"
                :status="getStepStatus(index)"
                :disabled="!isStepClickable(index)"
                @click="handleStepClick(index)"
                :class="isStepClickable(index) ? 'cursor-pointer' : 'cursor-not-allowed'"
              />
            </a-steps>
          </div>
        </div>
        <!-- 步骤内容区域 -->
        <div class="step-content">
          <!-- 动态表单组件，包裹在 a-form 中以便于统一校验 -->
          <!-- model 绑定当前步骤的数据，ref 用于获取表单实例进行校验 -->
          <!-- <a-form ref="formRef" :model="currentStepData" layout="vertical" class="h-full"> -->
          <component :is="currentStepComponent" ref="stepComponentRef" :key="currentStepConfig.key" />
          <!-- </a-form> -->
        </div>

        <OperationRecords module="saca" v-if="currentStepConfig.key !== 'assessmentCompletion'" :operation-records="operationLogResDate ?? []" />

        <!-- 底部按钮区域 -->
        <div class="form-footer">
          <a-space>
            <!--<a-button v-if="pageType === 'detail' && !stepsSwitch" type="primary" @click="handleOaCallbackSimulateFn(1)">-->
            <!--  {{ t('sys.btn.审批中') }}-->
            <!--</a-button>-->
            <!--<a-button v-if="pageType === 'detail' && !stepsSwitch" type="primary" @click="handleOaCallbackSimulateFn(2)">-->
            <!--  {{ t('sys.btn.审批通过') }}-->
            <!--</a-button>-->
            <!--<a-button v-if="pageType === 'detail' && !stepsSwitch" type="primary" @click="handleOaCallbackSimulateFn(3)">-->
            <!--  {{ t('sys.btn.审批拒绝') }}-->
            <!--</a-button>-->
            <!-- 保存按钮 -->
            <a-button v-if="!disabled && !stepDisabled && currentStepIndex !== 5" type="primary" @click="handleSave">
              {{ t('sys.btn.保存') }}
            </a-button>
            <!-- 提交按钮 -->
            <a-button v-if="!disabled && !stepDisabled && currentStepIndex !== 5" type="primary" @click="handleSubmit">
              {{ t('sys.btn.提交') }}
            </a-button>
            <!-- 关闭按钮 -->
            <a-button @click="handleCancel">{{ t('sys.btn.关闭') }}</a-button>
          </a-space>
        </div>
      </a-layout-content>
    </a-spin>
  </a-layout>
</template>

<script lang="ts" name="SacaTaskForm" setup>
  import { computed, onMounted, provide, reactive, ref, toRaw, watch, nextTick } from 'vue';
  import { useRoute } from 'vue-router';
  import { useI18n } from '@/hooks/web/useI18n';
  import {
    addSacaMasterApi,
    subSacaMasterApi,
    getInitiateDataApi,
    getBusinessAssessmentDataApi,
    getRiskIdentificationDataApi,
    getDefectJudgmentDataApi,
    getAssessmentAcceptanceDataApi,
    getAssessmentCompletionDataApi,
    handleOaCallbackSimulateApi,
    getOperationLog,
    saveBusinessAssessmentApi,
    subBusinessAssessmentApi,
    saveRiskIdentificationApi,
    subRiskIdentificationApi,
    saveDefectJudgmentApi,
    subDefectJudgmentApi,
    saveAssessmentAcceptanceApi,
    subAssessmentAcceptanceApi,
  } from './api';
  import { riskStepConfigs } from './steps';
  import { riskStepInjectionKey } from './steps/context';
  import type { RiskFormData, RiskStepKey } from './type';
  import { useMessage } from '@/hooks/web/useMessage';
  import microHelper from '/@/utils/microHelper';
  import microConfirm from '@/utils/microConfirm';
  import OperationRecords from '@/views/rt/management/components/OperationRecords.vue';

  // 基础 Hook 初始化
  const { t } = useI18n();
  const route = useRoute();
  const { createMessage } = useMessage();

  // 路由参数获取
  const id = route.params.id; // 表单ID
  const pageType = route.params.type; // 页面类型 (如 detail)
  const routeName = route.name as string; // 路由名称
  const csh = ref(false);

  const props = defineProps({
    stepsSwitch: {
      type: Boolean,
      default: true,
    },
  });

  // 响应式状态定义
  const loading = ref(false); // 加载状态
  // const formRef = ref<FormInstance>(); // 表单实例引用
  const stepComponentRef = ref(); // 子组件实例引用

  // 表单数据状态
  const formState = reactive<RiskFormData>({
    id: id as string,
    steps: {
      initiate: {}, // 发起评估数据
      businessAssessment: {}, // 业务评估数据
      riskIdentification: {}, // 风险识别数据
      defectJudgment: {}, // 缺陷判断数据
      assessmentAcceptance: {}, // 评估验收数据
      assessmentCompletion: {}, // 评估完成数据
    },
  });

  const stepsSwitch = computed(() => props.stepsSwitch);

  // 计算是否禁用 (详情模式下禁用)
  const disabled = computed(() => {
    return pageType === 'detail';
  });

  const stepDisabled = ref<boolean>(false);

  // 步骤控制状态
  // 根据stepsSwitch（false为计划发起隐藏进度条，true为任务管理业务评估显示步骤条）初始化步骤：没有步骤条 为第一步(0)，否则为第二步(1)
  const currentStepIndex = ref(stepsSwitch.value ? 1 : 0);
  const currentStage = ref<number | null>(null); // 当前阶段 (预留)
  const stepConfigs = riskStepConfigs; // 步骤配置列表

  // 计算当前步骤的配置、组件和数据
  const currentStepConfig = computed(() => stepConfigs[currentStepIndex.value]);
  const currentStepComponent = computed(() => currentStepConfig.value.component);
  const currentStepData = computed(() => formState.steps[currentStepConfig.value.key]);

  const sacaMasterId = ref(''); // Saca计划ID

  // 记录已加载数据的步骤，避免重复请求
  const loadedSteps = ref<Set<RiskStepKey>>(new Set());
  // 记录操作记录是否已加载
  const operationLogResDate = ref<any>([]);
  /**
   * 获取步骤详情数据
   * @param key 步骤 Key
   */
  const fetchStepData = async (key: RiskStepKey) => {
    if (!id) return;

    // 如果已经加载过该步骤的数据，直接返回
    if (loadedSteps.value.has(key) && csh.value) {
      return;
    }

    loading.value = true;
    try {
      let res;
      const params = { id };
      const operationLogRes = await getOperationLog({ businessId: id });
      if (operationLogRes) {
        operationLogResDate.value = operationLogRes;
      }
      switch (key) {
        case 'initiate':
          const initiateParams = { id: routeName === 'SacaPlanForm' ? id : sacaMasterId.value };
          res = await getInitiateDataApi(initiateParams);
          break;
        case 'businessAssessment':
          res = await getBusinessAssessmentDataApi(params);
          sacaMasterId.value = res?.sacaMasterId || '';
          break;
        case 'riskIdentification':
          res = await getRiskIdentificationDataApi(params);
          break;
        case 'defectJudgment':
          res = await getDefectJudgmentDataApi(params);
          break;
        case 'assessmentAcceptance':
          res = await getAssessmentAcceptanceDataApi(params);
          break;
        case 'assessmentCompletion':
          res = await getAssessmentCompletionDataApi(params);
          break;
      }
      if (res) {
        updateStepData(key, res);
        await syncCurrentStepWithStage(res);
      }
      // 标记该步骤已加载
      loadedSteps.value.add(key);
    } catch (error) {
      // console.error(error);
    } finally {
      loading.value = false;
    }
  };

  const syncCurrentStepWithStage = async (res) => {
    if (csh.value) return;

    csh.value = true;
    const stageValue = (res as any).stage;
    if (stageValue !== undefined && stageValue !== null) {
      const stageNumber = Number(stageValue);
      if (!Number.isNaN(stageNumber)) {
        currentStage.value = stageNumber;
      }
    }
    if (!stepsSwitch.value || !currentStage.value) return;
    const targetIndex = Math.min(Math.max(currentStage.value - 1, 0), stepConfigs.length - 1);
    if (currentStepIndex.value === targetIndex) return;
    currentStepIndex.value = targetIndex;
    const targetKey = stepConfigs[targetIndex].key;
    if (!loadedSteps.value.has(targetKey as RiskStepKey)) {
      await fetchStepData(targetKey as RiskStepKey);
    }
  };

  /**
   * 处理步骤点击事件
   * @param index 点击的步骤索引
   */
  const handleStepClick = (index: number) => {
    if (!isStepClickable(index)) return;
    currentStepIndex.value = index;

    const key = stepConfigs[index].key;
    fetchStepData(key);
  };

  /**
   * 判断步骤是否可点击
   * @param index 步骤索引
   */
  const isStepClickable = (index: number) => {
    if (!currentStage.value) return true;
    const maxIndex = Math.min(currentStage.value - 1, stepConfigs.length - 1);
    return index <= maxIndex;
  };

  /**
   * 获取步骤的状态样式 (process/finish/wait)
   * @param index 步骤索引
   */
  const getStepStatus = (index: number) => {
    if (!currentStage.value) {
      if (index === currentStepIndex.value) return 'process';
      if (index < currentStepIndex.value) return 'finish';
      return 'wait';
    }
    const maxIndex = Math.min(currentStage.value - 1, stepConfigs.length - 1);
    if (index === currentStepIndex.value) return 'process';
    if (index <= maxIndex) return 'finish';
    return 'wait';
  };

  /**
   * 更新特定步骤的数据
   * @param key 步骤 Key
   * @param value 新的数据对象
   */
  const updateStepData = (key: RiskStepKey, value: Record<string, any>) => {
    formState.steps[key] = value;
  };

  /**
   * 判断特定步骤是否禁用
   * @param key 步骤 Key
   */
  const isStepDisabled = (key: RiskStepKey) => {
    if (!currentStage.value) return false;
    const stepIndex = stepConfigs.findIndex((item) => item.key === key);
    if (stepIndex === -1) return false;
    const stageIndex = Math.min(currentStage.value - 1, stepConfigs.length - 1);
    if (stepIndex < stageIndex) return true;
    if (stepIndex === stageIndex) return false;
    return true;
  };

  // 向子组件注入上下文
  provide(riskStepInjectionKey, {
    formState: formState.steps,
    updateStepData,
    disabled: disabled.value,
    currentStepIndexRef: currentStepIndex,
    currentStepIndex: currentStepIndex.value,
    currentStageRef: currentStage,
    isStepDisabled,
  });

  // 跳转Saca计划编辑页
  const tiaozhuan = async (data) => {
    await microHelper.forcePush({
      name: 'SacaPlanForm',
      params: { type: 'edit', id: data?.id || '' },
      query: { tab: `${data?.coding || ''}-${t('main.saca.SACA计划')}-${t('sys.btn.编辑')}` },
    });
  };

  const res = ref<any>({});
  /**
   * 处理保存操作
   *
   */
  const handleSave = async () => {
    try {
      loading.value = true;
      const currentData = toRaw(currentStepData.value);
      const stepKey = currentStepConfig.value.key;
      let res: any;

      switch (stepKey) {
        case 'initiate':
          res = await addSacaMasterApi(currentData);
          break;
        case 'businessAssessment':
          res = await saveBusinessAssessmentApi(currentData);
          break;
        case 'riskIdentification':
          res = await saveRiskIdentificationApi(currentData);
          break;
        case 'defectJudgment':
          res = await saveDefectJudgmentApi(currentData);
          break;
        case 'assessmentAcceptance':
          res = await saveAssessmentAcceptanceApi(currentData);
          break;
        case 'assessmentCompletion':
          // await saveAssessmentCompletionApi(currentData);
          break;
        default:
          createMessage.warning(`未找到该步骤的保存接口: ${stepKey}`);
      }
      // 使用 res.code 判断是否成功
      if (res && res.code === 200) {
        createMessage.success(t('main.index.保存成功'));
        if (stepsSwitch.value) {
          csh.value = false;
          await fetchStepData(currentStepConfig.value.key);
          if (stepComponentRef.value?.clearValidate) {
            await stepComponentRef.value.clearValidate();
          }
        } else {
          if (pageType === 'edit') {
            microHelper.refreshCurrent();
          } else {
            microHelper.closeCurrent(); // 保存后关闭当前页面
            await tiaozhuan(res?.result || '');
          }
        }
      } else {
        createMessage.error(res?.message || '保存失败');
      }
    } catch (error) {
      // createMessage.error('保存失败');
    } finally {
      loading.value = false;
    }
  };

  /**
   * 处理提交操作
   * 包含表单校验逻辑
   */
  const handleSubmit = async () => {
    try {
      const stepKey = currentStepConfig.value.key;
      if (stepKey === 'riskIdentification') {
        const riskStepData: any = formState.steps.riskIdentification || {};
        const list = Array.isArray(riskStepData.riskInfoList) ? riskStepData.riskInfoList : [];
        if (list.length === 0) {
          createMessage.error(t('main.saca.请识别TOP10风险列表中至少需要1条数据'));
          return;
        }
      }
      // 触发当前步骤表单校验
      if (stepComponentRef.value?.validate) {
        // await stepComponentRef.value.validate();
        await validateForm();
      }

      const ecqr = await microConfirm.confirmSubmission();
      if (!ecqr) {
        return;
      }
      let res: any;

      loading.value = true;
      const currentData = toRaw(currentStepData.value);

      switch (stepKey) {
        case 'initiate':
          res = await subSacaMasterApi(currentData);
          break;
        case 'businessAssessment':
          res = await subBusinessAssessmentApi(currentData);
          break;
        case 'riskIdentification':
          res = await subRiskIdentificationApi(currentData);
          break;
        case 'defectJudgment':
          res = await subDefectJudgmentApi(currentData);
          break;
        case 'assessmentAcceptance':
          res = await subAssessmentAcceptanceApi(currentData);
          break;
        case 'assessmentCompletion':
          // await submitAssessmentCompletionApi(currentData);
          break;
        default:
          createMessage.warning(`未找到该步骤的提交接口: ${stepKey}`);
      }

      // 使用 res.code 判断是否成功
      if (res && res.code === 200) {
        createMessage.success(t('main.index.提交成功'));
        if (stepsSwitch.value) {
          csh.value = false;
          await fetchStepData(currentStepConfig.value.key);
        } else {
          await microHelper.closeCurrent({ name: 'SacaPlanList' });
          await microHelper.reloadPage('SacaPlanList');
        }
      } else {
        createMessage.error(res?.message || '提交失败');
      }
    } catch (error) {
      // createMessage.error('提交失败：表单校验未通过');
    } finally {
      loading.value = false;
    }
  };

  watch(
    () => currentStepIndex.value,
    () => {
      stepDisabled.value = isStepDisabled(currentStepConfig.value.key);
    }
  );

  /**
   * 处理取消/关闭操作
   */
  const handleCancel = async () => {
    if (pageType === 'detail') {
      await microHelper.closeAndPush(stepsSwitch.value ? { name: 'SacaTaskList' } : { name: 'SacaPlanList' });
    } else {
      await microConfirm.confirmClose(true, stepsSwitch.value ? { name: 'SacaTaskList' } : { name: 'SacaPlanList' });
    }
    await microHelper.reloadPage(stepsSwitch.value ? 'SacaTaskList' : 'SacaPlanList');
  };

  const handleOaCallbackSimulateFn = async (oaState: number) => {
    loading.value = true;
    try {
      await handleOaCallbackSimulateApi({
        id: id,
        oaState: oaState,
      });

      await microHelper.closeCurrent();
      await microHelper.reloadPage(stepsSwitch.value ? 'SacaTaskList' : 'SacaPlanList');
    } catch (error) {
      // createMessage.error(t('main.index.模拟OA回调失败'));
    } finally {
      loading.value = false;
    }
  };

  const validateForm = async () => {
    const valid = stepComponentRef.value.validate();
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

  // 组件挂载时的逻辑
  onMounted(() => {
    // 如果存在 ID，则加载数据 (编辑模式)
    if (id) {
      fetchStepData(currentStepConfig.value.key);
    }
  });
</script>

<style scoped lang="less">
  .risk-step-header {
    margin-bottom: 20px;
  }
  .step-content {
    margin-bottom: 20px;
  }
  .cs-steps {
    border-radius: 4px;
    background-color: @component-background;

    // 针对不同移动设备的适配
    @media (max-width: 576px) {
      // 超小屏幕手机
      position: static;
      top: auto;
      z-index: auto;
    }

    @media (min-width: 577px) and (max-width: 768px) {
      // 平板设备
      position: static;
      top: auto;
      z-index: auto;
    }

    .hide-item {
      width: 1px;
      height: 1px;
      overflow: hidden;
    }
  }
</style>
