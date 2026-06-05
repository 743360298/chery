<template>
  <a-layout class="defect-ledger-form p-[16px]">
    <a-spin :spinning="loading">
      <a-layout-content>
        <!-- 步骤条 -->
        <Steps
          v-if="[1, 2, 4, 7].includes(formState.stage)"
          v-model="formState.stage"
          :current-step="currentStep"
          @change="getEntity(formState.stage, 'click')"
        />

        <!-- 表单内容区域 -->
        <a-form ref="ruleFormRef" :model="formState" layout="vertical" :disabled="disabled">
          <BasicInfo v-if="+formState.stage === 1" :modelValue="formState" :expanded="true" disabled />

          <!--驳回-->
          <RectificationIssues
            v-if="+formState.stage === 2 && isReject3"
            :title="t('main.rectification.方案驳回纪录')"
            :model-value="{ infoParams: formState.rectifyIssues.map((item) => item.pcInfo), rectifyIssues: formState.rectifyIssues }"
            :specified-step="3"
            disabled
          />

          <!--复核记录-->
          <RectificationIssues
            v-if="+formState.stage === 4 && isReject5"
            :title="t('main.rectification.复核记录')"
            :model-value="{ ...formState, reviewParams5: formState.progressParams.map((item) => item.rcInfo) }"
            :specified-step="5"
            disabled
          />

          <!--验收记录-->
          <RectificationIssues
            v-if="+formState.stage === 4 && isReject6"
            :title="t('main.rectification.验收记录')"
            :model-value="{ ...formState, reviewParams6: formState.progressParams.map((item) => item.caInfo) }"
            :specified-step="6"
            disabled
          />

          <!--整改问题列表-->
          <RectificationIssues
            v-if="+formState.stage === 1"
            :model-value="{ rectifyIssues: defectIssue, stage: 1, type: formState.type }"
            :current-step="currentStep"
            :disabled="disabled"
          />
          <RectificationIssues
            v-else
            v-model="formState"
            ref="rectificationIssuesRef"
            :current-step="currentStep"
            :disabled="disabled || !admPersonChargeAuthority"
            :has-review-record="hasReviewRecord"
          />

          <UploadFile
            v-if="+formState.stage === 1"
            :title="t('main.index.附件信息')"
            v-model="formState.baseFiles"
            :limit="999"
            disabled
            :expanded="false"
          />

          <!--操作记录-->
          <!--<OperationLog :model-value="operationLog" />-->

          <!--整改流程预览-->
          <RectificationLog :model-value="allStagesReview" :tabs="formState.rectifyIssues" />
        </a-form>

        <!-- 底部按钮 -->
        <div class="form-footer bg-white" style="margin-top: 24px; text-align: right">
          <template v-if="!disabled && admPersonChargeAuthority && currentStep === formState.stage && +formState.stage !== 7">
            <a-button type="primary" @click="handleSave(1)" v-has="'cssz:nk_rectification_mng:edit'">{{ t('sys.btn.保存') }}</a-button>
            <a-button type="primary" @click="handleSave(2)" v-has="'cssz:nk_rectification_mng:edit'">{{ t('sys.btn.提交') }}</a-button>
          </template>

          <a-button @click="handleClose">{{ t('sys.btn.关闭') }}</a-button>
        </div>
      </a-layout-content>
    </a-spin>
  </a-layout>
</template>

