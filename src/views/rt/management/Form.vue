<!-- RT管理表单 -->
<template>
  <a-layout class="rt-management-form p-[16px]" :key="id">
    <a-spin tip="Loading..." :spinning="loading">
      <div class="rt-step-card">
        <div class="rt-step-header cs-steps">
          <div class="rt-step-meta-block">
            <div class="rt-step-meta">
              <div class="rt-step-meta-row">
                <span class="rt-step-meta-label">{{ t('main.rt.承诺关闭时间') }}：</span>
                <span class="rt-step-meta-value">{{ promiseCloseTime }}</span>
              </div>
              <div class="rt-step-meta-row">
                <span class="rt-step-meta-label">{{ t('main.rt.发起人') }}：</span>
                <span class="rt-step-meta-value">{{ initiator }}</span>
              </div>
            </div>
          </div>
          <div class="rt-step-nav-block">
            <a-steps :current="currentStepIndex" type="navigation" size="small" class="rt-step-nav" :style="stepStyle">
              <a-step
                v-for="(item, index) in stepConfigs"
                :key="item.key"
                :status="getStepStatus(index)"
                :disabled="!isStepClickable(index)"
                @click="handleStepClick(index)"
                :class="isStepClickable(index) ? 'cursor-pointer' : 'cursor-not-allowed'"
              >
                <template #title>
                  <span :title="item.title">
                    <a-tooltip>
                      <template #title>{{ item.title }}</template>
                      {{ item.title }}
                    </a-tooltip>
                  </span>
                </template>
              </a-step>
            </a-steps>
          </div>
        </div>

        <div>
          <component :is="currentStepComponent" />
        </div>
      </div>

      <div class="form-footer">
        <a-space>
          <!-- <a-button v-if="!disabled && !hideInClosureStep" type="primary" @click="handleOaCallbackClick(1)"> OA审批中 </a-button>
          <a-button v-if="!disabled && !hideInClosureStep" type="primary" @click="handleOaCallbackClick(2)"> OA审批通过 </a-button>
          <a-button v-if="!disabled && !hideInClosureStep" type="primary" @click="handleOaCallbackClick(3)"> OA审批拒绝 </a-button> -->
          <a-button v-if="!disabled && !hideInClosureStep" type="primary" @click="handleSave"> {{ t('sys.btn.保存') }} </a-button>
          <a-button v-if="!disabled && !hideInClosureStep" type="primary" @click="handleSubmit"> {{ t('sys.btn.提交') }} </a-button>
          <a-button @click="handleCancel">{{ t('sys.btn.关闭') }}</a-button>
        </a-space>
      </div>
    </a-spin>
  </a-layout>
</template>

