<template>
  <BasicModal v-bind="$attrs" @register="registerModal" :title="modalTitle" width="900px" destroyOnClose @ok="handleOk">
    <BasicTable @register="registerTable" :rowSelection="rowSelection" />
  </BasicModal>
</template>

<script lang="ts" setup>
  import { computed } from 'vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  import { createAsyncComponent } from '@/utils/factory/createAsyncComponent';
  import { useListPage } from '@/hooks/system/useListPage';
  import { getSodList } from '../../sod/api';
  import { useI18n } from '@/hooks/web/useI18n';
  import type { FormSchema } from '@/components/Form';
  import type { BasicColumn } from '@/components/Table';
  import { message } from 'ant-design-vue';
  import { KcpStatus } from '../../kcp/enum';

  const BasicTable = createAsyncComponent(() => import('@/components/Table/src/BasicTable.vue'), {
    loading: true,
  });

  interface SodSelectRecord {
    id: string | number;
    name?: string;
    coding?: string;
  }

  const props = withDefaults(
    defineProps<{
      title?: string;
    }>(),
    {}
  );

  const emit = defineEmits<{
    (e: 'register', ...args: any[]): void;
    (e: 'on-select', record: SodSelectRecord): void;
  }>();

  const { t } = useI18n();

  const modalTitle = computed(() => props.title || t('main.index.选择SOD'));

  const columns: BasicColumn[] = [
    {
      title: t('main.index.SOD编号'),
      dataIndex: 'coding',
      align: 'center',
      width: 180,
      ellipsis: true,
    },
    {
      title: t('main.index.SOD名称'),
      dataIndex: 'name',
      align: 'center',
      width: 220,
      ellipsis: true,
    },
    {
      title: t('main.index.状态'),
      dataIndex: 'status_dictText',
      align: 'center',
      width: 120,
      ellipsis: true,
    },
    {
      title: t('main.index.创建时间'),
      dataIndex: 'createTime',
      align: 'center',
      width: 200,
      ellipsis: true,
    },
  ];

  const searchSchemas: FormSchema[] = [
    {
      field: 'coding',
      label: t('main.index.SOD编号'),
      component: 'Input',
      colProps: { span: 9 },
      componentProps: {
        placeholder: t('main.index.请输入'),
      },
    },
    {
      field: 'name',
      label: t('main.index.SOD名称'),
      component: 'Input',
      colProps: { span: 9 },
      componentProps: {
        placeholder: t('main.index.请输入'),
      },
    },
  ];

  const { tableContext } = useListPage({
    tableProps: {
      api: (params) => {
        const payload = { ...params };
        if (payload.coding === '') delete payload.coding;
        if (payload.name === '') delete payload.name;
        if (payload.status === '') delete payload.status;
        payload.status = KcpStatus.ENABLED;
        return getSodList(payload);
      },
      columns,
      showActionColumn: false,
      rowKey: 'id',
      rowSelection: {
        type: 'radio',
      },
      clickToRowSelect: true,
      formConfig: {
        schemas: searchSchemas,
        autoAdvancedCol: 2,
        labelAlign: 'right',
        labelWidth: '80px',
        actionColOptions: {
          span: 8,
        },
      },
      canResize: true,
      scroll: { y: 360 },
    },
  });

  const [registerTable, , { rowSelection, selectedRows, selectedRowKeys }] = tableContext;

  const [registerModal, { closeModal }] = useModalInner(() => {
    selectedRowKeys.value = [];
    selectedRows.value = [];
  });

  const handleOk = () => {
    if (!selectedRows.value.length) {
      message.warning(t('main.index.请选择'));
      return;
    }
    emit('on-select', selectedRows.value[0] as SodSelectRecord);
    closeModal();
  };
</script>
