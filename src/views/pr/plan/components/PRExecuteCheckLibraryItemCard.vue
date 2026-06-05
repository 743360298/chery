<template>
  <CsCard :title="t('main.pr.PR执行')">
    <div class="execute-card">
      <div class="table-wrapper">
        <BasicTable @register="registerTable" :dataSource="rows" :loading="false">
          <template #action="{ record }">
            <TableAction :actions="getTableAction(record)" :dropDownActions="getDropDownAction(record)" />
          </template>
        </BasicTable>
      </div>

      <div v-if="validationError" class="error-tip">{{ validationError }}</div>

      <div class="test-explain">
        <a-form ref="formRef" :model="formModel" layout="vertical">
          <CsFormItem
            :span="1"
            :label="t('main.pr.执行说明')"
            :prop="['testExplain']"
            :model-value="innerTestExplain"
            @update:modelValue="
              async (val) => {
                innerTestExplain = String(val || '');
                emitTestExplain();
                formModel.testExplain = innerTestExplain;
                // 当用户输入内容后，自动清除验证错误
                if (innerTestExplain.trim()) {
                  await clearTestExplainValidate();
                }
              }
            "
            form-type="textarea"
            :rows="3"
            :disabled-item="disabled"
            :placeholder="t('main.basic.请输入')"
            :rules="testExplainRules"
          />
        </a-form>
      </div>
    </div>
  </CsCard>
</template>

