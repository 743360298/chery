<template>
  <CsCard :title="t('main.pr.BC复核')">
    <div class="bc-review-card">
      <div class="table-wrapper">
        <BasicTable @register="registerTable" :dataSource="rows" :loading="false" />
      </div>

      <!-- 复核结果列表 -->
      <div v-if="reviewResultList && reviewResultList.length > 0" class="review-result-section">
        <div class="section-title">{{ t('main.pr.复核记录') }}</div>
        <div v-for="(item, index) in displayReviewResults" :key="item.id || index" class="review-result-item">
          <a-row :gutter="24">
            <CsFormItem
              :span="3"
              :label="t('main.pr.是否驳回')"
              label-align="left"
              :is-txt="true"
              :model-value="item.isPass === false ? t('main.basic.是') : t('main.basic.否')"
              disabled-item
            />
            <CsFormItem
              :span="3"
              :label="t('main.pr.复核人')"
              label-align="left"
              :is-txt="true"
              :model-value="item.reviewPerson || '-'"
              disabled-item
            />
            <CsFormItem
              :span="3"
              :label="t('main.pr.复核时间')"
              label-align="left"
              :is-txt="true"
              :model-value="item.reviewTime || '-'"
              disabled-item
            />
          </a-row>
          <a-row :gutter="24" v-if="item.rejectReason">
            <CsFormItem :span="1" :label="t('main.pr.驳回原因')" label-align="left" :is-txt="true" :model-value="item.rejectReason" disabled-item />
          </a-row>
        </div>
      </div>

      <!-- 异常解释（对驳回内容的解释） -->
      <div v-if="showExceptionExplain" class="exception-explain-section">
        <a-form ref="exceptionFormRef" :model="exceptionFormModel" layout="vertical">
          <a-row :gutter="16">
            <CsFormItem
              :span="1"
              :label="t('main.pr.异常解释')"
              prop="exceptionExplain"
              v-model="exceptionFormModel.exceptionExplain"
              form-type="textarea"
              :rows="4"
              :maxlength="500"
              :disabled-item="props.disabled"
              :placeholder="t('main.pr.请输入异常解释')"
              :rules="exceptionExplainRules"
              @update:modelValue="emitExceptionExplain"
            />
          </a-row>
        </a-form>
      </div>
    </div>
  </CsCard>
</template>

