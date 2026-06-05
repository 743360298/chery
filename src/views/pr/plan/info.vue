<template>
  <a-spin :spinning="loading" :tip="t('common.loadingText')">
    <div class="pr-plan-info">
      <div class="step-card cs-steps bg-white">
        <a-steps type="navigation" size="small" :current="viewingStep" :items="stepItems" class="pr-step-nav bg-white" @change="handleStepChange" />
      </div>
      <div class="card-stack">
        <!-- Step 0: PR计划发起 -->
        <template v-if="viewingStep === 0">
          <BaseForm
            v-if="showBaseForm"
            ref="baseFormRef"
            :key="formKey"
            v-model="formState"
            :disabled="baseFormDisabled"
            :expanded="true"
            :region-options="regionOptions"
            :country-options="countryOptions"
            :company-options="companyOptions"
            :unit-options="unitOptions"
            :business-domain-options="businessDomainOptions"
            :validation-error="validateErrors.baseForm"
          />
          <ConnectPRCheckLibraryCard
            v-if="showPRCheckLibrary"
            v-model="selectedPRCheckLibraries"
            :disabled="baseFormDisabled"
            :show-link-button="currentStep <= 1 && !disabled"
            :validation-error="validateErrors.checkList"
            @change="handlePRCheckLibraryChange"
          />
        </template>

        <!-- Step 1: PR执行 -->
        <template v-if="viewingStep === 1">
          <!-- <BaseForm v-if="showBaseForm" ref="baseFormRef" :key="formKey" v-model="formState"
            :disabled="baseFormDisabled" :expanded="baseFormExpanded" :region-options="regionOptions"
            :country-options="countryOptions" :company-options="companyOptions" :unit-options="unitOptions"
            :business-domain-options="businessDomainOptions" :validation-error="validateErrors.baseForm" /> -->
          <BCReviewCard
            v-if="showBCReview"
            ref="bcReviewCardRef"
            :dataSource="checkSubListRejected"
            v-model:reviewResult="formState.reviewResult"
            :is-completed="formState.isCompleted"
            :reject-count="formState.rejectCount"
            :disabled="prExecuteDisabled"
          />

          <PRExecuteCheckLibraryItemCard
            v-if="showPRExecute"
            ref="prExecuteCardRef"
            :dataSource="checkSubListExecute"
            :disabled="prExecuteDisabled"
            v-model:testExplain="formState.testExplain"
            :model-value="formState"
            :validationError="validateErrors.execution"
            @update:dataSource="mergeExecuteCheckSubList"
            @update:modelValue="(val) => Object.assign(formState, val)"
            @clearValidate="clearValidate"
          />
          <RtUploadFile
            v-if="showExecutionFiles"
            v-model="formState.executionFiles"
            :title="t('main.pr.附件信息')"
            :disabled="isReadOnlyStatus || prExecuteDisabled"
            :limit="999"
          />
        </template>

        <!-- Step 2: 测试复核 -->
        <template v-if="viewingStep === 2">
          <PendingReviewCard
            v-if="isPendingReviewStatus"
            ref="pendingReviewCardRef"
            :dataSource="checkSubListExecute"
            :reviewResult="formState.reviewResult || []"
            :is-completed="formState.isCompleted"
            :initial-is-completed="pendingReviewInitialIsCompleted"
            :disabled="pendingReviewCardDisabled"
            :plan-id="formState.id"
            :plan-coding="formState.coding"
            :reject-count="formState.rejectCount"
            :creator-name="formState.createBy_dictText"
            @update:dataSource="mergeExecuteCheckSubList"
            @update:reviewResult="(val) => (formState.reviewResult = val)"
            @update:isCompleted="(val) => (formState.isCompleted = Number(val))"
          />
          <PendingReviewCard
            v-if="isReadOnlyStatus"
            ref="pendingReviewCardRefReadOnly"
            :dataSource="checkSubListExecute"
            :reviewResult="formState.reviewResult || []"
            :is-completed="formState.isCompleted"
            :plan-id="formState.id"
            :plan-coding="formState.coding"
            :reject-count="formState.rejectCount"
            :creator-name="formState.createBy_dictText"
            :disabled="true"
            @update:isCompleted="(val) => (formState.isCompleted = Number(val))"
          />
        </template>

        <!-- Step 3: PR结束 -->
        <template v-if="viewingStep === 3">
          <RtUploadFile v-if="showExecutionFiles" v-model="archivedFiles" title="附件归档" :disabled="true" :limit="999" />
        </template>
      </div>
      <div v-if="showEditActions" class="page-actions bg-white">
        <a-space>
          <a-button type="primary" :loading="saving" :disabled="saving || submitting" @click="handleClickSave" v-has="canSave">
            {{ t('sys.btn.保存') }}
          </a-button>
          <a-button type="primary" :loading="submitting" :disabled="saving || submitting" @click="handleClickSubmit" v-has="canSubmit">
            {{ t('sys.btn.提交') }}
          </a-button>
          <a-button :disabled="saving || submitting" @click="handleClickClose"> {{ t('sys.btn.关闭') }} </a-button>
        </a-space>
      </div>
      <div v-else class="page-actions bg-white">
        <a-space>
          <a-button :disabled="saving || submitting" @click="handleClose"> {{ t('sys.btn.关闭') }} </a-button>
        </a-space>
      </div>
    </div>
  </a-spin>
