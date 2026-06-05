<template>
  <a-layout class="p-[16px] indicator-library">
    <a-layout-content class="bg-white m-0 min-h-[280px]">
      <a-row>
        <a-col :span="4">
          <div class="left-content">
            <div class="left-title-box">
              <span class="left-title-text">
                <a-input-search
                  v-model:value="sideListSearchKeyword"
                  :placeholder="t('main.index.请输入')"
                  allow-clear
                  :enter-button="true"
                  @search="filterSideList"
                />
              </span>
            </div>
            <div class="left-search-box"> </div>
            <div class="left-content-list">
              <div class="process-list">
                <div
                  v-for="item in sideListItems"
                  :key="item.value"
                  class="process-item"
                  :class="{ active: activeSideKey === item.value }"
                  @click="handleSideItemClick(item.value)"
                >
                  <span class="process-item-name">
                    {{ item.label || item.text }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </a-col>
        <a-col :span="20">
          <BasicTable @register="registerTable">
            <template #tableTitle>
              <a-button type="primary" @click="add">{{ t('sys.btn.新增') }}</a-button>
              <a-button preIcon="ant-design:export-outlined" @click="onExportXls">{{ t('sys.btn.导出') }}</a-button>
              <a-button preIcon="ant-design:import-outlined" @click="openImportModal">{{ t('sys.btn.导入') }}</a-button>
            </template>
            <template v-slot:bodyCell="{ column, text, record }">
              <template v-if="column.dataIndex === 'coding'">
                <a-button type="link" style="padding: 0" :title="record.coding" @click.stop.prevent="handleDetail(record)">
                  {{ record.coding }}
                </a-button>
              </template>
            </template>
            <template #action="{ record }">
              <TableAction v-bind="getTableActions(record)" />
            </template>
          </BasicTable>
          <ImportTemplateModal
            v-model:open="importModalVisible"
            :title="t('main.index.指标库') + t('sys.btn.导入')"
            dictKey="indicator_library_model"
            downloadFileName="指标库导入模板.xlsx"
            :importHandler="onImportXls"
          />
        </a-col>
      </a-row>
    </a-layout-content>
  </a-layout>
</template>

<script lang="ts" name="IndicatorLibrary" setup>
  import { onMounted, ref } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { BasicTable, TableAction } from '@/components/Table';
  import type { ActionItem } from '@/components/Table';
  import { useListPage } from '@/hooks/system/useListPage';
  import { list, deleteApi, getExportUrl, getImportUrl, changeStatus } from './api';
  import { columns, formSchema } from './data';
  import microHelper from '@/utils/microHelper';
  import { getDictItemsFromCache } from '@/utils/dict';
  import { useEventBusListener } from '@/hooks/web/useEventBusListener';
  import ImportTemplateModal from '@/components/ImportTemplateModal/index.vue';

  const { t } = useI18n();

  const sideListItems = ref<any[]>([]);
  const allSideListItems = ref<any[]>([]);
  const activeSideKey = ref('');
  const sideListSearchKeyword = ref('');
  const importModalVisible = ref(false);

  onMounted(() => {
    const dict = getDictItemsFromCache('business_domain') || [];
    const allItem = { value: '', label: t('main.index.全部'), text: t('main.index.全部') };
    allSideListItems.value = [allItem, ...dict];
    sideListItems.value = allSideListItems.value;
    if (sideListItems.value && sideListItems.value.length > 0) {
      activeSideKey.value = sideListItems.value[0].value;
    }
  });

  const listApi = (record) => {
    const params = { ...record };
    if (activeSideKey.value) {
      params.category = activeSideKey.value;
    } else {
      delete params.category;
    }
    return list(params);
  };

  const { tableContext, onExportXls, onImportXls } = useListPage({
    tableProps: {
      api: listApi,
      columns,
      formConfig: {
        labelWidth: 120,
        schemas: formSchema,
      },
      showIndexColumn: true,
      actionColumn: {
        dataIndex: 'action',
        key: 'action',
        width: 120,
        fixed: 'right',
        title: t('layout.company.操作'),
        align: 'left',
        customHeaderCell: () => ({
          class: 'table-action-header',
        }),
      },
    },
    exportConfig: {
      name: t('main.index.指标库'),
      url: getExportUrl,
      params: () => {
        const params: any = {};
        if (activeSideKey.value) {
          params.category = activeSideKey.value;
        }
        return params;
      },
    },
    importConfig: {
      url: `${location.origin}${getImportUrl}`, // 导入接口 URL
      success: () => {
        importModalVisible.value = false;
        reload({ page: 1 });
      },
    },
  });

  const [registerTable, { reload }] = tableContext;

  function handleDetail(record) {
    const id = record.id;
    microHelper.forcePush({
      name: 'IndicatorLibraryForm',
      params: { type: 'detail', id },
      query: { tab: `${t('main.index.指标库')}-${t('sys.btn.详情')}` },
    });
  }

  function handleSideItemClick(key) {
    activeSideKey.value = key;
    reload({ page: 1 });
  }

  function filterSideList() {
    const keyword = sideListSearchKeyword.value?.trim();
    if (!keyword) {
      sideListItems.value = allSideListItems.value;
      return;
    }
    sideListItems.value = allSideListItems.value.filter((item) => String(item.label || item.text || '').includes(keyword));
  }

  async function handleToggleStatus(id: string | number) {
    try {
      await changeStatus({ id });
      reload({ page: 1 });
    } catch (error) {}
  }

  function buildActionList(record): ActionItem[] {
    const actions: ActionItem[] = [];
    actions.push({
      label: t('sys.btn.编辑'),
      onClick: () =>
        microHelper.forcePush({
          name: 'IndicatorLibraryForm',
          params: { type: 'edit', id: record.id },
          query: { tab: `${t('main.index.指标库')}-${t('sys.btn.编辑')}` },
        }),
    });
    if (record.status === '1' || record.status === 1) {
      actions.push({
        label: t('sys.btn.禁用'),
        popConfirm: {
          title: t('main.index.确认禁用'),
          confirm: () => handleToggleStatus(record.id),
          placement: 'topLeft',
        },
      });
    } else if (record.status === '2' || record.status === 2) {
      actions.push({
        label: t('sys.btn.启用'),
        popConfirm: {
          title: t('main.index.确认启用'),
          confirm: () => handleToggleStatus(record.id),
          placement: 'topLeft',
        },
      });
    }
    if (record.status === '2' || record.status === 2) {
      actions.push({
        label: t('sys.btn.删除'),
        popConfirm: {
          title: t('main.index.确认删除'),
          confirm: async () => {
            await deleteApi({ id: record.id });
            reload({ page: 1 });
          },
          placement: 'topLeft',
        },
      });
    }
    return actions;
  }

  function splitActions(actions: ActionItem[]) {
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
  }

  function getTableActions(record) {
    const allActions = buildActionList(record);
    return splitActions(allActions);
  }

  function add() {
    microHelper.forcePush({
      name: 'IndicatorLibraryForm',
      params: { type: 'add' },
      query: { tab: `${t('main.index.指标库')}-${t('sys.btn.新增')}` },
    });
  }

  function openImportModal() {
    importModalVisible.value = true;
  }

  function closeImportModal() {
    importModalVisible.value = false;
  }

  useEventBusListener('reloadPage', reload);
</script>

<style lang="less" scoped>
  .indicator-library {
    .left-content {
      height: 100%;
      border-right: 1px solid #e8e8e8;
      padding: 0 10px 10px;
    }

    .left-title-box {
      border-bottom: 1px solid #e8e8e8;
      padding: 10px 0;
      margin-bottom: 10px;
    }

    .left-title-text {
      font-size: 14px;
      font-weight: 600;
    }

    .left-search-box {
      margin-bottom: 10px;
    }

    .left-content-list {
      height: calc(100vh - 220px);
      overflow-y: auto;
    }

    .process-list {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .process-item {
      position: relative;
      padding: 10px 12px;
      cursor: pointer;
      border: 0;
      border-inline-end: 3px solid transparent;
      background-color: transparent;
      color: var(--ant-color-text);
      transition: all 0.2s ease;
      font-size: 14px;
    }

    .process-item.active {
      background-color: rgba(@primary-color, 0.3);
      border-inline-end-color: @primary-color;
      color: var(--ant-color-primary);
      font-weight: 600;
    }

    .process-item:hover:not(.active) {
      background-color: rgba(@primary-color, 0.1);
      color: var(--ant-color-primary);
    }

    .process-item-name {
      display: block;
      font-size: 14px;
      color: inherit;
    }

    .cssz-basic-table-header__tableTitle {
      display: flex;
      justify-content: flex-end;
    }

    th {
      text-align: center !important;
    }
  }

  :deep(.ant-table-thead th.table-action-header) {
    text-align: center !important;
  }
</style>