<script setup lang="ts">
  import { computed, reactive, ref, watch, nextTick, provide, h } from 'vue';
  // @ts-ignore
  import CsCard from '@/components/CsCard/index.vue';
  // @ts-ignore
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import { BasicTable, useTable } from '@/components/Table';
  import type { BasicColumn } from '@/components/Table';
  import { type FormInstance, Tooltip } from 'ant-design-vue';
  import type { Rule } from 'ant-design-vue/es/form';
  import { useI18n } from '@/hooks/web/useI18n';

  interface CheckDetail {
    name?: string;
    mandatory?: string;
    checkProgram?: string;
    remark?: string;
  }

  interface CheckSub {
    id?: string | number;
    isExecute?: number | string;
    isHaveDoc?: number | string;
    isReview?: number | string;
    reviewRemark?: string;
    checkDetail?: CheckDetail;
  }

  interface ReviewResult {
    id?: string | number;
    createBy?: string;
    createTime?: string;
    updateBy?: string;
    updateTime?: string;
    sysOrgCode?: string;
    delFlag?: number;
    isPass?: boolean;
    reviewPerson?: string;
    reviewTime?: string;
    rejectReason?: string;
    exceptionExplain?: string;
    reviewCount?: number;
    prId?: string | number;
    prCheckSubId?: string | number;
  }

  interface Props {
    dataSource?: CheckSub[];
    reviewResult?: ReviewResult[];
    disabled?: boolean;
    isCompleted?: string | number | boolean;
    rejectCount?: number;
  }

  const props = withDefaults(defineProps<Props>(), {
    dataSource: () => [],
    reviewResult: () => [],
    disabled: false,
    isCompleted: '',
    rejectCount: 0,
  });

  const { t } = useI18n();

  const emit = defineEmits<{
    (e: 'update:reviewResult', val: ReviewResult[]): void;
  }>();

  // 将数字值转换为文本显示
  const getYesNoText = (value: number | string | undefined): string => {
    if (value === undefined || value === null || value === '') return '-';
    const numValue = Number(value);
    return numValue === 1 ? t('main.basic.是') : numValue === 0 ? t('main.basic.否') : '-';
  };

  // 将复核状态转换为文本显示
  const getReviewText = (value: number | string | undefined): string => {
    if (value === undefined || value === null || value === '') return '-';
    const numValue = Number(value);
    return numValue === 0 ? t('main.pr.通过') : numValue === 1 ? t('main.pr.不通过') : '-';
  };

  // 表格列配置（使用 BasicColumn 类型）
  const tableColumns: BasicColumn[] = [
    {
      title: t('main.basic.序号'),
      dataIndex: 'index',
      key: 'index',
      align: 'center',
      width: 80,
      customRender: ({ index }) => index + 1,
    },
    {
      title: t('main.pr.检查点名称'),
      dataIndex: 'name',
      key: 'name',
      align: 'center',
      width: 200,
      ellipsis: true,
      customRender: ({ record }) => record.checkDetail?.name || '',
    },
    {
      title: t('main.pr.必查项标识'),
      dataIndex: 'mandatory',
      key: 'mandatory',
      align: 'center',
      width: 120,
      customRender: ({ record }) => (record.checkDetail?.mandatory === '1' ? t('main.basic.是') : t('main.basic.否')),
    },
    {
      title: t('main.pr.检查程序'),
      dataIndex: 'checkProgram',
      key: 'checkProgram',
      align: 'left',
      width: 300,
      ellipsis: true,
      customRender: ({ record }) => record.checkDetail?.checkProgram || '',
    },
    {
      title: t('main.basic.说明'),
      dataIndex: 'remark',
      key: 'remark',
      align: 'left',
      width: 200,
      ellipsis: true,
      customRender: ({ record }) => record.checkDetail?.remark || '',
    },
    {
      title: t('main.pr.是否执行'),
      dataIndex: 'isExecute',
      key: 'isExecute',
      align: 'center',
      width: 120,
      customRender: ({ record }) => getYesNoText(record.isExecute),
    },
    {
      title: t('main.pr.是否有对应文档'),
      dataIndex: 'isHaveDoc',
      key: 'isHaveDoc',
      align: 'center',
      width: 150,
      customRender: ({ record }) => getYesNoText(record.isHaveDoc),
    },
    {
      title: t('main.pr.是否复核'),
      dataIndex: 'isReview',
      key: 'isReview',
      align: 'center',
      width: 120,
      customRender: ({ record }) => getReviewText(record.isReview),
    },
    {
      title: t('main.pr.复核说明'),
      dataIndex: 'reviewRemark',
      key: 'reviewRemark',
      align: 'left',
      width: 200,
      ellipsis: true,
      customRender: ({ record }) => record.reviewRemark || '-',
    },
  ];

  // 注册 BasicTable
  const [registerTable] = useTable({
    columns: tableColumns,
    rowKey: 'id',
    bordered: true,
    pagination: false,
    useSearchForm: false,
    showTableSetting: false,
    showIndexColumn: false,
    immediate: false,
    canResize: false,
    scroll: { y: 400 },
  });

  // 本地行数据
  const rows = ref<CheckSub[]>([]);

  // 复核结果列表
  const reviewResultList = computed(() => props.reviewResult || []);
  // 保留 isRejected 计算属性用于未来扩展（当前实现基于 rejectCount）
  const isRejected = computed(() => {
    const v = props.isCompleted;
    if (v === '' || v === undefined || v === null) return false;
    if (typeof v === 'boolean') return v === false;
    const n = Number(v);
    return n === 0;
  });
  const displayReviewResults = computed(() => {
    const list = reviewResultList.value || [];
    if (!list.length) return [];
    // 如果父级传入 rejectCount > 0，说明存在历史驳回记录，展示历史的第一条（最初的驳回）
    const rc = Number(props.rejectCount || 0);
    if (rc <= 0) return [];
    const idx = rc - 1;
    if (idx >= 0 && idx < list.length) {
      return [list[idx]];
    }
    // 如果索引超出范围，返回最后一条作为兜底
    return [list[list.length - 1]];
  });

  // 是否存在驳回记录（异常解释只针对驳回）
  const hasRejectRecord = computed(() => {
    const list = reviewResultList.value || [];
    return list.some((it) => it?.isPass === false);
  });

  const showExceptionExplain = computed(() => {
    const currentExplain = (reviewResultList.value?.[0] as any)?.exceptionExplain || '';
    return hasRejectRecord.value || !!String(currentExplain).trim();
  });

  // 异常解释表单
  const exceptionFormRef = ref<FormInstance>();
  // 提供给 CsFormItem，用于 clearValidate 等
  provide('ruleFormRef', exceptionFormRef);
  const exceptionFormModel = reactive<{ exceptionExplain: string }>({ exceptionExplain: '' });

  watch(
    () => (reviewResultList.value?.[0] as any)?.exceptionExplain,
    (val) => {
      exceptionFormModel.exceptionExplain = String(val || '');
    },
    { immediate: true }
  );

  const exceptionExplainRules = computed<Rule[]>(() => [
    {
      required: !props.disabled && hasRejectRecord.value,
      message: t('main.pr.请输入异常解释'),
      trigger: ['change', 'blur'],
    },
  ]);

  const emitExceptionExplain = async () => {
    // 有值时立即清除该字段的校验错误，避免必须失去焦点才更新提示
    if (exceptionFormModel.exceptionExplain.trim()) {
      await nextTick();
      exceptionFormRef.value?.clearValidate?.(['exceptionExplain'] as any);
    }
    // 写回 reviewResult[0].exceptionExplain
    let updated = [...(props.reviewResult || [])];
    if (updated.length === 0) {
      updated = [{ exceptionExplain: exceptionFormModel.exceptionExplain } as any];
    } else {
      updated[0] = { ...(updated[0] as any), exceptionExplain: exceptionFormModel.exceptionExplain } as any;
    }
    emit('update:reviewResult', updated);
  };

  const validateExceptionExplain = async () => {
    if (!hasRejectRecord.value || props.disabled) return true;
    try {
      await nextTick();
      await exceptionFormRef.value?.validateFields?.(['exceptionExplain'] as any);
      return true;
    } catch {
      return false;
    }
  };

  // 同步数据到本地 rows（只读，不需要处理默认值）
  const syncRows = (val: CheckSub[] | undefined) => {
    if (val && Array.isArray(val) && val.length > 0) {
      rows.value = val;
    } else {
      rows.value = [];
    }
  };

  watch(
    () => props.dataSource,
    (val) => {
      syncRows(val);
    },
    { immediate: true, deep: true }
  );

  defineExpose({
    validateExceptionExplain,
  });
