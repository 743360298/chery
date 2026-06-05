<!-- CT管理表单 -->
<template>
  <a-layout class="ct-plan-form p-[16px]">
    <a-spin :tip="loadingTip" :spinning="loading">
      <a-layout-content class="mh-[280px] m-0">
        <CTSteps v-if="showStep && current !== null" v-model="current" />

        <!--CT计划发起-->
        <PlanForm
          v-if="Number(current) === 0 && current !== null"
          ref="planFormRef"
          :show-approval="showStep"
          :disabled="disabled || finishStep"
          @clearValidate="clearValidate"
          @loading="getLoading"
          :id="ctMasterId"
        />

        <a-form ref="ruleFormRef" :model="formState" name="basic" layout="vertical" autocomplete="off" :disabled="disabled || finishStep">
          <!--CT测试-->
          <template v-if="Number(current) === 1">
            <!--基本信息-->
            <BaseForm v-if="formState.ctMaster" :model-value="formState.ctMaster" disabled :current="current" :coding="formState.coding" />

            <!--样本-->
            <!--<SampleTable :table-data="formState.ctSampleResults" />-->

            <!--测试人员信息-->
            <!--<TesterInfo :model-value="[formState.ctTestPersonnelResult]" disabled is-view />-->

            <template v-if="formState.latestReject?.rejectType === 1">
              <!--BC复核-->
              <CtReviewView v-model="formState" v-if="formState.latestReject" disabled :coding="formState.coding" />

              <!--解释说明-->
              <Instructions :model-value="formState" @clearValidate="clearValidate" :disabled="disabled || finishStep" />
            </template>

            <!--CT执行-->
            <CtResults title="CT执行" v-model="formState" :disabled="disabled || finishStep" />

            <!--缺陷确认-->
            <!--<DefectConfirmation-->
            <!--  ref="defectConfirmationRef"-->
            <!--  v-model="formState"-->
            <!--  :disabled="disabled || finishStep"-->
            <!--  :control-point="formState.ctKcpInfoGradeDetailResults"-->
            <!--  @clearValidate="clearValidate"-->
            <!--/>-->

            <!--测试材料 => 评估材料-->
            <RtUploadFile
              v-model="formState.baseFiles"
              :title="t('main.ct.评估材料')"
              :disabled="disabled || finishStep"
              :limit="999"
              stage="CT执行"
            />
          </template>

          <!--测试复核-->
          <template v-if="Number(current) === 2">
            <!--基本信息-->
            <BaseForm v-if="formState.ctMaster" :model-value="formState.ctMaster" disabled :current="current" :coding="formState.coding" />

            <!--<SampleTable :table-data="formState.ctSampleResults" />-->

            <!--BC复核-->
            <CtReview
              v-model="formState"
              :coding="formState.coding"
              v-if="formState.latestReject"
              :disabled="disabled || finishStep"
              @clearValidate="clearValidate"
            />

            <!--测试材料-->
            <RtUploadFile
              v-model="formState.baseFiles"
              :title="t('main.ct.附件信息')"
              :disabled="disabled || finishStep"
              :limit="999"
              stage="测试复核"
            />
          </template>

          <!--测试复核-->
          <template v-if="Number(current) === 3">
            <!--基本信息-->
            <!--<BaseForm-->
            <!--  v-if="formState.ctMaster"-->
            <!--  :model-value="formState.ctMaster"-->
            <!--  disabled-->
            <!--  :current="current"-->
            <!--  :coding="formState.coding"-->
            <!--/>-->

            <!--CT结果-->
            <!--<CtResults title="CT结果" v-model="formState" disabled />-->

            <!--缺陷确认-->
            <!--<DefectConfirmation v-model="formState" disabled :control-point="formState.ctKcpInfoGradeDetailResults" @clearValidate="clearValidate" />-->

            <!--测试材料-->
            <!--<RtUploadFile v-model="formState.baseFiles" :title="t('main.ct.附件归档')" disabled :limit="999" />-->
            <cs-card :title="t('main.rt.附件归档')">
              <CsTable :columns="columns" :data-source="formState.baseFiles" :scroll-x="1500" :show-selection="!disabled">
                <template #bodyCell="{ column, index, record }">
                  <template v-if="column.key === 'stage'">
                    {{ record.stage ? t(`main.ct.${record.stage}`) : '' }}
                  </template>
                  <template v-if="column.key === 'fileType'">
                    {{ getFileType(record.attachmentName) }}
                  </template>
                  <template v-if="column.key === 'operation'">
                    <a-button size="small" type="link" @click.stop="preview(record.attachmentId)">{{ t('sys.btn.预览') }}</a-button>
                    <a-button size="small" type="link" @click.stop="onDownload(record.attachmentId)">{{ t('sys.btn.下载') }}</a-button>
                  </template>
                </template>
              </CsTable>
            </cs-card>
          </template>
        </a-form>

        <div class="form-footer">
          <a-space>
            <template v-if="!disabled && !finishStep">
              <a-button type="primary" @click="handleSave" v-has="canSave">{{ t('sys.btn.保存') }}</a-button>
              <a-button type="primary" @click="handleSubmit" v-has="canSubmit">{{ t('sys.btn.提交') }}</a-button>
            </template>
            <a-button @click="handleCancel">{{ t('sys.btn.关闭') }}</a-button>
          </a-space>
        </div>
      </a-layout-content>
    </a-spin>
  </a-layout>
