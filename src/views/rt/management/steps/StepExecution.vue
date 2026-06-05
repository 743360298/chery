<!-- 整改执行 -->
<template>
  <div class="rt-step-execution">
    <a-form ref="formRef" :model="stepData" layout="vertical" :disabled="disabled">
      <CsCard :title="t('main.rt.整改进展')">
        <div class="execution-progress">
          <!-- <div class="execution-progress__toolbar">
            <a-space class="w-full" justify="space-between">
              <a-button type="primary" danger @click="handlePostpone" :disabled="!canPostpone">{{ t('main.index延期') }}</a-button>
            </a-space>
          </div> -->

          <div v-if="!disabled" class="execution-progress__drafts">
            <!-- 添加进展按钮移到卡片外部 -->
            <a-row :gutter="32" v-if="!disabled">
              <a-col :span="12" :offset="6">
                <a-button type="dashed" style="width: 100%" @click="addProgressDraft"> <PlusOutlined />{{ t('main.rt.添加进展') }} </a-button>
              </a-col>
            </a-row>
            <!-- 按照 index 倒序渲染，index 小的在最下面 -->
            <a-card
              v-for="(draft, index) in progressDrafts.slice().reverse()"
              :key="draft.tempId"
              class="execution-progress__draft-item"
              :bordered="false"
            >
              <div class="execution-progress__draft-header">
                <div class="execution-progress__draft-title">
                  <!-- 使用原始索引计算序号，保持与校验字段对应 -->
                  <span class="execution-progress__draft-index">{{ rtAbarbeitungInfoParamVOList.length + progressDrafts.length - index }}</span>
                  <span class="execution-progress__draft-label">{{ t('main.rt.整改进展更新') }}</span>
                </div>
                <div>
                  <a-button v-if="!disabled" danger @click="removeProgressDraft(draft.tempId)">
                    {{ t('sys.btn.删除') }}
                  </a-button>
                </div>
              </div>
              <a-row :gutter="24">
                <a-col :span="24">
                  <a-form-item
                    :label="t('main.rt.当前进展')"
                    :name="['evolveExplain', progressDrafts.length - 1 - index]"
                    :rules="[{ required: true, message: t('main.rt.请输入当前进展'), trigger: 'change' }]"
                    class="mb0"
                  >
                    <a-textarea
                      v-model:value="draft.content"
                      :rows="5"
                      maxlength="2000"
                      show-count
                      @change="() => handleDraftContentChange(progressDrafts.length - 1 - index)"
                    />
                  </a-form-item>
                </a-col>
              </a-row>
            </a-card>
          </div>

          <div class="execution-progress__history">
            <div class="execution-progress__history-title">{{ t('main.rt.进展记录') }}</div>
            <a-card
              v-for="(item, index) in rtAbarbeitungInfoParamVOList.slice().reverse()"
              :key="item.id || index"
              class="execution-progress__history-item"
              :bordered="false"
            >
              <template #title>
                <div class="execution-progress__item-title">
                  <span class="execution-progress__item-index">{{ rtAbarbeitungInfoParamVOList.length - index }}</span>
                  <span class="execution-progress__item-time">{{ item.updateTime || '-' }}</span>
                </div>
              </template>
              <div class="execution-progress__item-content">
                <CsFormItem :span="1" form-type="textarea" v-model="item.evolveExplain" disabled-item />
              </div>
            </a-card>
            <a-empty v-if="rtAbarbeitungInfoParamVOList.length === 0" :description="t('main.rt.暂无历史进展记录')" />
          </div>
        </div>
      </CsCard>

      <RtUploadFile class="mt-[16px]" :title="t('main.rt.附件信息')" v-model="stepData.baseFiles" :disabled="disabled" stage="整改执行" />

      <OperationRecords :operation-records="stepData.operationRecords ?? []" />
    </a-form>
  </div>
</template>