</script>

<style scoped lang="less">
  .bc-review-card {
    display: flex;
    flex-direction: column;
    gap: 16px;

    .table-wrapper {
      // max-height: 400px;
      // overflow: auto;

      // BasicTable 滚动配置
      :deep(.ant-table-body) {
        max-height: 400px;
        overflow-y: auto;
      }
    }

    .review-result-section {
      margin-top: 16px;
      padding: 16px;
      //background-color: #fafafa;
      border-radius: 4px;

      .section-title {
        font-weight: 600;
        margin-bottom: 12px;
        font-size: 14px;
      }

      .review-result-item {
        padding: 12px;
        //background-color: #fff;
        border-radius: 4px;
        margin-bottom: 12px;

        &:last-child {
          margin-bottom: 0;
        }

        .result-line {
          display: flex;
          align-items: center;
          flex-wrap: nowrap;
          min-height: 24px;
        }

        .result-line-reject {
          align-items: flex-start;
        }

        .result-label {
          font-weight: 500;
          color: #666;
          font-size: 13px;
          margin-right: 4px;
          white-space: nowrap;
        }

        .result-value {
          color: #333;
          font-size: 14px;
          word-break: break-all;
        }
      }
    }

    .exception-explain-section {
      padding: 16px;
      border-radius: 4px;
    }

    :deep(.ant-form-item-label) {
      text-align: left !important;
    }
  }
</style>

<style lang="less">
  .table-cell-ellipsis {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-overflow: ellipsis;
    word-break: break-word;
    white-space: pre-wrap;
    width: 100%;
  }
</style>