</template>

<script lang="ts" name="CTTaskForm" setup>
  import { computed, reactive, ref, nextTick, provide, onMounted, onActivated } from 'vue';
  import { useRoute } from 'vue-router';
  import { useI18n } from '@/hooks/web/useI18n';
  import BaseForm from './components/BaseForm.vue';
  import TesterInfo from './components/TesterInfo.vue';
  import RelatedControl from './components/RelatedControl.vue';
  import SampleInfo from './components/SampleInfo.vue';
  import CtReview from './components/CtReview.vue';
  import CtReviewView from './components/CtReviewView.vue';
  import Instructions from './components/Instructions.vue';
  import CtResults from './components/CtResults.vue';
  import CTSteps from '../components/CTSteps.vue';
  import ApprovalRecord from '../components/ApprovalRecord.vue';
  import DefectConfirmation from './components/DefectConfirmation.vue';
  import UploadFile from '@/views/components/upload/UploadFile.vue';
  import SampleTable from '@/views/ct/components/SampleTable.vue';
  import { Form, message } from 'ant-design-vue';
  import microHelper from '@/utils/microHelper';
  import microConfirm from '@/utils/microConfirm';
  import RtUploadFile from '@/views/rt/management/components/RtUploadFile.vue';
  import { FormData, createLatestReject } from './type.d';
  import { detail, saveOrUpdate, testOA, taskEdit, mockSubmit, submitTaskReview, saveTaskReview, submitPlan } from './api';
  import { ctTaskDetail } from '@/views/ct/task/api';
  import PlanForm from './components/PlanForm.vue';
  import { useEventBusListener } from '@/hooks/web/useEventBusListener';
  import CsCard from '@/components/CsCard/index.vue';
  import CsTable from '@/components/CsTable/index.vue';
  import { preview } from '@/utils/file/preview';
  import { onDownload } from '@/utils/file/download';
  import { BasicColumn } from '@/components/Table';

  const { t } = useI18n();
  const route = useRoute();
  const id = route.params.id;
  const pageType = route.params.type;
  const step = route.params.step;
  const loading = ref(false);
  const loadingTip = ref('Loading...');
  const current = ref(null);
  const ruleFormRef = ref<typeof Form>();
  const planFormRef = ref<InstanceType<typeof PlanForm> | null>(null);
  const defectConfirmationRef = ref<InstanceType<typeof DefectConfirmation> | null>(null);

  provide('ruleFormRef', ruleFormRef);

  const formState = reactive(new FormData());

  const columns: BasicColumn[] = [
    {
      title: t('main.ct.CT阶段'),
      dataIndex: 'stage',
      width: 250,
      align: 'center',
      ellipsis: true,
    },
    {
      title: t('layout.change.附件名称'),
      dataIndex: 'attachmentName',
      width: 250,
      align: 'center',
      ellipsis: true,
    },
    {
      title: t('layout.change.附件类型'),
      dataIndex: 'fileType',
      key: 'fileType',
      width: 150,
      align: 'center',
      ellipsis: true,
    },
    {
      title: t('layout.change.上传人'),
      width: 150,
      dataIndex: 'createBy',
      align: 'center',
      ellipsis: true,
    },
    {
      title: t('layout.change.上传时间'),
      width: 150,
      dataIndex: 'createTime',
      align: 'center',
      ellipsis: true,
    },

    {
      title: t('layout.change.操作'),
      width: 150,
      dataIndex: 'operation',
      align: 'center',
      ellipsis: true,
    },
  ];

  const disabled = computed(() => {
    return pageType === 'detail' ? true : false;
  });
  const finishStep = computed(() => {
    return disabled.value || formState.stage > current.value || formState.stage === 3;
  });
  const showStep = computed(() => {
    return route.name !== 'CTPlanForm';
  });
  const lastRouteName = computed(() => {
    if (Number(current.value) === 0) return 'CTPlanList';
    return 'CTTaskList';
  });
  const ctMasterId = computed(() => {
    if (pageType === 'add') return null;
    return route.name === 'CTPlanForm' ? id : formState.ctMaster?.id || null;
  });

  const canSave = computed(() => {
    if (Number(current.value) === 0 && current.value !== null) return 'cssz:ct_plan:save';
    return 'cssz:ct_task:save';
  });
  const canSubmit = computed(() => {
    if (Number(current.value) === 0 && current.value !== null) return 'cssz:ct_plan:submit';
    return 'cssz:ct_task:submit';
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

  const reloadPage = async () => {
    await microHelper.reloadPage('CTTaskList');
  };

  const handleSubmit = async () => {
    if (Number(current.value) === 0) {
      await planFormRef.value.handleSubmit();
      return;
    }
    const isSubmit = await handleSave(false);
    if (!isSubmit) return;
    if (Number(current.value) === 2) {
      await getTaskReview('submit');
    } else if (Number(current.value) === 1) {
      const params = {
        id: id || formState.id,
      };
      await mockSubmit(params);
    }
    message.success(t('main.index.提交成功'));
    await reloadPage();
    microHelper.closeAndPush({ name: lastRouteName.value });
  };

  /**
   * 测试复核-提交/保存 第三节点
   * @param type submit: 提交；save: 保存
   */
  const getTaskReview = async (type) => {
    const params = {
      ctTaskId: id,
      rejectType: formState.latestReject.rejectType,
      rejectMsg: formState.latestReject.rejectMsg,
      kcpInfoGradeList: formState.ctKcpInfoGradeDetailResults,
      baseFiles: formState.baseFiles,
    };
    if (type === 'submit') {
      await submitTaskReview(params);
    } else {
      await saveTaskReview(params);
    }
  };

  /**
   * 第二节点
   */
  const saveTaskEdit = async () => {
    const params = {
      ...formState,
      ctKcpInfoGradeEditParams: formState.ctKcpInfoGradeDetailResults,
      rtMasterFromOtherAddParams: formState.ctKcpInfoGradeDetailResults.map((item) => {
        return {
          ...item,
          sourceId: item.sourceId || id,
          flawSource: item.flawSource || '2',
        };
      }),
    };
    if (defectConfirmationRef?.value?.hasDefect === '2') {
      params.rtMasterFromOtherAddParams = [];
    }
    delete params.ctKcpInfoGradeDetailResults;
    await taskEdit(params);
  };

  const handleSave = async (close = true) => {
    if (Number(current.value) === 0) {
      await planFormRef.value.handleSave();
      return;
    }
    if (!close) {
      if (Number(current.value) === 1) {
        const ctResults = formState.ctKcpInfoGradeDetailResults || [];
        const firstUnexecutedIndex = ctResults.findIndex((item) => !item.obey);

        if (firstUnexecutedIndex !== -1) {
          message.error(`${t('main.ct.CT执行有待执行数据请检查')}${t('main.rt.第')}${firstUnexecutedIndex + 1}${t('main.rt.行')}`);
          return false;
        }
      }
      const valid = await validateForm();
      if (!valid) return false;
    }

    const isSubmit = close ? await microConfirm.confirmSave() : await microConfirm.confirmSubmission();
    if (!isSubmit) return false;
    loading.value = true;
    try {
      if (Number(current.value) === 2) {
        if (close) {
          // await saveTaskEdit();
          await getTaskReview('save');
        }
      } else if (Number(current.value) === 1) {
        await saveTaskEdit();
      }
      if (close) {
        message.success(t('main.index.保存成功'));
        await getEntity(false);
        await reloadPage();
      }
      loading.value = false;
      return true;
    } catch (error) {
      loading.value = false;
    }
  };

  const handleCancel = async () => {
    // 显示取消确认提示
    if (pageType === 'detail') {
      await microHelper.closeAndPush({ name: lastRouteName.value });
    } else {
      const isClose = await microConfirm.confirmClose(false);
      if (!isClose) return;
      await nextTick();
      await resetForm();
      await planFormRef?.value?.resetForm();
      await microHelper.closeAndPush({ name: lastRouteName.value });
    }
  };

  const resetForm = async () => {
    await nextTick();
    await ruleFormRef?.value?.resetFields();
  };

  // 从文件名中提取文件类型
  const getFileType = (fileName: string): string => {
    if (!fileName) return '';
    const lastDotIndex = fileName.lastIndexOf('.');
    if (lastDotIndex === -1 || lastDotIndex === fileName.length - 1) {
      return '';
    }
    const extension = fileName.substring(lastDotIndex + 1).toLowerCase();
    return extension;
  };

  const getEntity = async (showLoading = true) => {
    if (showLoading) {
      loading.value = true;
    }
    if (!id) return;
    const res = await ctTaskDetail({ id });
    res.latestReject = res.latestReject ?? createLatestReject();
    Object.assign(formState, res);
    // formState.samplingType = res.
    current.value = res.stage;
    loading.value = false;
  };

  const updateEntity = async () => {
    if (!id) return;
    loading.value = true;
    const res = await ctTaskDetail({ id });
    formState.ctKcpInfoGradeDetailResults = res.ctKcpInfoGradeDetailResults ?? [];
    loading.value = false;
  };

  onMounted(async () => {
    current.value = route.name === 'CTPlanForm' ? 0 : null;
    if (route.name === 'CTTaskForm' && id) {
      await getEntity();
    }
  });

  useEventBusListener('reloadPage', updateEntity);
</script>

<style lang="less">
  .ct-plan-form {
    .ant-input-textarea-show-count::after {
      position: absolute;
      bottom: -24px;
      right: 10px;
    }

    .textarea-item-content {
      line-height: 1.6;
      color: var(--ant-color-text);
      word-break: break-word;
      white-space: normal; /* 改为normal以支持换行 */
      overflow: hidden; /* 添加隐藏溢出内容 */
      display: -webkit-box; /* 使用弹性盒子 */
      -webkit-line-clamp: 2; /* 限制显示2行 */
      -webkit-box-orient: vertical; /* 设置垂直排列 */
    }
  }
</style>