</template>

<script setup lang="ts">
  /* eslint-disable max-lines */
  // @ts-ignore
  import BaseForm from './components/BaseForm.vue';
  // @ts-ignore
  import ConnectPRCheckLibraryCard from './components/ConnectPRCheckLibraryCard.vue';
  // @ts-ignore
  import PRExecuteCheckLibraryItemCard from './components/PRExecuteCheckLibraryItemCard.vue';
  // @ts-ignore
  import RtUploadFile from '@/views/rt/management/components/RtUploadFile.vue';
  // @ts-ignore
  import BCReviewCard from './components/BCReviewCard.vue';
  // @ts-ignore
  import PendingReviewCard from './components/PendingReviewCard.vue';
  import { computed, nextTick, onMounted, ref, watch } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { debounce } from 'lodash-es';
  import { useRoute, useRouter } from 'vue-router';
  import { message, Modal } from 'ant-design-vue';
  import { editPRPlan, getPRPlanDetail, submitPRPlan } from './api';
  import { getDictItemsFromCache } from '@/utils/dict';
  import { useOrgTreeForForm } from './composables/useOrgTreeForForm';
  import { useFormData } from './composables/useFormData';
  import { usePlanStatus } from './composables/usePlanStatus';
  import { useCardControl } from './composables/useCardControl';
  import { useValidation } from './composables/useValidation';
  import microHelper from '@/utils/microHelper';
  import { useEventBusListener } from '@/hooks/web/useEventBusListener';
  import { useUserStoreWithOut } from '@/store/modules/user';
  import dayjs from 'dayjs';

  defineOptions({
    name: 'PlanInfo',
  });

  const canSave = 'cssz:pr_plan:save';
  const canSubmit = 'cssz:pr_plan:submit';

  interface OptionItem {
    label: string;
    value: string | number;
  }

  const formKey = ref(0);
  const isPopulating = ref(false);
  const baseFormRef = ref<any>(null);
  const prExecuteCardRef = ref<any>(null);
  // 当前查看的步骤（用于点击步骤条查看前一步）
  const viewingStep = ref(0);
  const pendingReviewInitialIsCompleted = ref<number | null>(null);
  const formState = ref({
    id: '',
    coding: '',
    name: '',
    regionName: '',
    countryName: '',
    companyName: '',
    unitId: '',
    projectPm: '',
    projectPmName: '',
    planSpecifyPerson: '',
    planSpecifyPersonName: '',
    businessDomain: '',
    processId: '',
    processName: '',
    processPath: [] as string[],
    planStartTime: '',
    planAuditPeriodStart: '',
    planAuditPeriodEnd: '',
    planStatus: '', // 计划状态
    checkSubList: [] as any[],
    testExplain: '',
    executionFiles: [] as any[], // 执行附件
    reviewResult: [] as any[], // 复核结果列表
    isCompleted: 0, // 待复核完成标记：1通过 0不通过
    createBy: '', // 创建人
    createBy_dictText: '',
    rejectCount: 0, // 驳回次数
  });

  const businessDomainOptions = ref<OptionItem[]>([]);
  const saving = ref(false);
  const submitting = ref(false);
  const loading = ref(false);

  // 关联的PR检查库数据
  const selectedPRCheckLibraries = ref<any[]>([]);

  // 组织架构数据（从 BaseForm 中获取）
  const organizationData = computed(() => ({
    regionName: formState.value.regionName || '',
    countryName: formState.value.countryName || '',
    companyName: formState.value.companyName || '',
    unitId: formState.value.unitId || '',
  }));

  const checkSubListExecute = computed(() => {
    const list = formState.value.checkSubList || [];
    return list.filter((item: any) => Number((item as any).rejectHistory || 0) === 0);
  });
  const checkSubListRejected = computed(() => {
    const list = formState.value.checkSubList || [];
    return list.filter((item: any) => Number((item as any).rejectHistory || 0) === 1 && Number((item as any).isReview || 0) === 1);
  });

  // 归档附件：合并执行附件和所有检查点的附件及样本文件（仅 rejectHistory 为 0）
  const archivedFiles = computed(() => {
    const files: any[] = [];

    // 添加执行附件
    if (formState.value.executionFiles && Array.isArray(formState.value.executionFiles)) {
      files.push(...formState.value.executionFiles);
    }

    // 添加检查点（仅 rejectHistory 为 0）的附件和样本文件
    if (formState.value.checkSubList && Array.isArray(formState.value.checkSubList)) {
      const validCheckSubs = formState.value.checkSubList.filter((checkSub: any) => Number((checkSub as any).rejectHistory || 0) === 0);
      validCheckSubs.forEach((checkSub: any) => {
        // 检查点附件
        if (checkSub.checkSubFiles && Array.isArray(checkSub.checkSubFiles)) {
          files.push(...checkSub.checkSubFiles);
        }
        // 样本文件（优先显示 createBy_dictText 作为上传人名称）
        if (checkSub.sampleFiles && Array.isArray(checkSub.sampleFiles)) {
          const mappedSamples = checkSub.sampleFiles.map((f: any) => ({
            ...(f || {}),
            createBy: f?.createBy_dictText || f?.createBy,
          }));
          files.push(...mappedSamples);
        }
      });
    }

    return files;
  });

  const mergeExecuteCheckSubList = (updated: any[]) => {
    const all = [...(formState.value.checkSubList || [])];
    const indices = all.map((it: any, idx: number) => ({ it, idx })).filter(({ it }) => Number((it as any).rejectHistory || 0) === 0);
    updated.forEach((u, i) => {
      const slot = indices[i];
      if (slot) {
        all[slot.idx] = u;
      }
    });
    formState.value.checkSubList = all;
  };

  const route = useRoute();
  const router = useRouter();
  const userStore = useUserStoreWithOut();
  const { t } = useI18n();

  // 路由参数
  const type = route.params.type as string;
  const id = route.params.id as string;

  const disabled = ref(false);
  // detail 页面全局只读
  if (type === 'detail') {
    disabled.value = true;
  }

  // 使用状态管理 composable
  const { isNewMode, isDraftStatus, isInProgressStatus, isPendingReviewStatus, isReadOnlyStatus, hasBCReviewRecord, currentStep } = usePlanStatus(
    formState,
    type,
    id
  );

  // 使用卡片显示和禁用控制 composable
  // @ts-ignore - 这些变量在模板中被使用，但 TypeScript 无法识别
  const {
    showBaseForm,
    showPRCheckLibrary,
    showPRExecute,
    showExecutionFiles,
    showBCReview,
    baseFormDisabled,
    prExecuteDisabled,
    pendingReviewCardDisabled,
  } = useCardControl({
    viewingStep,
    currentStep,
    isInProgressStatus,
    isPendingReviewStatus,
    isReadOnlyStatus,
    hasBCReviewRecord,
    isNewMode,
    isDraftStatus,
    disabled,
  });

  // 基本信息卡片展开状态：
  // - 在“PR执行”（第二步）时默认收起（无论当前处于执行还是复核阶段）
  // - 其他步骤默认展开
  const baseFormExpanded = computed(() => viewingStep.value !== 1);

  const pendingReviewCardRef = ref();
  const bcReviewCardRef = ref<any>(null);

  // 步骤条配置（禁用当前状态之后的步骤，显示状态色）
  const stepItems = computed(() => {
    const curr = currentStep.value;
    const titles = [t('main.pr.PR计划发起'), t('main.pr.PR执行'), t('main.pr.复核'), t('main.pr.PR结束')];
    return titles.map((title, index) => ({
      title,
      status: index === curr ? 'process' : index < curr ? 'finish' : 'wait',
      disabled: index > curr,
    }));
  });

  const showEditActions = computed(() => {
    return !isReadOnlyStatus.value && !disabled.value && viewingStep.value === currentStep.value;
  });

  // 步骤条点击事件
  const handleStepChange = (step: number) => {
    // 只能查看当前步骤及之前的步骤
    if (step <= currentStep.value) {
      viewingStep.value = step;
    }
  };

  // 使用组织架构 composable
  const {
    regionOptions,
    countryOptions,
    companyOptions,
    unitOptions,
    fetchRegionOptions,
    filterCountriesByRegion,
    filterCompaniesByCountry,
    filterUnitsByCompany,
  } = useOrgTreeForForm(formState, isPopulating);

  // 使用表单数据 composable
  const { populateFromDetail, buildSaveParams } = useFormData({
    formState,
    isPopulating,
    formKey,
    selectedPRCheckLibraries,
    filterCountriesByRegion,
    filterCompaniesByCountry,
    filterUnitsByCompany,
  });

  // 获取业务领域选项
  const fetchBusinessDomainOptions = () => {
    const cachedDictItems = getDictItemsFromCache('business_domain') || [];
    businessDomainOptions.value = cachedDictItems.map((item: any) => ({
      label: item.text || item.label,
      value: item.value,
    }));
  };

  onMounted(async () => {
    const rawTab = route.query.tab as string | undefined;
    await nextTick();

    // 获取组织架构数据和业务领域数据
    await fetchRegionOptions();
    await fetchBusinessDomainOptions();

    // 若路由带有 id，则进入详情模式并拉取数据
    if (id) {
      formState.value.id = id;
      loading.value = true;
      try {
        await fetchDetail(id);
        // 数据加载完成后，设置查看步骤为当前步骤
        viewingStep.value = currentStep.value;
      } finally {
        loading.value = false;
      }
    } else {
      // 新建模式，查看步骤为0
      viewingStep.value = 0;
    }

    // 页签标题由微前端框架通过 query.tab 参数自动设置
  });

  // 监听页面刷新事件（当执行测试页面保存成功后刷新详情页数据）
  useEventBusListener('reloadPage', () => {
    if (id) {
      fetchDetail(id);
    }
  });

  // 监听执行数据刷新事件（只更新执行相关数据，不刷新整个页面）
  useEventBusListener('refreshExecuteData', async () => {
    if (id) {
      try {
        const detailRes = await getPRPlanDetail(id);
        const data = detailRes?.result || detailRes?.data || detailRes;
        // 只更新 checkSubList 相关的数据
        if (data?.checkSubList) {
          formState.value.checkSubList = data.checkSubList;
        }
      } catch (error) {
        //console.error('刷新执行数据失败:', error);
      }
    }
  });

  // 监听状态变化，更新查看步骤和页面标题
  watch(
    () => [formState.value.planStatus, isNewMode.value],
    () => {
      // 当状态变化时，更新查看步骤为当前步骤
      viewingStep.value = currentStep.value;
    },
    { immediate: false }
  );

  // 页签标题由微前端框架通过 query.tab 参数自动设置，无需手动监听

  /**
   * 处理PR检查库数据变化
   */
  const handlePRCheckLibraryChange = (data: any[]) => {
    selectedPRCheckLibraries.value = data;
    if (Array.isArray(data) && data.length > 0) {
      validateErrors.value.checkList = '';
    }
  };

  const handleAttachmentUpdate = (files: any[]) => {
    formState.value.executionFiles = files || [];
  };

  // 使用校验 composable
  const { validateErrors, validateBaseForm, validateExtra, validatePendingReview } = useValidation({
    formState,
    selectedPRCheckLibraries,
    baseFormRef,
    pendingReviewCardRef,
    isPendingReviewStatus,
  });

  // 清除缺陷确认组件的校验
  const clearValidate = (fields?: any[]) => {
    // 如果传入了字段，则清除指定字段的校验
    // 否则由组件内部处理
    if (fields && baseFormRef.value?.clearValidate) {
      baseFormRef.value.clearValidate(fields);
    }
    // 清除执行阶段的验证错误
    validateErrors.value.execution = '';
  };

  const fetchDetail = async (id: string) => {
    if (!id) return;
    try {
      const detailRes = await getPRPlanDetail(id);
      const data = detailRes?.result || detailRes?.data || detailRes;
      await populateFromDetail(data);
      // 设置初始的 isCompleted 值（仅在首次加载时设置，之后保持不变）
      const isCompletedValue = data?.isCompleted ?? formState.value.isCompleted;
      if (isCompletedValue !== undefined && isCompletedValue !== null && isCompletedValue !== '') {
        pendingReviewInitialIsCompleted.value = Number(isCompletedValue);
      } else {
        pendingReviewInitialIsCompleted.value = null;
      }
    } catch (error) {
      message.error(t('main.pr.获取详情失败'));
      throw error;
    }
  };

  // 滚动到第一个错误
  const scrollToFirstError = async () => {
    await nextTick();
    await new Promise((r) => setTimeout(r, 30));
    const errorElements = document.querySelectorAll('.ant-form-item-explain-error');
    if (errorElements.length > 0) {
      errorElements[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // 滚动到执行卡片（PRExecuteCheckLibraryItemCard）
  const scrollToExecutionCard = async () => {
    await nextTick();
    try {
      const comp = prExecuteCardRef.value;
      const el = comp?.$el || comp?.$el?.$el || null;
      if (el && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
    } catch {
      // ignore
    }
    // fallback selector by class used in ExecuteTests template
    const fallback = document.querySelector('.pr-execute-tests') || document.querySelector('.pr-execute');
    if (fallback && typeof fallback.scrollIntoView === 'function') {
      (fallback as HTMLElement).scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const getIsPassNumFromResult = (result: any): number | null => {
    if (!result) return null;
    const rawPass = result.isPass;
    if (rawPass === undefined || rawPass === null || rawPass === '') {
      return null;
    }
    if (typeof rawPass === 'boolean') {
      return rawPass ? 1 : 0;
    }
    const n = Number(rawPass);
    if (Number.isNaN(n)) {
      return null;
    }
    return n;
  };

  const syncPendingReviewResult = async (isSubmit: boolean) => {
    if (viewingStep.value !== 2) return;
    const collector = pendingReviewCardRef.value?.collectReviewResultForSave;
    if (!collector) return;
    try {
      const collected = await collector(isSubmit);
      if (!Array.isArray(collected)) return;
      formState.value.reviewResult = collected;
      const lastResult = collected[collected.length - 1];
      const isPassNum = getIsPassNumFromResult(lastResult);
      if (isPassNum === null) return;
      formState.value.isCompleted = isPassNum === 1 ? 1 : 0;
    } catch {}
  };

  const handleSave = async (showSuccessMessage = true, isSubmit = false) => {
    if (saving.value || submitting.value) return;

    //const skipValidationOnSave = currentStep.value === 0 && (isNewMode.value || isDraftStatus.value);

    let includeIsCompleted = isPendingReviewStatus.value;

    await syncPendingReviewResult(isSubmit);

    // 仅在提交（isSubmit=true）时，为最后一条复核结果补充 reviewTime（表示实际提交时间）
    if (
      isSubmit &&
      viewingStep.value === 2 &&
      isPendingReviewStatus.value &&
      formState.value.reviewResult &&
      formState.value.reviewResult.length > 0
    ) {
      const results = formState.value.reviewResult;
      const last = results[results.length - 1];
      if (last && !last.reviewTime) {
        last.reviewTime = dayjs().format('YYYY-MM-DD HH:mm:ss');
      }
    }

    const params = buildSaveParams({ includeIsCompleted });
    //console.log('params', params);
    saving.value = true;
    try {
      const wasNew = !formState.value.id;
      const res = await editPRPlan(params);
      if (res) {
        formState.value.id = res;

        // 新建首次保存后，先关闭当前页签，再打开新的编辑页签
        // 新页签会通过路由参数自动加载数据，避免原页面刷新
        // 如果是提交操作 (isSubmit=true)，则不进行跳转，交由 doSubmit 处理后续（通常是关闭）
        if (wasNew && !isSubmit) {
          const tabTitle = formState.value.coding ? `${formState.value.coding}-${t('main.pr.PR计划编辑')}` : t('main.pr.PR计划编辑');
          // 先关闭当前页签，再打开新的编辑页签
          await microHelper.closeCurrent();
          await microHelper.forcePush({
            name: 'PlanInfo',
            params: { type: 'edit', id: res },
            query: { tab: tabTitle },
          });
          // 显示成功提示
          if (showSuccessMessage) {
            message.success(t('main.basic.保存成功'));
          }
        } else {
          // 编辑模式：刷新当前页面的数据
          loading.value = true;
          try {
            await fetchDetail(formState.value.id);
            // 显示成功提示
            if (showSuccessMessage) {
              message.success(t('main.basic.保存成功'));
            }
          } finally {
            loading.value = false;
          }
        }
        return true;
      }
      message.error(t('main.pr.保存失败'));
      return false;
    } catch (error) {
      //message.error(t('main.pr.保存失败'));
      message.error(error instanceof Error ? error.message : t('main.pr.保存失败'));
      return false;
    } finally {
      saving.value = false;
    }
  };

  const validateStep0 = async (): Promise<boolean> => {
    const baseValid = await validateBaseForm();
    const extraValid = validateExtra(0);
    return baseValid && extraValid;
  };

  const validateStep1 = async (): Promise<boolean> => {
    let hasCheckItems = Array.isArray(formState.value.checkSubList) && formState.value.checkSubList.length > 0;
    if (!hasCheckItems) {
      const hasSelectedLibraries = Array.isArray(selectedPRCheckLibraries.value) && selectedPRCheckLibraries.value.length > 0;
      if (hasSelectedLibraries) {
        await handleSave(false);
        hasCheckItems = Array.isArray(formState.value.checkSubList) && formState.value.checkSubList.length > 0;
      }
      if (!hasCheckItems) {
        message.error(t('main.pr.请先关联并生成检查项'));
        return false;
      }
    }

    const testExplainValid = await (prExecuteCardRef.value?.validateTestExplain?.() ?? Promise.resolve(true));
    const exceptionExplainValid = await (bcReviewCardRef.value?.validateExceptionExplain?.() ?? Promise.resolve(true));
    const allItemsCompleted = prExecuteCardRef.value?.validateAllItemsCompleted?.() ?? true;
    if (!allItemsCompleted) {
      message.error(t('main.pr.请先完成所有检查项的执行'));
      try {
        await scrollToExecutionCard();
      } catch {}
      return false;
    }
    validateErrors.value.execution = '';
    return testExplainValid && exceptionExplainValid && allItemsCompleted;
  };

  const validateStep2 = async (): Promise<boolean> => {
    const pendingReviewValid = await validatePendingReview();
    if (!pendingReviewValid) {
      return false;
    }
    const reviewResult = formState.value.reviewResult || [];
    const lastResult = reviewResult.length > 0 ? reviewResult[reviewResult.length - 1] : null;
    if (!lastResult || lastResult.isPass === undefined || lastResult.isPass === null || lastResult.isPass === '') {
      return true;
    }
    let isPassNum = 1;
    const rawPass = lastResult.isPass;
    if (typeof rawPass === 'boolean') {
      isPassNum = rawPass ? 1 : 0;
    } else {
      const n = Number(rawPass);
      isPassNum = Number.isNaN(n) ? 1 : n;
    }
    formState.value.isCompleted = isPassNum === 1 ? 1 : 0;
    return true;
  };

  const validateBeforeSubmit = async (): Promise<boolean> => {
    if (saving.value || submitting.value) return false;

    const step = currentStep.value;
    let isValid = false;

    if (step === 0) {
      isValid = await validateStep0();
    } else if (step === 1) {
      isValid = await validateStep1();
    } else if (step === 2) {
      isValid = await validateStep2();
    }

    if (!isValid) {
      await scrollToFirstError();
      return false;
    }

    return true;
  };

  /**
   * 真正提交 PR 计划（不再做表单校验，假定已通过 validateBeforeSubmit）
   */
  const doSubmit = async () => {
    if (saving.value || submitting.value) return;
    try {
      // 提交时先保存，但不显示保存成功的提示
      // 传入 isSubmit=true，防止新建保存时触发页面跳转，导致后续提交逻辑中断
      const saveSuccess = await handleSave(false, true);
      if (!saveSuccess) {
        return;
      }
      const id = formState.value.id;
      if (!id) {
        message.error(t('main.pr.无效的ID'));
        return;
      }

      submitting.value = true;
      try {
        const res = await submitPRPlan(id);
        if (res) {
          message.success(t('main.pr.提交成功'));
          // 提交成功后，无论是新建还是编辑，都关闭当前页面
          await handleClose();
          return;
        }
        message.error(t('main.pr.提交失败'));
      } catch (error) {
        //message.error(t('main.pr.提交失败'));
        message.error(error instanceof Error ? error.message : t('main.pr.提交失败'));
      }
    } catch (error) {
      message.error(error instanceof Error ? error.message : t('main.pr.提交失败'));
    } finally {
      submitting.value = false;
    }
  };

  // 确定关闭时应该跳转回的页面
  const lastRouteName = computed(() => {
    const from = route.query.from;
    // 处理query参数可能是数组的情况
    const fromValue = Array.isArray(from) ? from[0] : from;

    // 根据来源页面确定跳转目标
    switch (fromValue) {
      case 'plan':
        return 'Plan'; // 从PR计划列表跳转过来，回到计划列表
      case 'task':
        return 'Task'; // 从PR任务列表跳转过来，回到任务列表
      case 'rectification':
        return 'PRRectificationList'; // 从PR整改台账跳转过来，回到整改台账
      case 'report':
        return 'Report'; // 从PR报告列表跳转过来，回到报告列表
      default:
        return null; // 默认直接关闭，不跳转
    }
  });

  const handleClose = async () => {
    try {
      const targetRoute = lastRouteName.value;
      if (targetRoute) {
        // 有明确的跳转目标，关闭并跳转
        await microHelper.closeAndPush({ name: targetRoute });
      } else {
        // 没有明确的来源页面，直接关闭当前页签
        await microHelper.closeCurrent();
      }
    } catch (error) {
      // 如果 microHelper 失败，尝试使用 window.history
      window.history.back();
    }
  };

  // ===== 带确认弹框的按钮事件（仅用于页面按钮） =====
  const handleClickSave = debounce(() => {
    if (saving.value || submitting.value) return;
    Modal.confirm({
      title: t('main.basic.提示'),
      content: t('main.pr.确认保存当前PR计划吗？'),
      okText: t('sys.btn.确定'),
      cancelText: t('sys.btn.取消'),
      onOk: () => handleSave(true),
    });
  }, 30);

  const handleClickSubmit = debounce(async () => {
    if (saving.value || submitting.value) return;

    // 先做一次完整校验（包括异常解释必填等），未通过则不弹确认框
    const passed = await validateBeforeSubmit();
    if (!passed) return;

    Modal.confirm({
      title: t('main.basic.提示'),
      content: t('main.pr.确认提交当前PR计划吗？'),
      okText: t('sys.btn.确定'),
      cancelText: t('sys.btn.取消'),
      onOk: () => doSubmit(),
    });
  }, 30);

  const handleClickClose = () => {
    if (saving.value || submitting.value) return;
    Modal.confirm({
      title: t('main.basic.提示'),
      content: t('main.pr.确认关闭当前页面吗？如有未保存的数据将会丢失。'),
      okText: t('sys.btn.确定'),
      cancelText: t('sys.btn.取消'),
      onOk: () => handleClose(),
    });
  };
</script>

<style scoped lang="less">
  @import './info.less';

  .pr-plan-info {
    position: relative;
    //padding-bottom: 64px;
  }

  .page-actions {
    position: sticky;
    bottom: 0;
    //background: #fff;
    padding: 12px 16px;
    //border-top: 1px solid #f0f0f0;
    //box-shadow: 0 -6px 12px rgba(0, 0, 0, 0.04);
    z-index: 50;
    text-align: left;
  }
</style>