<script lang="ts" name="RTForm" setup>
  /* eslint-disable max-lines */
  import { computed, nextTick, onMounted, provide, reactive, ref, watch } from 'vue';
  import { useRoute } from 'vue-router';
  import { useI18n } from '@/hooks/web/useI18n';
  import { rtStepConfigs } from './steps';
  import { rtStepInjectionKey } from './steps/context';
  import type { RTRectifyContext } from './steps/context';
  import type { RTFormData, RTStepKey } from './type';
  import { useMessage } from '@/hooks/web/useMessage';
  import {
    rectifyInitiate,
    getAnalysisDetail,
    getAssignDetail,
    getClosureDetail,
    getExecuteDetailById,
    getInitiateDetail,
    getMeasureDetail,
    rectifyMeasure,
    rectifyRootCause,
    getProcessMatrixList,
    rectifyAssign,
    rectifyExecution,
    rectifyAcceptance,
    rectifyInitiateSubmit,
    rectifyAssignSubmit,
    rectifyRootCauseSubmit,
    rectifyMeasureSubmit,
    rectifyExecutionSubmit,
    rectifyAcceptanceSubmit,
    handleOaCallback,
    getCheckDetail,
    getPostponeDetail,
    getTopTimeAndInitiator,
    getOperationLog,
    getRegOrgTree,
  } from './api';
  import microHelper from '/@/utils/microHelper';
  import microConfirm from '@/utils/microConfirm';
  import { useEventBusListener } from '@/hooks/web/useEventBusListener';

  const { t } = useI18n();
  const route = useRoute();
  const id = route.params.id;
  const pageType = route.params.type;
  const loading = ref(false);

  const topTimeAndInitiator = ref<any>({});

  const formState = reactive<RTFormData>({
    id: id,
    steps: {
      initiate: {},
      assign: {},
      analysis: {},
      measure: {},
      execution: {},
      acceptance: {},
      closure: {},
    },
  } as RTFormData);

  const disabled = computed(() => {
    return pageType === 'detail' ? true : false;
  });

  const hideInClosureStep = computed(() => {
    return currentStepIndex.value + 1 === 7 || currentStepIndex.value + 1 < stageSize.value;
  });

  const currentStepIndex = ref(0);
  // 当前阶段（1-7），从接口返回的 stage 字段获取，如果没有则在第一步（默认为1）
  const currentStage = ref<number | null>(null);
  const stepStyle = {
    marginBottom: '0px',
  };
  const stepConfigs = rtStepConfigs;
  const validators = new Map<RTStepKey, () => Promise<boolean | void>>();
  const { createMessage } = useMessage();

  // 记录已加载数据的步骤，避免重复请求（可选，如果需要每次都获取最新数据可以移除）
  const loadedSteps = ref<Set<RTStepKey>>(new Set());

  // 记录操作记录是否已加载
  const operationLogLoaded = ref(false);

  const currentStepConfig = computed(() => stepConfigs[currentStepIndex.value]);
  const currentStepComponent = computed(() => currentStepConfig.value.component);
  const isLastStep = computed(() => currentStepIndex.value >= stepConfigs.length - 1);
  const promiseCloseTime = computed(() => topTimeAndInitiator.value.promiseCloseTime || '--');
  const initiator = computed(() => topTimeAndInitiator.value.createBy_dictText || '--');

  // 步骤限制开关：从路由查询参数读取，默认为 true（启用限制）
  // 使用方法：在URL中添加 ?enableStepLimit=false 来临时关闭步骤限制
  // 例如：/rt/management/add?enableStepLimit=false
  const enableStepLimit = computed(() => {
    const limitParam = route.query.enableStepLimit;
    // 如果参数是 'false' 或 '0'，则关闭限制
    if (limitParam === 'false' || limitParam === '0') {
      return false;
    }
    // ------------------------步骤条限制开关-------------------------------------true启用限制-----------------------------------------------------------
    return true;
  });

  // 根据 stage 计算最大可访问的步骤索引（stage 1-7 对应索引 0-6）
  const maxAccessibleStepIndex = computed(() => {
    if (currentStage.value === null) {
      // 如果没有 stage，默认允许访问第一步
      return 0;
    }
    // stage 值减1得到索引（stage 1 -> index 0, stage 7 -> index 6）
    return Math.max(0, Math.min(currentStage.value - 1, stepConfigs.length - 1));
  });

  // 判断步骤是否可点击（只能点击到当前 stage 对应的步骤及之前的步骤）
  const isStepClickable = (index: number) => {
    // 查看页面：允许点击已完成的步骤
    if (disabled.value) {
      return index <= maxAccessibleStepIndex.value;
    }
    // 如果关闭了步骤限制，允许访问所有步骤
    if (!enableStepLimit.value) return true;
    // 新增页面只能访问第一步
    if (pageType === 'add') return index === 0;
    // 编辑页面根据 stage 限制
    return index <= maxAccessibleStepIndex.value;
  };

  // 获取步骤的状态
  // 如果已经到达过某个步骤（基于 currentStage），即使回退到前面的步骤，已到达的步骤也应该显示为已完成
  const getStepStatus = (index: number): 'wait' | 'process' | 'finish' | 'error' => {
    // 当前步骤显示为进行中
    if (index === currentStepIndex.value) {
      return 'process';
    }

    // 如果关闭了步骤限制或者是新增页面，只根据当前步骤索引判断
    if (!enableStepLimit.value || pageType === 'add') {
      return index < currentStepIndex.value ? 'finish' : 'wait';
    }

    // 如果该步骤索引 <= maxAccessibleStepIndex（已经到达过），显示为已完成
    if (index <= maxAccessibleStepIndex.value) {
      return 'finish';
    }

    // 未到达的步骤显示为等待状态
    return 'wait';
  };

  function updateStepData(key: RTStepKey, value: Record<string, any>) {
    formState.steps[key] = value;
  }

  const registerValidator = (key: RTStepKey, validator: () => Promise<boolean | void>) => {
    validators.set(key, validator);
  };

  const unregisterValidator = (key: RTStepKey) => {
    validators.delete(key);
  };

  // 内控矩阵分类列表数据
  const processMatrixList = ref<any[]>([]);

  // 初始数据是否已加载完成（用于子组件判断是否可以注册 watch）
  const initDataReady = ref(false);

  // 组织树数据
  interface RegOrgNode {
    key: string;
    title: string;
    code: string;
    unitCode: string;
    depth: number;
    parentId?: string | null;
    type: number;
    children?: RegOrgNode[];
  }

  const orgTree = ref<RegOrgNode[]>([]);
  const orgNodeMap = ref<Map<string, RegOrgNode>>(new Map());

  // 根据步骤 key 获取步骤索引
  const getStepIndexByKey = (stepKey: RTStepKey): number => {
    const index = stepConfigs.findIndex((config) => config.key === stepKey);
    return index >= 0 ? index : -1;
  };

  // 判断指定步骤是否应该被禁用
  // 规则：如果接口返回的 stage 值大于某个步骤的索引+1，则该步骤应该被禁用
  // 注意：这里使用函数形式，直接访问响应式的 currentStage.value
  // stage 值范围是 1-7，对应步骤索引 0-6
  // 例如：stage = 5 时，步骤索引 0,1,2,3（步骤1,2,3,4）应该被禁用
  const isStepDisabled = (stepKey: RTStepKey): boolean => {
    const stepIndex = getStepIndexByKey(stepKey);
    // 如果找不到步骤索引，不禁用
    if (stepIndex < 0) {
      return false;
    }
    // 如果没有 stage 值（新增页面），不禁用
    if (currentStage.value === null) {
      return false;
    }
    // stage 值减1得到对应的步骤索引（stage 1 -> index 0, stage 5 -> index 4）
    // 如果 stage 对应的索引大于该步骤索引，则禁用该步骤
    // 例如：stage = 5（索引4）时，步骤索引 0,1,2,3 应该被禁用
    return currentStage.value - 1 > stepIndex;
  };

  const stepContext: RTRectifyContext = {
    formState: formState.steps,
    updateStepData,
    disabled: disabled.value,
    currentStepIndexRef: currentStepIndex, // 传递响应式 ref
    currentStepIndex: 0, // 初始值，会在切换步骤时更新（用于显示）
    currentStageRef: currentStage, // 传递响应式的 stage ref
    isStepDisabled,
    registerValidator,
    unregisterValidator,
    processMatrixListRef: processMatrixList, // 传递响应式 ref，而不是值
    initDataReadyRef: initDataReady, // 传递初始数据加载完成状态
    orgTreeRef: orgTree, // 传递组织树数据
    orgNodeMapRef: orgNodeMap, // 传递组织节点映射表
  };

  // 监听 currentStepIndex 变化，同步更新到 context（用于调试和显示）
  watch(
    () => currentStepIndex.value,
    (newIndex) => {
      stepContext.currentStepIndex = newIndex;
    },
    { immediate: true }
  );

  provide(rtStepInjectionKey, stepContext);

  const handleSave = async () => {
    if (currentStepIndex.value === 4) {
      const confirm = await microConfirm.confirmSubmission();
      if (!confirm) {
        return;
      }
    }
    if (disabled.value) return;
    const currentStep = currentStepConfig.value;
    const stepKey = currentStep.key;
    const stepIndex = currentStepIndex.value + 1;

    // 获取当前步骤的数据（保存不需要校验）
    const currentStepData = formState.steps[stepKey] || {};

    // 准备保存数据
    const saveData = {
      id: formState.id,
      stepKey: stepKey,
      stepTitle: currentStep.title,
      stepIndex: stepIndex,
      stepData: currentStepData,
    };

    // eslint-disable-next-line no-console
    // console.log('【保存】准备保存的数据：', saveData);

    try {
      // 根据 stepKey 调用不同的保存接口（和提交使用相同的接口）
      switch (stepKey) {
        case 'initiate': // 整改发起 --- 保存（新增）
          await rectifyInitiate({
            id: saveData.id,
            ...saveData.stepData,
            controlPointsList:
              saveData.stepData.controlPointsList.map((item) => {
                // 打印每一项
                return {
                  ...item,
                  docIdList: Array.isArray(item.docIdList)
                    ? item.docIdList
                    : typeof item.docIdList === 'string' && item.docIdList
                      ? item.docIdList.split(',')
                      : [],
                };
              }) || [],
          });
          break;
        case 'assign': // 整改分配 --- 保存（新增）
          await rectifyAssign({
            id: saveData.id,
            ...saveData.stepData,
            promiseCloseTime: saveData.stepData.promiseCloseTime || null,
            currency: saveData.stepData.currency || '',
            flawMoneyInvolved: saveData.stepData.currency ? saveData.stepData.flawMoneyInvolved : '',
          });
          break;
        case 'analysis': // 根因分析 --- 保存（新增）
          await rectifyRootCause({
            id: saveData.id,
            rootCauseAnalysis: saveData.stepData.rootCauseAnalysis,
            baseFiles: saveData.stepData.baseFiles,
          });
          break;
        case 'measure': // 整改措施 --- 保存（新增）
          await rectifyMeasure({
            id: saveData.id,
            ...saveData.stepData,
          });
          break;
        case 'execution': // 整改执行 --- 保存（新增）
          await rectifyExecution({
            rtMasterId: saveData.id,
            evolveExplain: saveData.stepData.evolveExplain,
            baseFiles: saveData.stepData.baseFiles,
          });
          break;
        case 'acceptance': // 整改验收 --- 保存（新增）
          await rectifyAcceptance({
            id: saveData.id,
            ...saveData.stepData,
            rtMasterId: saveData.id,
            rtCheckEditKcpGradeParams: saveData.stepData.checkGetKcpInfoResults,
            rtCheckEditSampleParams: saveData.stepData.rtSamples,
            currency: saveData.stepData.currency || '',
            reduceLossesMoney: saveData.stepData.reduceLossesMoney || '',
            flawPracticalCloseTime: saveData.stepData.flawPracticalCloseTime || null,
          });
          break;
        default:
          createMessage.warning(`${currentStep.title} ${t('main.ct.暂不支持保存操作')}`);
          return;
      }
      createMessage.success(t('main.index.保存成功'));
      if (pageType === 'add') {
        await microHelper.closeCurrent({ name: 'RTManagement' });
        await microHelper.reloadPage('RTManagement');
      } else {
        await microHelper.refreshCurrent();
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      // createMessage.error('保存失败，请重试');
      // console.error(error);
    }
  };

  const handleSubmit = async () => {
    if (disabled.value) return;
    const currentStep = currentStepConfig.value;
    const stepKey = currentStep.key;
    const stepIndex = currentStepIndex.value + 1;

    // 只校验当前步骤
    const validator = validators.get(stepKey);
    if (validator) {
      try {
        const result = await validator();
        if (result === false) {
          throw new Error('validate-failed');
        }
      } catch (error) {
        // eslint-disable-next-line no-console
        // console.log('【提交】当前步骤校验失败：', {
        //   步骤索引: stepIndex,
        //   步骤Key: stepKey,
        //   步骤标题: currentStep.title,
        // });
        scrollToFirstError();
        createMessage.error(t('main.ct.请检查必填项'));
        return;
      }
    }

    const confirm = await microConfirm.confirmSubmission();
    if (!confirm) {
      return;
    }

    // 获取当前步骤的数据
    const currentStepData = formState.steps[stepKey] || {};

    // 准备提交数据（方便后续调用接口）
    const submitData = {
      id: formState.id,
      stepKey: stepKey,
      stepTitle: currentStep.title,
      stepIndex: stepIndex,
      stepData: currentStepData,
    };

    // TODO: 根据 stepKey 调用不同的接口
    // 例如：
    // switch (stepKey) {
    //   case 'initiate':
    //     await submitInitiateStep(submitData);
    //     break;
    //   case 'assign':
    //     await submitAssignStep(submitData);
    //     break;
    //   // ... 其他步骤
    // }
    switch (stepKey) {
      case 'initiate':
        await rectifyInitiateSubmit({
          id: submitData.id,
          ...submitData.stepData,
        });
        break;
      case 'assign':
        await rectifyAssignSubmit({
          id: submitData.id,
          ...submitData.stepData,
          promiseCloseTime: submitData.stepData.promiseCloseTime || null,
          currency: submitData.stepData.currency || '',
          flawMoneyInvolved: submitData.stepData.currency ? submitData.stepData.flawMoneyInvolved : '',
        });
        break;
      case 'analysis':
        await rectifyRootCauseSubmit({
          id: submitData.id,
          rootCauseAnalysis: submitData.stepData.rootCauseAnalysis,
          baseFiles: submitData.stepData.baseFiles,
        });
        break;
      case 'measure':
        await rectifyMeasureSubmit({
          id: submitData.id,
          rectificationMeasures: submitData.stepData.rectificationMeasures,
          subsequentMeasures: submitData.stepData.subsequentMeasures,
          baseFiles: submitData.stepData.baseFiles,
        });
        break;
      case 'execution':
        await rectifyExecutionSubmit({
          rtMasterId: submitData.id,
          evolveExplain: submitData.stepData.evolveExplain,
          baseFiles: submitData.stepData.baseFiles,
        });
        break;
      case 'acceptance':
        await rectifyAcceptanceSubmit({
          id: submitData.id,
          ...submitData.stepData,
          rtMasterId: submitData.id,
          rtCheckEditKcpGradeParams: submitData.stepData.checkGetKcpInfoResults,
          rtCheckEditSampleParams: submitData.stepData.rtSamples,
          currency: submitData.stepData.currency || '',
          reduceLossesMoney: submitData.stepData.reduceLossesMoney || '',
          flawPracticalCloseTime: submitData.stepData.flawPracticalCloseTime || null,
        });
        break;
      default:
        break;
    }

    // eslint-disable-next-line no-console
    // console.log('【提交】准备提交的数据：', submitData);

    createMessage.success(t('main.index.提交成功'));
    await microHelper.reloadPage('RTManagement');
    if (pageType === 'add') {
      await microHelper.closeCurrent({ name: 'RTManagement' });
    } else {
      if (stepKey === 'initiate' || stepKey === 'measure' || stepKey === 'execution' || stepKey === 'acceptance') {
        await microHelper.closeCurrent({ name: 'RTManagement' });
      } else {
        await microHelper.refreshCurrent();
      }
    }
  };

  /**
   * 根据步骤key获取对应的接口函数
   * @param stepKey 步骤key
   */
  const getStepDetailApi = (stepKey: RTStepKey) => {
    switch (stepKey) {
      case 'initiate':
        return getInitiateDetail;
      case 'assign':
        return getAssignDetail;
      case 'analysis':
        return getAnalysisDetail;
      case 'measure':
        return getMeasureDetail;
      case 'execution':
        return getExecuteDetailById;
      case 'acceptance':
        return getCheckDetail;
      case 'closure':
        return getClosureDetail;
      default:
        return null;
    }
  };

  const stageSize = ref(1);

  /**
   * 获取步骤数据
   * @description 操作记录统一由后端 /internal/OperationLog/get 接口返回并落在各步骤的 stepData.operationRecords 中
   * @param stepKey 步骤key
   */
  const fetchStepData = async (stepKey: RTStepKey) => {
    // 如果是新增页面，不需要获取数据
    if (pageType === 'add' || !formState.id) {
      return;
    }

    // 如果已经加载过该步骤的数据，直接返回（如果需要每次都获取最新数据，可以注释掉这段）
    if (loadedSteps.value.has(stepKey)) {
      return;
    }

    try {
      loading.value = true;

      const targetId = formState.id;

      if (!targetId) {
        return;
      }

      // 根据 stepKey 获取对应的接口函数
      const apiFunction = getStepDetailApi(stepKey);
      if (!apiFunction) {
        createMessage.error(t('main.rt.未找到步骤数据接口', { stepTitle: currentStepConfig.value.title }));
        return;
      }

      // 调用对应步骤的接口获取数据
      const stepDataRes = await apiFunction({ id: targetId });

      if (stageSize.value === 1) {
        stageSize.value = stepDataRes.stage;
      }

      // 如果返回的数据存在，赋值给对应的步骤
      if (stepDataRes) {
        // 更新 stage（如果接口返回了 stage 字段）
        if (stepDataRes.stage !== undefined && stepDataRes.stage !== null) {
          const stageValue = Number(stepDataRes.stage);
          if (!Number.isNaN(stageValue) && stageValue >= 1 && stageValue <= 7) {
            currentStage.value = stageValue;
          }
        }

        // 对于 execution 步骤，需要特殊处理：将接口返回的数组转换为 rtAbarbeitungInfoParamVOList 格式
        if (stepKey === 'execution' && Array.isArray(stepDataRes)) {
          formState.steps[stepKey] = {
            ...formState.steps[stepKey],
            rtAbarbeitungInfoParamVOList: stepDataRes.map((item: any) => ({
              id: item.id || '',
              updateTime: item.updateTime || '-',
              evolveExplain: item.evolveExplain || '',
            })),
          };
        } else {
          // 将步骤数据赋值给 formState.steps[stepKey]
          formState.steps[stepKey] = {
            ...formState.steps[stepKey],
            ...stepDataRes,
          };
        }
      }

      // 获取操作记录并填充到所有步骤（只在第一次加载时获取）
      if (!operationLogLoaded.value) {
        try {
          const operationLogRes = await getOperationLog({ businessId: targetId });
          if (operationLogRes) {
            // 将操作记录数据映射为统一的格式
            const operationRecords = operationLogRes;
            // 填充到所有步骤的 operationRecords 字段
            const allStepKeys: RTStepKey[] = ['initiate', 'assign', 'analysis', 'measure', 'execution', 'acceptance', 'closure'];
            allStepKeys.forEach((key) => {
              formState.steps[key] = {
                ...formState.steps[key],
                operationRecords: operationRecords,
              };
            });
            operationLogLoaded.value = true;
          }
        } catch (error) {
          // 操作记录获取失败不影响主流程，只记录错误
          // eslint-disable-next-line no-console
          // console.error('获取操作记录失败：', error);
        }
      }

      // 标记该步骤已加载
      loadedSteps.value.add(stepKey);
    } catch (error) {
      createMessage.error(t('main.rt.获取数据失败'));
    } finally {
      loading.value = false;
    }
  };

  /**
   * 切换步骤并加载数据
   * @param index 步骤索引
   */
  const switchStep = async (index: number) => {
    const targetStep = stepConfigs[index];
    if (!targetStep) return;

    // 查看页面：只允许切换到已完成的步骤
    if (disabled.value) {
      if (index > maxAccessibleStepIndex.value) {
        createMessage.warning(t('main.rt.当前只能访问到第N步', { stepNumber: maxAccessibleStepIndex.value + 1 }));
        return;
      }
      // 允许切换，继续执行
    } else {
      // 编辑页面的限制检查
      // 如果启用了步骤限制，才进行限制检查
      if (enableStepLimit.value) {
        // 检查是否允许切换到该步骤
        if (pageType === 'add') {
          // 新增页面只能访问第一步
          if (index !== 0) {
            createMessage.warning(t('main.rt.新增页面只能访问第一步'));
            return;
          }
        } else if (index > maxAccessibleStepIndex.value) {
          // 详情页面根据 stage 限制
          createMessage.warning(t('main.rt.当前只能访问到第N步', { stepNumber: maxAccessibleStepIndex.value + 1 }));
          return;
        }
      }
    }

    currentStepIndex.value = index;
    // watch 会自动更新 stepContext.currentStepIndex

    // // 切换步骤后加载该步骤的数据（每次切换都重新获取，以更新 stage）
    // // 清除该步骤的加载标记，强制重新加载
    // loadedSteps.value.delete(targetStep.key);
    await fetchStepData(targetStep.key);
  };

  /**
   * 处理OA审批回调
   * @param oaState OA状态：1-审批中，2-审批通过，3-审批拒绝
   */
  const handleOaCallbackClick = async (oaState: number) => {
    if (disabled.value || !formState.id) return;

    try {
      await handleOaCallback({ id: formState.id, oaState });
      createMessage.success(t('main.rt.操作成功'));
      await microHelper.closeCurrent({ name: 'RTManagement' });
    } catch (error) {
      // eslint-disable-next-line no-console
      createMessage.error(t('main.rt.操作失败请重试'));
    }
  };

  const handleCancel = async () => {
    if (pageType === 'detail') {
      await microHelper.closeAndPush({ name: 'RTManagement' });
    } else {
      await microConfirm.confirmClose(true, { name: 'RTManagement' });
    }
    // TODO: 实现取消逻辑
  };

  const handleStepClick = async (index: number) => {
    // 检查是否允许点击该步骤
    if (!isStepClickable(index)) {
      if (disabled.value) {
        createMessage.warning(t('main.rt.只能查看已完成的步骤当前最多可查看第N步', { stepNumber: maxAccessibleStepIndex.value + 1 }));
      } else {
        createMessage.warning(t('main.rt.当前只能访问到第N步', { stepNumber: maxAccessibleStepIndex.value + 1 }));
      }
      return;
    }
    await switchStep(index);
  };

  const handlePrev = async () => {
    if (currentStepIndex.value > 0) {
      await switchStep(currentStepIndex.value - 1);
    }
  };

  const handleNext = async () => {
    if (!isLastStep.value) {
      const nextIndex = currentStepIndex.value + 1;
      // 如果启用了步骤限制，才进行限制检查
      if (enableStepLimit.value) {
        // 新增页面不能进入下一步
        if (pageType === 'add') {
          createMessage.warning(t('main.rt.新增页面只能访问第一步'));
          return;
        }
        // 检查下一步是否超过当前 stage 限制
        if (nextIndex > maxAccessibleStepIndex.value) {
          createMessage.warning(t('main.rt.当前只能访问到第N步', { stepNumber: maxAccessibleStepIndex.value + 1 }));

          return;
        }
      }
      await switchStep(nextIndex);
    }
  };

  /**
   * 获取内控矩阵分类数据
   */
  const fetchProcessMatrixList = async () => {
    try {
      const res = await getProcessMatrixList({ pageNo: 1, pageSize: 999999 });
      if (res && Array.isArray(res.records)) {
        processMatrixList.value = res.records;
      } else if (Array.isArray(res)) {
        processMatrixList.value = res;
      }
      // processMatrixListRef 是响应式的，会自动更新，不需要手动赋值
    } catch (error) {
      // eslint-disable-next-line no-console
      // console.error('获取内控矩阵分类数据失败：', error);
    }
  };

  /**
   * 获取组织树数据
   */
  const fetchOrgTree = async () => {
    try {
      const res = await getRegOrgTree();
      const treeData = Array.isArray(res?.result) ? (res.result as RegOrgNode[]) : Array.isArray(res) ? (res as RegOrgNode[]) : [];
      orgTree.value = treeData;

      // 构建节点映射表
      orgNodeMap.value.clear();
      const walk = (items: RegOrgNode[]) => {
        items.forEach((item) => {
          orgNodeMap.value.set(item.unitCode, item);
          if (Array.isArray(item.children) && item.children.length > 0) {
            walk(item.children);
          }
        });
      };
      walk(treeData);
    } catch (error) {
      // eslint-disable-next-line no-console
      // console.error('获取区域/组织树失败：', error);
      // createMessage.error('获取区域/组织树失败');
      createMessage.error(t('main.rt.获取数据失败'));
    }
  };

  const scrollToFirstError = async () => {
    await nextTick();
    await new Promise((r) => setTimeout(r, 30));
    const errorElements = document.querySelectorAll('.ant-form-item-explain-error');
    if (errorElements.length > 0) {
      errorElements[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // 页面初始化时加载第一个步骤的数据
  onMounted(async () => {
    // 获取组织树数据（优先加载，因为子组件需要使用）
    await fetchOrgTree();
    // 获取内控矩阵分类数据
    await fetchProcessMatrixList();

    // 如果是新增页面，不需要加载数据，立即标记数据加载完成
    if (pageType === 'add') {
      initDataReady.value = true;
      return;
    }
    const res = await getTopTimeAndInitiator({ id: id });
    if (res) {
      topTimeAndInitiator.value = res;
    }

    if (formState.id) {
      const firstStep = stepConfigs[0];
      if (!firstStep) {
        // 即使没有第一步，fetchOrgTree 已完成，标记数据加载完成
        setTimeout(() => {
          initDataReady.value = true;
        }, 1000);
        return;
      }

      // 初始化时如果没有 stage，默认在第一步
      currentStage.value = null;
      currentStepIndex.value = 0;
      await fetchStepData(firstStep.key);

      // 如果接口返回了 stage，根据 stage 调整当前步骤索引
      if (currentStage.value !== null) {
        const stageIndex = currentStage.value - 1; // stage 1-7 对应索引 0-6
        if (stageIndex >= 0 && stageIndex < stepConfigs.length) {
          currentStepIndex.value = stageIndex;
          // 如果 stage 对应的步骤不是第一步，需要加载该步骤的数据
          if (stageIndex > 0) {
            const targetStep = stepConfigs[stageIndex];
            if (targetStep) {
              loadedSteps.value.delete(targetStep.key);
              await fetchStepData(targetStep.key);
            }
          }
        }
      }
      // fetchOrgTree 和 fetchStepData 都已完成，延迟 1 秒后标记数据加载完成
      // 让子组件知道数据已经加载完成，可以注册 watch 了
      setTimeout(() => {
        initDataReady.value = true;
      }, 1000);
    } else {
      // 如果没有 formState.id，但 fetchOrgTree 已完成，也标记数据加载完成
      setTimeout(() => {
        initDataReady.value = true;
      }, 1000);
    }
    if (pageType === 'get' && formState.id) {
      // 加载延期数据
      await fetchPostponeData();
      return;
    }
  });

  const fetchPostponeData = async () => {
    if (!formState.id) return;

    try {
      loading.value = true;
      const res = await getPostponeDetail({ id: formState.id });

      if (res.success && res.result) {
        // 处理延期数据
        // 根据实际需要填充表单数据
      }
    } catch (error) {
      createMessage.error(t('main.rt.获取数据失败'));
    } finally {
      loading.value = false;
    }
  };

  const updateEntity = async () => {
    if (!id) return;
    loading.value = true;
    const res = await getCheckDetail({ id: id });
    formState.steps['acceptance'].checkGetKcpInfoResults = res.checkGetKcpInfoResults;
    loading.value = false;
  };

  useEventBusListener('reloadPage', updateEntity);
</script>

<style scoped lang="less">
  @import '@/design/var/breakpoint.less';

  .rt-management-form {
    width: 100%;

    .rt-step-card {
      background-color: var(--ant-color-bg-container);
      border: 1px solid var(--ant-color-border);
      border-radius: 8px;
      box-shadow: 0 -1px 0 0 var(--ant-color-border) inset;
    }

    .rt-step-header {
      display: flex;
      align-items: stretch;
      border: 1px solid var(--ant-color-border);
      border-radius: 4px;
      overflow: hidden;
      background-color: @component-background;
      margin-bottom: 18px;

      // 响应式头部样式
      @media (max-width: @screen-xs-max) {
        flex-direction: column;
        margin-bottom: 12px;
      }

      @media (min-width: @screen-sm-min) and (max-width: @screen-sm-max) {
        flex-direction: column;
        margin-bottom: 14px;
      }
    }

    .rt-step-meta-block {
      min-width: 220px;
      padding: 16px 20px;
      display: flex;
      align-items: center;
      background-color: var(--ant-color-bg-elevated);

      // 响应式元信息块样式
      @media (max-width: @screen-xs-max) {
        min-width: auto;
        width: 100%;
        padding: 12px 16px;
        justify-content: center;
      }

      @media (min-width: @screen-sm-min) and (max-width: @screen-sm-max) {
        min-width: auto;
        width: 100%;
        padding: 14px 18px;
        justify-content: center;
      }

      @media (min-width: @screen-md-min) and (max-width: @screen-md-max) {
        min-width: 180px;
        padding: 14px 16px;
      }
    }

    .rt-step-meta {
      display: flex;
      flex-direction: column;
      gap: 8px;

      // 响应式元信息样式
      @media (max-width: @screen-xs-max) {
        gap: 6px;
        text-align: center;
      }
    }

    .rt-step-meta-row {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 14px;
      color: var(--ant-color-text);
      line-height: 1.4;

      // 响应式元信息行样式
      @media (max-width: @screen-xs-max) {
        flex-direction: column;
        gap: 4px;
        font-size: 12px;
      }

      @media (min-width: @screen-sm-min) and (max-width: @screen-sm-max) {
        font-size: 13px;
      }
    }

    .rt-step-meta-label {
      color: var(--ant-color-text-secondary);

      // 响应式元信息标签样式
      @media (max-width: @screen-xs-max) {
        font-size: 11px;
      }
    }

    .rt-step-meta-value {
      font-weight: 500;

      // 响应式元信息值样式
      @media (max-width: @screen-xs-max) {
        font-size: 12px;
      }
    }

    .rt-step-nav-block {
      flex: 1;
      padding: 12px 24px;
      display: flex;
      align-items: center;
      overflow-x: auto;
      white-space: nowrap;
      scrollbar-width: none; /* Firefox */
      -ms-overflow-style: none; /* IE/Edge */

      &::-webkit-scrollbar {
        display: none; /* Chrome/Safari/Opera */
      }

      // 响应式导航块样式
      @media (max-width: @screen-xs-max) {
        padding: 8px 12px;
      }

      @media (min-width: @screen-sm-min) and (max-width: @screen-sm-max) {
        padding: 10px 16px;
      }

      @media (min-width: @screen-md-min) and (max-width: @screen-md-max) {
        padding: 12px 20px;
      }
    }

    .rt-step-nav {
      width: 100%;
    }

    :deep(.ant-steps) {
      margin-bottom: 0 !important;
      width: 100%;
      display: flex;
      flex-wrap: nowrap;

      .ant-steps-item {
        flex: 1;
        min-width: 80px;
        margin-right: 0;
        padding: 0 8px;

        &::after {
          inset-inline-start: 93%;
        }

        &-title {
          font-size: 14px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 100px;
          padding: 0 4px;
          text-align: center;
          display: inline-block;
        }
      }

      // 响应式步骤条样式
      @media (max-width: @screen-xs-max) {
        .ant-steps-item {
          min-width: 60px;
          padding: 0 2px;
        }

        .ant-steps-item-title {
          font-size: 11px;
          max-width: 60px;
        }
      }

      @media (min-width: @screen-sm-min) and (max-width: @screen-sm-max) {
        .ant-steps-item {
          min-width: 70px;
          padding: 0 4px;
        }

        .ant-steps-item-title {
          font-size: 12px;
          max-width: 80px;
        }
      }

      @media (min-width: @screen-md-min) and (max-width: @screen-md-max) {
        .ant-steps-item {
          min-width: 80px;
        }

        .ant-steps-item-title {
          max-width: 90px;
        }
      }

      @media (min-width: @screen-lg-min) {
        .ant-steps-item {
          min-width: 100px;
        }

        .ant-steps-item-title {
          max-width: 90px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }
    }

    .rt-step-content {
      margin-top: 24px;
      background-color: var(--ant-color-bg-elevated);
      border-radius: 8px;
      padding: 16px;

      // 响应式内容区域样式
      @media (max-width: @screen-xs-max) {
        margin-top: 12px;
        padding: 8px;
      }

      @media (min-width: @screen-sm-min) and (max-width: @screen-sm-max) {
        margin-top: 16px;
        padding: 12px;
      }
    }

    .form-footer {
      // display: flex;
      // justify-content: center;
      // align-items: center;
      // gap: 12px;
      // padding: 16px;
      // margin-top: 24px;
      // background-color: var(--ant-color-bg-elevated);
      // border-top: 1px solid var(--ant-color-border);

      // 响应式底部按钮区域样式
      @media (max-width: @screen-xs-max) {
        flex-wrap: wrap;
        gap: 8px;
        padding: 12px 8px;
        margin-top: 16px;
      }

      @media (min-width: @screen-sm-min) and (max-width: @screen-sm-max) {
        flex-wrap: wrap;
        gap: 10px;
        padding: 14px 12px;
        margin-top: 20px;
      }

      :deep(.ant-btn) {
        // 响应式按钮样式
        @media (max-width: @screen-xs-max) {
          flex: 1;
          min-width: calc(50% - 4px);
          padding: 4px 8px;
          font-size: 12px;
        }

        @media (min-width: @screen-sm-min) and (max-width: @screen-sm-max) {
          padding: 6px 12px;
          font-size: 13px;
        }
      }
    }
  }
</style>