<script lang="ts" setup>
  import { computed, onBeforeUnmount, onMounted, provide, ref, watch, nextTick } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import { useMessage } from '@/hooks/web/useMessage';
  import type { WritableComputedRef } from 'vue';
  import CsCard from '@/components/CsCard/index.vue';
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import { useStepForm } from './useStepForm';
  import RtUploadFile from '@/views/rt/management/components/RtUploadFile.vue';
  import { getPostponeDetail } from '@/views/rt/management/api';
  import { useI18n } from '@/hooks/web/useI18n';
  import OperationRecords from '@/views/rt/management/components/OperationRecords.vue';
  import { PlusOutlined } from '@ant-design/icons-vue';

  const { t } = useI18n();
  const { createMessage } = useMessage();
  const router = useRouter();
  const route = useRoute();

  interface ProgressDraftInternal {
    tempId: string;
    content: string;
  }

  interface ProgressHistoryItem {
    id: number | string;
    updateTime: string;
    evolveExplain: string;
  }

  interface OperationRecord {
    id: number;
    stage: string;
    operator: string;
    department: string;
    action: string;
    time: string;
  }

  interface AttachmentRecord {
    key?: string | number;
    attachmentId: string;
    attachmentName: string;
    createBy?: string;
    createTime?: string;
    uploadDepartment?: string;
    uploadDepartmentDictText?: string;
  }

  interface ExecutionStepForm {
    evolveExplain?: string[];
    rtAbarbeitungInfoParamVOList?: ProgressHistoryItem[];
    operationRecords?: OperationRecord[];
    baseFiles?: AttachmentRecord[];
  }

  const { stepData: rawStepData, disabled, registerValidator, unregisterValidator } = useStepForm('execution');
  const stepData = rawStepData as unknown as WritableComputedRef<ExecutionStepForm>;

  const formRef = ref();
  provide('ruleFormRef', formRef);
  provide('disabled', disabled);

  // 内部使用的临时数组（包含 tempId 用于 Vue key 和删除操作）
  const progressDraftsInternal = ref<ProgressDraftInternal[]>([]);

  const createDraft = (): ProgressDraftInternal => ({
    tempId: `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
    content: '',
  });

  // 将内部格式转换为 evolveExplain（字符串数组）
  const convertToEvolveExplain = (drafts: ProgressDraftInternal[]): string[] => {
    return drafts.map((draft) => draft.content || '').filter((content) => content.trim() !== '');
  };

  // 同步内部数据到 stepData.evolveExplain
  const syncToStepData = () => {
    // 确保 stepData.evolveExplain 是数组
    if (!stepData.value.evolveExplain) {
      stepData.value.evolveExplain = [];
    }
    const evolveExplain = stepData.value.evolveExplain;
    // 同步所有 draft 的内容到 stepData.evolveExplain，保持索引对应
    progressDraftsInternal.value.forEach((draft, index) => {
      // 确保数组长度足够
      while (evolveExplain.length <= index) {
        evolveExplain.push('');
      }
      evolveExplain[index] = draft.content || '';
    });
    // 移除多余的数组元素（如果 draft 数量减少了）
    if (evolveExplain.length > progressDraftsInternal.value.length) {
      stepData.value.evolveExplain = evolveExplain.slice(0, progressDraftsInternal.value.length);
    }
  };

  const ensureDefaults = () => {
    const current = stepData.value || ({} as Partial<ExecutionStepForm>);

    // evolveExplain 只用于用户输入，不需要回显接口数据，始终初始化为空
    if (!progressDraftsInternal.value) {
      progressDraftsInternal.value = [];
      stepData.value.evolveExplain = [];
    }

    // 确保其他字段有默认值
    if (!Array.isArray(current.rtAbarbeitungInfoParamVOList)) {
      stepData.value.rtAbarbeitungInfoParamVOList = [];
    }

    if (!Array.isArray(current.operationRecords)) {
      stepData.value.operationRecords = [];
    }

    if (!Array.isArray(current.baseFiles)) {
      stepData.value.baseFiles = [];
    }
  };

  ensureDefaults();

  onMounted(() => {
    registerValidator?.('execution', async () => {
      if (!formRef.value) return true;
      await formRef.value.validate();
      return true;
    });
  });

  onBeforeUnmount(() => {
    unregisterValidator?.('execution');
  });

  // 使用内部数组，并在内容变化时同步到 stepData
  const progressDrafts = computed({
    get: () => progressDraftsInternal.value,
    set: (val) => {
      progressDraftsInternal.value = val;
      syncToStepData();
    },
  });

  // 监听内部数组内容变化，同步到 stepData
  watch(
    progressDraftsInternal,
    () => {
      syncToStepData();
    },
    { deep: true }
  );

  // 监听每个 draft 的内容变化，实时清除验证错误
  watch(
    () => progressDraftsInternal.value.map((d) => d.content),
    async (newContents, oldContents) => {
      // 找到变化的索引
      for (let index = 0; index < newContents.length; index++) {
        const newContent = newContents[index];
        const oldContent = oldContents?.[index] || '';
        if (newContent !== oldContent) {
          // 内容变化了，立即同步并清除验证错误
          await handleDraftContentChange(index);
        }
      }
    },
    { deep: true, immediate: false, flush: 'post' }
  );

  // 处理进展内容变化，清除验证错误
  const handleDraftContentChange = async (index: number) => {
    // 确保 stepData.evolveExplain 数组存在且长度足够
    if (!stepData.value.evolveExplain) {
      stepData.value.evolveExplain = [];
    }
    const evolveExplain = stepData.value.evolveExplain;
    // 同步当前 draft 的内容到 stepData
    const draft = progressDraftsInternal.value[index];
    if (draft) {
      // 确保数组长度足够
      while (evolveExplain.length <= index) {
        evolveExplain.push('');
      }
      evolveExplain[index] = draft.content || '';

      // 只要有内容（即使只有一个字符），立即清除验证错误
      if (draft.content && draft.content.trim().length > 0) {
        // 立即清除验证错误，不等待 nextTick
        if (formRef.value && formRef.value.clearValidate) {
          formRef.value.clearValidate([['evolveExplain', index]]);
        }
        // 再等待一个 tick 确保清除成功
        await nextTick();
        if (formRef.value && formRef.value.clearValidate) {
          formRef.value.clearValidate([['evolveExplain', index]]);
        }
      }
    }
  };

  const rtAbarbeitungInfoParamVOList = computed(() => stepData.value.rtAbarbeitungInfoParamVOList ?? []);

  const addProgressDraft = () => {
    if (disabled.value) return;
    progressDraftsInternal.value = [...progressDraftsInternal.value, createDraft()];
    // watch 会自动同步到 stepData，不需要手动调用 syncToStepData
  };

  const removeProgressDraft = (tempId: string) => {
    if (disabled.value) return;
    const remaining = progressDraftsInternal.value.filter((draft) => draft.tempId !== tempId);
    progressDraftsInternal.value = remaining;
    // watch 会自动同步到 stepData，不需要手动调用 syncToStepData
  };

  const canPostpone = ref(true);

  // 是否为只读模式
  const isReadOnlyMode = ref(false);

  const checkPostponeCount = async () => {
    try {
      const rtId = route.params.id;
      if (!rtId) return;

      const postponeRes = await getPostponeDetail({ id: rtId });
      // 延期按钮始终可点击，但根据延期次数设置是否为只读模式
      // 如果已有2条或以上延期记录，则设置为只读模式
      if (postponeRes.postponesList && postponeRes.postponesList.length >= 2) {
        isReadOnlyMode.value = true;
      } else {
        isReadOnlyMode.value = false;
      }
      // 延期按钮始终可点击
      canPostpone.value = true;
    } catch (error) {
      // console.error('检查延期记录数量失败:', error);
    }
  };

  // 页面加载时检查延期记录数量
  onMounted(() => {
    checkPostponeCount();
  });

  // 监听路由参数变化，重新检查延期记录数量
  // watch(
  //   () => route.params.id,
  //   (newId) => {
  //     if (newId) {
  //       checkPostponeCount();
  //     }
  //   }
  // );

  defineExpose({ stepData });
</script>

<style scoped lang="less">
  .rt-step-execution {
    min-height: 320px;
  }

  .execution-progress__toolbar {
    display: flex;
    justify-content: space-between;
  }

  .execution-progress__drafts {
    display: flex;
    flex-direction: column;
    gap: 16px;
    margin-bottom: 24px;
  }

  .execution-progress__draft-item {
    border: 1px solid var(--ant-color-border);
    //background-color: #fff;
  }

  .execution-progress__draft-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }

  .execution-progress__draft-title {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .execution-progress__draft-label {
    font-weight: 600;
    color: var(--ant-color-text);
  }

  .execution-progress__draft-index,
  .execution-progress__item-index {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: 4px;
    background-color: #1890ff;
    color: #fff;
    font-weight: 600;
  }

  .execution-progress__history {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .execution-progress__history-title {
    font-size: 16px;
    font-weight: 600;
    color: var(--ant-color-text);
  }

  .execution-progress__history-item {
    background-color: #fafafa;
  }

  .execution-progress__item-title {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .execution-progress__item-time {
    color: var(--ant-color-text-secondary);
  }

  .execution-progress__item-content {
    line-height: 1.6;
    color: var(--ant-color-text);
    word-break: break-word;
    white-space: pre-wrap;
    max-height: calc(1.6em * 6); /* 5行高度 */
    overflow-y: auto;
  }

  .w-full {
    padding: 0 24px;
    width: 100%;
    display: flex;
    justify-content: flex-end;
  }

  .postpone-record-index {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: 4px;
    background-color: #f5222d;
    color: #fff;
    font-weight: 600;
  }
</style>
