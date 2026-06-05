<template>
  <div>
    <BasicTable @register="registerTable" :rowSelection="rowSelection">
      <template #tableTitle>
        <a-button type="primary" preIcon="ant-design:plus-outlined" @click="handleAdd">{{ t('sys.btn.新增') }}</a-button>
        <a-button type="primary" preIcon="ant-design:export-outlined" @click="onExportXls"> {{ t('sys.btn.导出') }}</a-button>
        <j-upload-button type="primary" preIcon="ant-design:import-outlined" @click="onImportXls">{{ t('sys.btn.导入') }}</j-upload-button>
        <a-dropdown v-if="selectedRowKeys.length > 0">
          <template #overlay>
            <a-menu>
              <a-menu-item key="1" @click="batchHandleDelete">
                <Icon icon="ant-design:delete-outlined"></Icon>
                {{ t('sys.btn.删除') }}
              </a-menu-item>
            </a-menu>
          </template>
          <a-button
            >{{ t('sys.btn.批量操作') }}
            <Icon icon="ant-design:down-outlined"></Icon>
          </a-button>
        </a-dropdown>
      </template>
      <template #action="{ record }">
        <TableAction :actions="getActions(record)" />
      </template>
    </BasicTable>
    <PositionModal @register="registerModal" @success="reload" />
  </div>
</template>
<script lang="ts" name="system-position" setup>
  import { ref } from 'vue';
  import { BasicTable, TableAction } from '@/components/Table';
  import { useModal } from '@/components/Modal';
  import { getPositionList, deletePosition, batchDeletePosition, customUpload, getExportUrl, getImportUrl } from './position.api';
  import { usePositionConfig } from './position.data';
  import PositionModal from './PositionModal.vue';
  import { useMessage } from '@/hooks/web/useMessage';
  import { useListPage } from '@/hooks/system/useListPage';
  import { useI18n } from '@/hooks/web/useI18n';
  
  const { t } = useI18n();
  const { createMessage } = useMessage();
  const [registerModal, { openModal }] = useModal();
  const { columns, searchFormSchema } = usePositionConfig();

  // 列表页面公共参数、方法
  const { prefixCls, onExportXls, onImportXls, tableContext } = useListPage({
    designScope: 'position-template',
    tableProps: {
      title: t('layout.position.职务列表'),
      api: getPositionList,
      columns: columns,
      formConfig: {
        schemas: searchFormSchema,
      },
      actionColumn: {
        width: 180,
        fixed: 'right',
        title: t('sys.btn.操作'),
      },
      showIndexColumn: true,
    },
    exportConfig: {
      name: t('layout.position.职务列表'),
      url: getExportUrl,
    },
    importConfig: {
      url: getImportUrl,
    },
  });

  const [registerTable, { reload }, { rowSelection, selectedRowKeys }] = tableContext;

  /**
   * 操作列定义
   * @param record
   */
  function getActions(record) {
    return [
      {
        label: t('sys.btn.编辑'),
        onClick: handleEdit.bind(null, record),
      },
      {
        label: t('sys.btn.删除'),
        popConfirm: {
          title: t('sys.form.是否确认删除'),
          confirm: handleDelete.bind(null, record),
        },
      },
    ];
  }

  /**
   * 新增事件
   */
  function handleAdd() {
    openModal(true, {
      isUpdate: false,
    });
  }

  /**
   * 编辑事件
   */
  function handleEdit(record) {
    openModal(true, {
      record,
      isUpdate: true,
    });
  }

  /**
   * 删除事件
   */
  async function handleDelete(record) {
    await deletePosition({ id: record.id }, reload);
  }

  /**
   * 批量删除事件
   */
  async function batchHandleDelete() {
    await batchDeletePosition({ ids: selectedRowKeys.value }, () => {

      selectedRowKeys.value = [];
      reload();

    });
  }
</script>
