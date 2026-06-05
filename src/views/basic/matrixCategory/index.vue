<!-- Matrix Category 列表 -->
<template>
  <a-layout class="p-[16px]">
    <a-layout-content class="bg-white m-0 min-h-[280px]">
      <BasicTable @register="registerTable" :rowSelection="layout === 'modal' ? rowSelection : null">
        <template #categoryCode="{ record }">
          <span :title="record?.categoryCode || ''" class="cursor-pointer text-blue-500 hover:text-blue-600" @click.stop="handleDetail(record)">
            {{ record?.categoryCode || '' }}
          </span>
        </template>
        <template #tableTitle>
          <a-button type="primary" v-if="layout !== 'modal'" preIcon="ant-design:plus-outlined" @click="handleAdd">{{ t('sys.btn.新增') }}</a-button>
        </template>
        <template #action="{ record }">
          <TableAction v-bind="getTableActions(record)" />
        </template>
        <template v-slot:bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'categoryCode'">
            <a-button type="link" @click="handleDetail(record)" style="padding: 0" :title="record.categoryCode">{{ record.categoryCode }}</a-button>
          </template>
        </template>
      </BasicTable>
    </a-layout-content>
  </a-layout>
</template>

<script lang="ts" name="MatrixCategory" setup>
  import { useI18n } from '@/hooks/web/useI18n';
  import { useRouter } from 'vue-router';
  import { BasicTable, TableAction } from '@/components/Table';
  import { useListPage } from '@/hooks/system/useListPage';
  import { deleteMatrixCategory, getMatrixCategoryList } from './api';
  import { matrixCategoryColumns, matrixCategorySearchSchemas } from './data';
  import { defineProps, withDefaults, nextTick, watch, onActivated } from 'vue';
  import microHelper from '/@/utils/microHelper';
  import { useEventBusListener } from '@/hooks/web/useEventBusListener';

  interface Props {
    layout?: string;
    /** 默认选中的行key */
    defaultSelectedKeys?: string[] | string;
  }
  const props = withDefaults(defineProps<Props>(), {
    layout: '',
    defaultSelectedKeys: () => [],
  });

  const { t } = useI18n();
  const router = useRouter();
  const isModal = props.layout === 'modal';

  const { tableContext } = useListPage({
    tableProps: {
      title: t('main.index.内控矩阵分类'),
      api: (params) => getMatrixCategoryList(params),
      columns: matrixCategoryColumns,
      canResize: true,
      rowKey: 'categoryName',
      showTableSetting: !isModal,
      showActionColumn: !isModal,
      actionColumn: {
        width: 120,
        title: t('layout.company.操作'),
        align: 'center',
        fixed: 'right',
      },
      formConfig: {
        schemas: matrixCategorySearchSchemas,
        autoAdvancedCol: 2,
        labelAlign: 'left',
        labelWidth: 'auto',
        rowProps: { gutter: 30 },
      },
      rowSelection: {
        getCheckboxProps: (record) => ({
          disabled: record.kcpEnableCount === 0,
        }),
        // 添加默认选中配置
        selectedRowKeys: Array.isArray(props.defaultSelectedKeys) ? props.defaultSelectedKeys : [props.defaultSelectedKeys],
      },
    },
  });

  const [registerTable, { reload }, { rowSelection, selectedRowKeys }] = tableContext;

  const emit = defineEmits(['jump']);

  // 监听默认选中值变化
  watch(
    () => props.defaultSelectedKeys,
    (newVal) => {
      if (newVal) {
        const keys = Array.isArray(newVal) ? newVal : [newVal];
        // 更新表格选中状态
        rowSelection.selectedRowKeys = keys;
      }
    },
    { immediate: true }
  );

  const handleAdd = () => {
    microHelper.forcePush({
      name: 'MatrixCategoryForm',
      params: { type: 'add' },
      query: { tab: `${t('main.index.内控矩阵分类')}-${t('sys.btn.新增')}` },
    });
  };

  const handleEdit = (record) => {
    microHelper.forcePush({
      name: 'MatrixCategoryForm',
      params: { type: 'edit', id: record.id },
      query: { tab: `${t('main.index.内控矩阵分类')}-${t('main.index.编辑')}` },
    });
  };

  const handleDetail = (record) => {
    microHelper.forcePush({
      name: 'MatrixCategoryForm',
      params: { type: 'detail', id: record.id },
      query: { tab: `${t('main.index.内控矩阵分类')}-${t('main.index.查看')}` },
    });
    emit('jump');
  };

  const handleDelete = async (record) => {
    try {
      await deleteMatrixCategory({ id: record.id });
      reload();
    } catch (error) {
      // 错误已由接口统一处理
    }
  };

  const buildActionList = (record) => {
    const actions: any[] = [];

    actions.push({
      label: t('sys.btn.编辑'),
      onClick: () => handleEdit(record),
    });

    actions.push({
      label: t('sys.btn.删除'),
      popConfirm: {
        title: t('main.index.确认删除'),
        confirm: () => handleDelete(record),
        placement: 'topLeft',
      },
    });

    return actions;
  };

  const splitActions = (actions: any[]) => {
    if (actions.length <= 2) {
      return {
        actions,
        dropDownActions: [],
      };
    }
    return {
      actions: actions.slice(0, 1),
      dropDownActions: actions.slice(1),
    };
  };

  const getTableActions = (record) => {
    const allActions = buildActionList(record);
    return splitActions(allActions);
  };

  const setSelectedRows = async () => {
    await nextTick();
    return rowSelection.selectedRows;
  };

  defineExpose({
    setSelectedRows,
  });

  useEventBusListener('reloadPage', reload);
</script>

<style scoped></style>
