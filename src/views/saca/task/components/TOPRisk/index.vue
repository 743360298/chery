<template>
  <a-layout-content class="bg-white m-16px min-h-280px flex justify-between">
    <TreeMainBody v-model="tableSearchMainBody" class="w-20%" />

    <BasicTable @register="registerTable" @row-dbClick="rowDbClick" :rowSelection="rowSelection" class="w-80% top-risk-page">
      <template #tableTitle> </template>

      <template #action="{ record }">
        <TableAction :actions="getActionsByRecord(record)" />
      </template>

      <template v-slot:bodyCell="{ column, record }">
        <template v-if="column.dataIndex === 'riskWarningLevel_dictText'">
          <Tag :color="getRiskWarningLevelColer(record)" style="padding: 0 15px">
            {{ record.riskWarningLevel_dictText }}
          </Tag>
        </template>
        <template v-if="column.dataIndex === 'topAttentType_dictText'">
          <Tag :color="getTopAttent(record)" style="padding: 0 15px">
            {{ record.topAttentType_dictText }}
          </Tag>
        </template>
      </template>
    </BasicTable>
  </a-layout-content>
</template>

<script lang="ts" setup name="InventoryList">
  import { watchDebounced } from '@vueuse/core';
  import { useI18n } from '@/hooks/web/useI18n';
  import { useRouter } from 'vue-router';
  import { BasicTable, TableAction } from '@/components/Table';
  import { useListPage } from '@/hooks/system/useListPage';
  import { fetchTableList, deleteRecord, Api } from './api';
  import { useColumns, searchSchemas } from './data';
  import type { ItemType, searchParams } from './type';
  import { message } from 'ant-design-vue';
  import { onActivated, ref, watch, computed, nextTick } from 'vue';
  import type { PropType } from 'vue';
  import TreeMainBody from './TreeMainBody.vue';
  import microHelper from '@/utils/microHelper';
  import { Tag } from 'ant-design-vue';

  defineOptions({
    name: 'InventoryList',
  });

  const props = defineProps({
    title: {
      type: String,
      default: '',
    },
    modelValue: {
      type: Array as PropType<ItemType[]>,
      default: () => [],
    },
    defaultSelectedKeys: {
      type: Array as PropType<ItemType[]>,
      default: () => [],
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    disabledDefault: {
      type: Boolean,
      default: false,
    },
    multiple: {
      type: Boolean,
      default: true,
    },
    maxLength: {
      type: Number,
      default: Infinity,
    },
  });

  const { t } = useI18n();
  const router = useRouter();

  const getActionsByRecord = (record: ItemType) => {
    return [
      {
        auth: 'risk:inventory:detail',
        label: t('main.index.查看'),
        onClick: () => {
          microHelper.forcePush({
            name: 'InventoryForm',
            params: { type: 'detail', id: record.id },
            query: { tab: `${t('main.index.风险清单库')}-${t('main.index.详情')}` },
          });
        },
      },
      {
        auth: 'risk:inventory:edit',
        label: t('main.index.编辑'),
        onClick: () => {
          microHelper.forcePush({
            name: 'InventoryForm',
            params: {
              type: 'edit',
              id: record.id,
            },
            query: { tab: `${t('main.index.风险清单库')}-${t('main.index.编辑')}` },
          });
        },
      },
      {
        auth: 'risk:inventory:del',
        label: t('sys.btn.删除'),
        popConfirm: {
          title: t('sys.form.确定删除吗?'),
          confirm: async () => {
            try {
              await deleteRecord(record.id);
              message.success(t('sys.form.删除成功'));
              reload({ page: 1 });
            } catch {}
          },
          placement: 'topLeft',
        },
      },
    ];
  };

  const tableSearchMainBody = ref<string[]>([]);

  const isMultiple = computed(() => {
    return props.multiple ? 'checkbox' : 'radio';
  });

  watchDebounced(
    tableSearchMainBody,
    () => {
      reload({ page: 1 });
    },
    {
      debounce: 100,
      immediate: true, // ✅ 初始化时也执行一次
    }
  );

  const columns = useColumns(router);

  const { onExportXls, tableContext, onImportXls } = useListPage({
    tableProps: {
      api: (tableQueryParams: Partial<searchParams>) =>
        fetchTableList(
          formatSearchParams({
            ...tableQueryParams,
            mainBody: tableSearchMainBody.value[0],
          })
        ),
      columns,
      rowKey: 'id',
      showIndexColumn: true,
      immediate: false,
      minHeight: 200,
      maxHeight: 400,
      formConfig: {
        schemas: searchSchemas,
        labelWidth: 120,
        autoAdvancedCol: 2,
      },
      showActionColumn: false,
      actionColumn: {
        width: 160,
        fixed: 'right',
        title: t('layout.company.操作'),
        align: 'center',
      },
      rowSelection: {
        fixed: 'left',
        type: isMultiple.value,
        getCheckboxProps: (record) => {
          const isSelected = selectedRowKeys.value.includes(record.id);
          const isMaxSelected = selectedRowKeys.value.length >= props.maxLength && !isSelected;
          return {
            disabled: props.disabledDefault ? props.defaultSelectedKeys?.includes(record.id) : isMaxSelected,
          };
        },
        // 添加默认选中配置
        selectedRowKeys: Array.isArray(props.defaultSelectedKeys) ? props.defaultSelectedKeys : [props.defaultSelectedKeys],
      },
    },
    exportConfig: {
      url: Api.exportExcel,
      name: '',
      params: async () =>
        formatSearchParams({
          ...(await getForm().getFieldsValue()),
          mainBody: tableSearchMainBody.value[0],
        }),
    },
    importConfig: {
      url: Api.importExcel,
      success: () => message.success('导入成功'),
    },
  });

  const [registerTable, { reload, getForm, getHeight }, { selectedRows, rowSelection, selectedRowKeys }] = tableContext;

  const emit = defineEmits(['update:modelValue', 'row-dbClick']);

  watch(
    selectedRows,
    (val) => {
      if (props.maxLength < Infinity && val.length > props.maxLength) {
        const limitedVal = val.slice(0, props.maxLength);
        emit('update:modelValue', limitedVal);
        message.warning(t('main.saca.最多只能选择n条记录', { n: props.maxLength }));
        return;
      }
      emit('update:modelValue', val);
    },
    { deep: true }
  );

  watch(
    () => props.modelValue,
    (val) => {
      const list = Array.isArray(val) ? val : [];
      const ids = list.map((item: any) => item.id || item.riskId);
      selectedRowKeys.value = ids;
    },
    { immediate: true, deep: true }
  );

  const rowDbClick = async (data) => {
    await nextTick();
    emit('row-dbClick', [data]);
  };

  const getRiskWarningLevelColer = (record) => {
    switch (record.riskWarningLevel) {
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
        return 'success';
      default:
        return 'default';
    }
  };

  const getTopAttent = (record) => {
    switch (record.topAttentType) {
      case 'annual':
        return 'warning';
      case 'region':
        return 'processing';
      case 'role':
        return 'success';
      default:
        return 'default';
    }
  };

  onActivated(() => reload({ page: 1 }));
</script>

<script lang="ts">
  export const formatSearchParams = (searchParams: Partial<searchParams>) => {
    const [code1, code2, code3] = searchParams.level123Code?.split(',') ?? [];
    searchParams.level1Code = code1;
    searchParams.level2Code = code2;
    searchParams.level3Code = code3;

    const [createTimeStart, createTimeEnd] = searchParams.createTimeStartEnd?.split(',') || [];
    if (createTimeStart && createTimeEnd) {
      searchParams.createTimeStart = createTimeStart;
      searchParams.createTimeEnd = createTimeEnd;
      delete searchParams.createTimeStartEnd;
    }

    const [updateTimeStart, updateTimeEnd] = searchParams.updateTimeStartEnd?.split(',') || [];
    if (updateTimeStart && updateTimeEnd) {
      searchParams.updateTimeStart = updateTimeStart;
      searchParams.updateTimeEnd = updateTimeEnd;
      delete searchParams.updateTimeStartEnd;
    }

    const arr = searchParams.mainBody?.split(',');
    if (arr?.length) {
      searchParams.mainBody = arr.pop();
    }

    return searchParams;
  };
</script>

<style lang="less">
  .top-risk-page {
    padding: 0;
  }
</style>