<script setup lang="ts">
  import { computed, ref, watch, nextTick, h } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  // @ts-ignore
  import CsCard from '@/components/CsCard/index.vue';
  // @ts-ignore
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  //import { getPopupContainer } from '@/utils';
  import type { FormInstance } from 'ant-design-vue';
  import type { Rule } from 'ant-design-vue/es/form';
  import microHelper from '@/utils/microHelper';

  import { useRoute } from 'vue-router';
  import { BasicTable, useTable, BasicColumn, TableAction, ActionItem } from '@/components/Table';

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
    checkDetail?: CheckDetail;
  }

  interface Props {
    dataSource?: CheckSub[];
    disabled?: boolean;
    testExplain?: string;
    modelValue?: any;
    validationError?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    dataSource: () => [],
    disabled: false,
    testExplain: '',
    modelValue: () => ({}),
    validationError: '',
  });

  const emit = defineEmits<{
    (e: 'update:dataSource', val: CheckSub[]): void;
    (e: 'update:testExplain', val: string): void;
  }>();

  const route = useRoute();
  const { t } = useI18n();

  const yesNoOptions = [
    { label: t('main.index.是'), value: 1 },
    { label: t('main.index.否'), value: 0 },
  ];

  const columns: BasicColumn[] = [
    {
      title: t('main.pr.序号'),
      dataIndex: 'index',
      key: 'index',
      align: 'center',
      ellipsis: true,
      width: 60,
      customRender: ({ index }) => index + 1,
    },
    {
      title: t('main.pr.检查点名称'),
      dataIndex: 'checkDetailName',
      key: 'checkDetailName',
      align: 'center',
      width: 200,
      ellipsis: true,
      customRender: ({ record }) => record.checkDetail?.name || '',
    },
    {
      title: t('main.pr.必查项标识'),
      dataIndex: 'checkDetailMandatory',
      key: 'checkDetailMandatory',
      align: 'center',
      width: 100,
      ellipsis: true,
      customRender: ({ record }) => (record.checkDetail?.mandatory === '1' ? t('layout.company.是') : t('layout.company.否')),
    },
    {
      title: t('main.pr.测试状态'),
      key: 'testStatus',
      align: 'center',
      width: 100,
      ellipsis: true,
      customRender: ({ record }) => {
        const hasExecute = record.isExecute !== undefined && record.isExecute !== null && record.isExecute !== '';
        const hasDoc = record.isHaveDoc !== undefined && record.isHaveDoc !== null && record.isHaveDoc !== '';
        const completed = hasExecute && hasDoc;
        const text = completed ? t('main.ct.已完成') : t('main.ct.待执行');
        return h('span', { class: ['red-text', { 'green-text': completed }] }, text);
      },
    },

    // {
    //   title: '检查程序',
    //   dataIndex: ['checkDetail', 'checkProgram'],
    //   key: 'checkProgram',
    //   align: 'left',
    //   width: 320,
    //   ellipsis: true,
    //   customRender: ({ record }) => record.checkDetail?.checkProgram || '',
    // },
    // {
    //   title: '备注',
    //   dataIndex: ['checkDetail', 'remark'],
    //   key: 'remark',
    //   align: 'left',
    //   width: 200,
    //   ellipsis: true,
    //   customRender: ({ record }) => record.checkDetail?.remark || '',
    // },
    {
      title: t('main.pr.是否执行'),
      dataIndex: 'isExecute',
      key: 'isExecute',
      align: 'center',
      width: 120,
      customRender: ({ record }) => {
        const option = yesNoOptions.find((opt) => opt.value === record.isExecute);
        return option ? option.label : '-';
      },
    },
    {
      title: t('main.pr.是否有对应文档'),
      dataIndex: 'isHaveDoc',
      key: 'isHaveDoc',
      align: 'center',
      width: 150,
      customRender: ({ record }) => {
        const option = yesNoOptions.find((opt) => opt.value === record.isHaveDoc);
        return option ? option.label : '-';
      },
    },
    {
      title: t('sys.btn.操作'),
      key: 'actions',
      align: 'center',
      width: 100,
      fixed: 'right',
      slots: { customRender: 'action' },
      flag: 'ACTION',
    },
  ];

  // 注册 BasicTable
  const [registerTable] = useTable({
    columns: columns,
    rowKey: (record) => record.id,
    bordered: true,
    pagination: false,
    useSearchForm: false,
    showTableSetting: false,
    showIndexColumn: false,
    immediate: false,
    canResize: false,
    size: 'small',
    scroll: { y: 400 },
  });

  // 操作构建器（与 RtUploadFile 方式一致）
  function buildActionList(record: any): ActionItem[] {
    const actions: ActionItem[] = [];
    const isViewOnly = Boolean(props.disabled);
    const label = isViewOnly ? t('main.pr.查看测试') : t('main.pr.执行测试');
    const targetType = isViewOnly ? 'detail' : 'edit';
    actions.push({
      label,
      onClick: () => {
        try {
          const procName = modelValue.value?.processName || '';
          const procPath = modelValue.value?.processId || '';
          const prId = modelValue.value?.id || (route.params?.id as string) || (route.query?.id as string) || '';
          microHelper.forcePush({
            name: 'PRExecuteTestsForm',
            params: { type: targetType, prId, checkSubId: record.id },
            query: {
              processName: procName,
              processPath: procPath,
              tab: modelValue.value?.coding + (isViewOnly ? t('main.pr.查看测试') : t('main.pr.执行测试')),
              unitCode: modelValue.value?.unitId || modelValue.value?.companyName || modelValue.value?.countryName || modelValue.value?.regionName,
            },
          });
        } catch (err) {
          // ignore
        }
      },
    });
    return actions;
  }

  function splitActions(actions: ActionItem[]) {
    if (!actions || actions.length <= 3) {
      return { actions: actions || [], dropDownActions: [] as ActionItem[] };
    }
    return { actions: actions.slice(0, 1), dropDownActions: actions.slice(1) };
  }

  function getTableAction(record: any) {
    return splitActions(buildActionList(record)).actions;
  }

  function getDropDownAction(record: any) {
    return splitActions(buildActionList(record)).dropDownActions;
  }

  // 本地行数据
  const rows = ref<CheckSub[]>([]);

  // 父组件可能通过 :model-value 传入 formState
  const modelValue = computed(() => props.modelValue || {});

  // 同步数据到本地 rows
  const syncRows = (val: CheckSub[] | undefined) => {
    if (val && Array.isArray(val) && val.length > 0) {
      rows.value = val.map((item) => ({
        ...item,
        // preserve backend value (do not default to 1) so undefined stays undefined for accurate echo
        isExecute: item.isExecute,
        isHaveDoc: item.isHaveDoc,
      }));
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

  // emitUpdate intentionally omitted (not used)

  const innerTestExplain = ref(props.testExplain || '');
  const formModel = ref({ testExplain: innerTestExplain.value });
  const formRef = ref<FormInstance>();

  const testExplainRules = computed<Rule[]>(() => [{ required: !props.disabled, message: t('main.pr.请输入执行说明'), trigger: ['change', 'blur'] }]);

  watch(
    () => props.testExplain,
    (val) => {
      innerTestExplain.value = val || '';
      formModel.value.testExplain = innerTestExplain.value;
    },
    { immediate: true }
  );

  const emitTestExplain = () => {
    emit('update:testExplain', innerTestExplain.value);
  };

  // 清除测试说明字段的验证错误
  const clearTestExplainValidate = async () => {
    await nextTick();
    try {
      if (formRef.value) {
        (formRef.value as any).clearValidate(['testExplain']);
      }
    } catch (error) {
      // 忽略错误
    }
  };

  const validateTestExplain = async () => {
    try {
      await (formRef.value?.validate?.() ?? Promise.resolve());
      return true;
    } catch {
      return false;
    }
  };

  // 检查所有检查项是否都已完成（有执行状态且有文档）
  const allItemsCompleted = computed(() => {
    if (!rows.value || rows.value.length === 0) return true;
    return rows.value.every((record) => {
      const hasExecute = record.isExecute !== undefined && record.isExecute !== null && record.isExecute !== '';
      const hasDoc = record.isHaveDoc !== undefined && record.isHaveDoc !== null && record.isHaveDoc !== '';
      return hasExecute && hasDoc;
    });
  });

  // 验证所有检查项是否已完成
  const validateAllItemsCompleted = () => {
    if (allItemsCompleted.value) {
      return true;
    }
    return false;
  };

  defineExpose({ validateTestExplain, validateAllItemsCompleted });
</script>

<style scoped lang="less">
  .execute-card {
    display: flex;
    flex-direction: column;
    gap: 16px;

    // .table-wrapper {
    //   // max-height: 400px;
    //   // overflow: auto;
    // }

    .test-explain {
      display: flex;
      flex-direction: column;
      gap: 8px;

      .label {
        font-weight: 600;
      }
    }

    .error-tip {
      margin-top: 8px;
      color: #ff4d4f;
      font-size: 14px;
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

  .red-text {
    color: red;
  }

  .green-text {
    color: green;
  }
</style>