<script lang="ts" name="RectificationManagementForm" setup>
  import { ref, reactive, onMounted, nextTick, provide, computed, defineAsyncComponent } from 'vue';
  import { useRoute } from 'vue-router';
  import type { FormInstance } from 'ant-design-vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import microHelper from '@/utils/microHelper';
  import microConfirm from '/@/utils/microConfirm';
  import BasicInfo from '@/views/rectification/defectLedger/components/BasicInfo.vue';
  // import OperationLog from '@/views/rectification/defectLedger/components/OperationLog.vue';
  import RectificationLog from './components/RectificationLog.vue';
  // import RectificationIssues from '@/views/rectification/defectLedger/components/RectificationIssues.vue';
  import UploadFile from '@/views/components/upload/UploadFile.vue';
  import Steps from './components/Steps.vue';
  import { FormData, InfoParamItem, IssueIdItem, ProgressParamItem, ReviewParamItem } from '@/views/rectification/defectLedger/type.d';
  import { useUserStoreWithOut } from '/@/store/modules/user';
  import { useMessage } from '@/hooks/web/useMessage';
  import { Form, message } from 'ant-design-vue';
  import {
    getRmInfo,
    getRectifyMasterInfo,
    rectifyConfirmSave,
    save,
    getPcInfo,
    getIrInfo,
    rectifyEvolveSave,
    getRcInfo,
    getPigeonholeInfo,
    isRejectionApi,
    getAllStagesReview,
    getSrInfo,
  } from '@/views/rectification/management/api';
  import { getAuditIssueApi, getRectifyMasterIssuesApi } from '@/views/rectification/defectLedger/api';
  import { getOperationLog } from '@/views/rt/management/api';
  import dayjs from 'dayjs';

  const RectificationIssues = defineAsyncComponent(() => import('@/views/rectification/defectLedger/components/RectificationIssues.vue'));

  const { t } = useI18n();
  const { createMessage } = useMessage();
  const route = useRoute();
  const formRef = ref<FormInstance>();
  provide('ruleFormRef', formRef);

  const id = route.params.id?.toString();
  const pageType = route.params.type;
  provide('pageType', pageType);
  const disabled = pageType === 'detail';
  const loading = ref(false);
  provide('loading', loading);
  const rectificationIssuesRef = ref<typeof RectificationIssues>();

  const formState = reactive(new FormData());
  const defectIssue = reactive([]);
  const operationLog = reactive([]);
  const allStagesReview = reactive({});
  const userStore = useUserStoreWithOut();
  const userInfo = userStore.getUserInfo;
  const currentStep = ref<number>(1);
  const hasReviewRecord = ref(false);

  const ruleFormRef = ref<typeof Form>();

  provide('ruleFormRef', ruleFormRef);

  // 判断是否驳回
  const isReject3 = computed(() => {
    return +formState.stage === 2 && formState?.rectifyIssues?.length > 0 && formState.rectifyIssues.some((item) => item.pcInfo);
  });
  const isReject5 = computed(() => {
    return +formState.stage === 4 && formState?.progressParams?.length > 0 && formState.progressParams.some((item) => item.rcInfo);
  });
  const isReject6 = computed(() => {
    return +formState.stage === 4 && formState?.progressParams?.length > 0 && formState.progressParams.some((item) => item.caInfo);
  });

  // 方案确认 保存/提交权限
  const admPersonChargeAuthority = computed(() => {
    if (+currentStep.value === 3) {
      const flag = formState.infoParams.some((item) => item.admPersonCharge === userInfo.username);
      return flag;
    }
    return true;
  });

  const clearValidate = async (fieldName?: any) => {
    await nextTick();
    await formRef.value?.clearValidate(fieldName);
  };

  const checkRectifyIssueItem = async () => {
    const checkObjMap = {
      2: 'rectifyIssues',
      3: 'infoParams',
      4: 'progressParams',
      5: 'reviewParams5',
      6: 'reviewParams6',
      8: 'infoParams',
    };
    // 查找第一个未填写的索引
    const firstInvalidIndex = formState[checkObjMap[formState.stage]].findIndex((item, index) => {
      const fieldMap = {
        // 整改阶段
        2: ['promiseCloseTime', 'rectificationMeasures', 'subsequentMeasures'],
        // 确认阶段
        3: ['confirmResult', 'confirmMsg'],
        // 审核阶段
        // 4: ['reviewPerson', 'reviewTime', 'reviewResult', 'reviewComments'],
        5: ['confirmResult', 'confirmMsg'],
        6: ['confirmResult', 'confirmMsg', 'flawPracticalCloseTime', 'currency', 'reduceLossesMoney'],
        8: ['confirmResult', 'confirmMsg'],
        // ....
      };
      const requiredFields = fieldMap[formState.stage];

      // 检查是否有未填写的必填字段
      return !requiredFields.every((field) => {
        const value = item[field];
        return value !== undefined && value !== null && value !== '' && !(Array.isArray(value) && value.length === 0);
      });
    });
    if (firstInvalidIndex !== -1) {
      rectificationIssuesRef.value.activeKey = firstInvalidIndex;
    }
  };

  const checkStage4 = async () => {
    const firstInvalidIndex = formState.progressParams.findIndex((item, index) => {
      return (item.evolveInfo && item.evolveInfo.length === 0) || !item.evolveInfo?.every((info) => info.evolveExplain);
    });

    if (firstInvalidIndex !== -1) {
      rectificationIssuesRef.value.activeKey = firstInvalidIndex;

      // 将定时器包装成 Promise
      return new Promise((resolve) => {
        setTimeout(async () => {
          if (formState.progressParams[rectificationIssuesRef.value.activeKey].evolveInfo.length === 0) {
            await rectificationIssuesRef.value.progressFormRef.add();
            const valid = await validateForm();
            if (!valid) {
              resolve(false);
              return;
            }
          }
          resolve(true);
        }, 30);
      });
    }
    return Promise.resolve(true);
  };

  const handleSave = async (type) => {
    if (type === 2) {
      if ([2, 3, 5, 6, 8].includes(+formState.stage)) await checkRectifyIssueItem();
      if (formState.stage === 4) {
        const stage4Valid = await checkStage4();
        if (!stage4Valid) return false; // 如果 stage4 验证失败，直接返回
      }
      const valid = await validateForm();
      if (!valid) return false;

      const confirm = await microConfirm.confirmSubmission();
      if (!confirm) return;
    }

    /** 2 **/
    if (+formState.stage === 2) {
      const params = {
        ...formState,
        id: id,
        type: type,
        rectifyIssues: formState.rectifyIssues.map((item) => {
          return {
            ...item,
            promiseCloseTime: item.promiseCloseTime ? `${item.promiseCloseTime} 23:59:59` : '',
          };
        }),
      };
      await save(params);
    }

    /** 3, 5, 6, 8 **/
    if ([3, 5, 6, 8].includes(+formState.stage)) {
      const sourceTypeMap = {
        3: 1,
        5: 2,
        6: 3,
        8: 4,
      };
      const params3 = {
        id: id,
        type: type,
        sourceType: sourceTypeMap[+formState.stage],
        infoParams: [3, 8].includes(+formState.stage)
          ? formState.infoParams.map((item) => {
              return {
                ...item,
                notarizeDate: item.notarizeDate || dayjs().format('YYYY-MM-DD HH:mm:ss'),
              };
            })
          : +formState.stage === 5
            ? formState.reviewParams5
            : +formState.stage === 6
              ? formState.reviewParams6.map((item) => {
                  return {
                    ...item,
                    flawPracticalCloseTime: item.flawPracticalCloseTime ? `${item.flawPracticalCloseTime} 23:59:59` : '',
                  };
                })
              : {},
      };
      await rectifyConfirmSave(params3);
    }

    /** 4 **/

    if (+formState.stage === 4) {
      const params4 = {
        id: id,
        type: type,
        infoParams: formState.progressParams.map((item) => item.evolveInfo).flat(),
        filesParams: setFilesParams4(),
      };
      await rectifyEvolveSave(params4);
    }

    if (type === 2) {
      message.success(t('main.index.提交成功'));
      await microHelper.closeAndPush({ name: 'RectificationManagement' });
    } else {
      message.success(t('main.index.保存成功'));
    }
    await initEntity();
    await microHelper.reloadPage('RectificationManagement');
  };

  const getAuditIssue = async (issueIds, sourceType) => {
    const res = sourceType === '5' ? await getRectifyMasterIssuesApi(issueIds) : await getAuditIssueApi(issueIds);

    Object.assign(defectIssue, res);
  };

  const getIsRejection = async () => {
    const sourceTypeMap = {
      3: 1,
      5: 2,
      6: 3,
      8: 4,
    };
    const res = await isRejectionApi(id, sourceTypeMap[formState.stage]);
    hasReviewRecord.value = res;
  };

  const initEntity = async () => {
    loading.value = true;
    const res1 = await getRectifyMasterInfo(id);
    const res2 = await getRmInfo(id);

    Object.assign(formState, {
      ...new FormData(),
      ...res1,
      rectifyIssues: res2,
    });
    currentStep.value = Math.min(+formState.stage);
    await getEntity(+formState.stage);
    await getAuditIssue(formState.issueIds, formState.type);
    // await fetchOperationLog();
    await fetchGetAllStagesReview();

    loading.value = false;
  };

  const getEntity = async (stage: number, type?: string) => {
    if ([3, 5, 6, 8].includes(+formState.stage)) {
      await getIsRejection();
    }
    if (type === 'click' && stage === currentStep.value) return;
    // 并行请求所有可能需要的数据
    const requests = [
      +stage === 3 ? getPcInfo(id) : Promise.resolve(null),
      +stage === 4 ? getIrInfo(id) : Promise.resolve(null),
      +stage === 5 ? getRcInfo(id, 2) : Promise.resolve(null),
      +stage === 6 ? getRcInfo(id, 3) : Promise.resolve(null),
      +stage === 7 ? getPigeonholeInfo(id) : Promise.resolve(null),
      +stage === 8 ? getSrInfo(id) : Promise.resolve(null),
    ];

    const [res3, res4, res5, res6, res7, res8] = await Promise.all(requests);

    // 统一的数据处理函数
    const processData = (data, transformer) => data?.map(transformer) || [];

    const withConfirmResult = (item) => ({
      ...item,
      confirmResult: item.confirmResult?.toString(),
    });

    const withBaseFiles = (item) => ({
      ...item,
      baseFiles: [],
    });

    const withBaseFiles5 = (item) => {
      const { id, ...rest } = item;
      return {
        ...rest,
        issueId: item.id,
        confirmResult: rest.confirmResult ? rest.confirmResult.toString() : '',
        confirmMsg: rest.confirmMsg || '',
        baseFiles: [],
      };
    };

    const withEvolveInfo = (item) => ({
      ...item,
      evolveInfo: item.evolveInfo?.filter(Boolean)?.map((val) => ({ ...val, issueId: item.issueId })) || [],
    });

    const processParam = (responseData, currentState, defaultValue, transformer) => {
      return type === 'click' ? currentState : responseData && responseData?.length > 0 ? processData(responseData, transformer) : defaultValue;
    };

    // 当前步骤
    const clickCurrentStep = type === 'click' && currentStep.value === formState.stage;
    // 已完成步骤
    const clickCompleteStep = type === 'click' && currentStep.value > formState.stage;

    // Object.assign(formState, {
    //   ...new FormData(),
    //   ...formState,
    //   infoParams: clickCurrentStep ? formState.infoParams : res3 && res3?.length > 0 ? res3 : processData(formState.rectifyIssues, withBaseFiles5),
    //   progressParams: clickCurrentStep ? formState.progressParams : clickCompleteStep ? res4 : processParam(res4, formState.progressParams, new ProgressParamItem(), withEvolveInfo),
    //   reviewParams5: clickCurrentStep ? formState.reviewParams5 : clickCompleteStep ? res5 : res5 && res5?.length > 0 ? res5 : processData(formState.rectifyIssues, withBaseFiles5),
    //   reviewParams6: clickCurrentStep ? formState.reviewParams6 : clickCompleteStep ? res6 : res6 && res6?.length > 0 ? res6 : processData(formState.rectifyIssues, withBaseFiles5),
    // });

    const stageConfig = {
      3: {
        infoParams: clickCurrentStep ? formState.infoParams : res3 && res3?.length > 0 ? res3 : processData(formState.rectifyIssues, withBaseFiles5),
      },
      4: {
        progressParams: clickCurrentStep
          ? formState.progressParams
          : clickCompleteStep
            ? res4
            : processParam(res4, formState.progressParams, new ProgressParamItem(), withEvolveInfo),
      },
      5: {
        reviewParams5: clickCurrentStep
          ? formState.reviewParams5
          : clickCompleteStep
            ? res5
            : res5 && res5?.length > 0
              ? res5
              : processData(formState.rectifyIssues, withBaseFiles5),
      },
      6: {
        reviewParams6: clickCurrentStep
          ? formState.reviewParams6
          : clickCompleteStep
            ? res6
            : res6 && res6?.length > 0
              ? res6
              : processData(formState.rectifyIssues, withBaseFiles5),
      },
      7: {
        reviewParams7: res7,
      },
      8: {
        infoParams: clickCurrentStep ? formState.infoParams : res8 && res8?.length > 0 ? res8 : processData(formState.rectifyIssues, withBaseFiles5),
      },
    };

    if (stageConfig[stage]) {
      Object.assign(formState, {
        ...new FormData(),
        ...formState,
        ...stageConfig[stage],
      });
    }
  };

  // 获取操作记录
  const fetchOperationLog = async () => {
    const res = await getOperationLog({ businessId: id });
    Object.assign(operationLog, res);
  };

  // 获取整改流程预览
  const fetchGetAllStagesReview = async () => {
    const res = await getAllStagesReview({ id: id });
    Object.assign(allStagesReview, res);
  };

  const setFilesParams4 = () => {
    const filesParams = [];
    formState.progressParams.forEach((item) => {
      filesParams.push({
        issueId: item.issueId,
        baseFiles: item.baseFiles,
      });
    });
    return filesParams;
  };

  // 关闭
  const handleClose = () => {
    if (disabled) {
      microHelper.closeAndPush({ name: 'RectificationManagement' });
      return;
    }
    microConfirm.confirmClose(true, { name: 'RectificationManagement' });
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

  onMounted(initEntity);
</script>
