<template>
  <div>
    <!--引用表格-->
    <BasicTable @register="registerTable" :rowSelection="rowSelection">
      <!--插槽:table标题-->
      <template #tableTitle>
        <a-button type="primary" @click="handleAdd" preIcon="ant-design:plus-outlined">
          {{ t('sys.btn.新增') }}
        </a-button>
<!--        <a-button type="primary" preIcon="ant-design:export-outlined" @click="onExportXls">-->
<!--          导出-->
<!--        </a-button>-->
<!--        <j-upload-button type="primary" preIcon="ant-design:import-outlined" @click="onImportXls">-->
<!--          导入-->
<!--        </j-upload-button>-->
        <a-dropdown v-if="selectedRowKeys.length > 0">
          <template #overlay>
            <a-menu>
              <a-menu-item key="1" @click="batchHandleDelete">
                <Icon icon="ant-design:delete-outlined"></Icon>
                {{ t('sys.btn.删除') }}
              </a-menu-item>
            </a-menu>
          </template>
          <a-button>
            {{ t('sys.btn.批量操作') }}
            <Icon icon="mdi:chevron-down"></Icon>
          </a-button>
        </a-dropdown>
      </template>
      <!--操作栏-->
      <template #action="{ record }">
        <TableAction
          :actions="getTableAction(record)"
          :dropDownActions="getDropDownAction(record)"
        />
      </template>
    </BasicTable>

    <!-- 表单区域 -->
    <SysTableWhiteListModal @register="registerModal" @success="handleSuccess"/>
  </div>
</template>

<script lang="ts" name="ahh-sysTableWhiteList" setup>
import {BasicTable, TableAction} from '@/components/Table';
import {useModal} from '@/components/Modal';
import {useListPage} from '@/hooks/system/useListPage'
import SysTableWhiteListModal from './modules/SysTableWhiteListModal.vue'
import {useTableWhiteListConfig} from './SysTableWhiteList.data';
import {batchDelete, deleteOne, getExportUrl, getImportUrl, list} from './SysTableWhiteList.api';
import { useI18n } from '@/hooks/web/useI18n';

const { t } = useI18n();
const { columns, searchFormSchema } = useTableWhiteListConfig();
//注册model
const [registerModal, {openModal}] = useModal();
//注册table数据
const {prefixCls, tableContext, onExportXls, onImportXls} = useListPage({
  tableProps: {
    title: t('layout.tableWhiteList.系统表白名单'),
    api: list,
    columns,
    canResize: false,
    formConfig: {
      labelWidth: 120,
      schemas: searchFormSchema,
      autoSubmitOnEnter: true,
      showAdvancedButton: true,
    },
    actionColumn: {
      width: 120,
      fixed: 'right',
      title: t('sys.btn.操作'),
    },
  },
  exportConfig: {
    name: t('layout.tableWhiteList.系统表白名单'),
    url: getExportUrl,
  },
  importConfig: {
    url: getImportUrl
  },
})

const [registerTable, {reload}, {rowSelection, selectedRowKeys}] = tableContext

/**
 * 新增事件
 */
function handleAdd() {
  openModal(true, {
    isUpdate: false,
    showFooter: true,
  });
}

/**
 * 编辑事件
 */
function handleEdit(record: Recordable) {
  openModal(true, {
    record,
    isUpdate: true,
    showFooter: true,
  });
}

/**
 * 详情
 */
function handleDetail(record: Recordable) {
  openModal(true, {
    record,
    isUpdate: true,
    showFooter: false,
  });
}

/**
 * 删除事件
 */
async function handleDelete(record) {
  await deleteOne({id: record.id}, reload);
}

/**
 * 批量删除事件
 */
async function batchHandleDelete() {
  await batchDelete({ids: selectedRowKeys.value}, reload);
}

/**
 * 成功回调
 */
function handleSuccess({isUpdate, values}) {
  reload();
}

/**
 * 操作栏
 */
function getTableAction(record) {
  return [
    {
      label: t('sys.btn.编辑'),
      onClick: handleEdit.bind(null, record),
    }
  ]
}

/**
 * 下拉操作栏
 */
function getDropDownAction(record) {
  return [
    {
      label: t('sys.btn.详情'),
      onClick: handleDetail.bind(null, record),
    }, {
      label: t('sys.btn.删除'),
      popConfirm: {
        title: t('sys.form.是否确认删除'),
        confirm: handleDelete.bind(null, record),
      }
    }
  ]
}
</script>
<style scoped>

</style>
