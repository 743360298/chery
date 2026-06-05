<!-- KCP -->
<template>
  <a-layout class="p-[16px]">
    <a-layout-content class="bg-white m-0 min-h-[280px]">
      <a-row>
        <!-- 左侧筛选区域 -->
        <a-col :span="4" style="border-right: 1px solid #f0f0f0">
          <div class="left-content">
            <!-- 左侧标题 -->
            <div class="left-title-box">
              <span class="left-title-text">{{ t('main.index.内控矩阵分类') }}</span>
            </div>
            <!-- 左侧内容列表 -->
            <div class="left-content-list">
              <a-spin :spinning="listLoading">
                <div class="process-list">
                  <div class="process-item" :class="{ active: !selectedCategoryCode }" @click="handleProcessSelect()">
                    <span class="process-item-name">{{ t('main.index.全部分类') }}</span>
                  </div>
                  <div
                    v-for="item in processList"
                    :key="item.id || item.categoryName"
                    class="process-item"
                    :class="{ active: selectedCategoryCode === String(item.categoryCode || item.code || '') }"
                    @click="handleProcessSelect(item)"
                  >
                    <span class="process-item-name-text" :title="item.categoryName || item.processName || item.name || item.title">
                      {{ item.categoryName || item.processName || item.name || item.title || '-' }}
                    </span>
                    <!-- <span class="process-item-domain">
                      {{ getBusinessDomainName(item.businessDomain) }}
                    </span> -->
                  </div>
                </div>
              </a-spin>
            </div>
          </div>
        </a-col>

        <!-- 右侧表格区域 -->
        <a-col :span="20" style="height: calc(100vh - 145px); overflow-y: hidden">
          <BasicTable @register="registerTable" :rowSelection="cited ? rowSelection : undefined">
            <template #tableTitle>
              <a-space v-if="!cited">
                <a-button type="primary" preIcon="ant-design:plus-outlined" @click="addKCP">
                  {{ t('sys.btn.新增') }}
                </a-button>
                <a-button type="default" preIcon="ant-design:import-outlined" @click="openImportModal">
                  {{ t('sys.btn.导入') }}
                </a-button>
              </a-space>
            </template>
            <template #action="{ record }">
              <TableAction v-bind="getTableActions(record)" />
            </template>
            <template v-slot:bodyCell="{ column, record, text }">
              <template v-if="column.dataIndex === 'controlPointCode'">
                <a :title="text || record?.controlPointCode || ''" style="cursor: pointer" @click="openKcpDetail(record?.id)">
                  {{ text || record?.controlPointCode || '' }}
                </a>
              </template>
              <template v-else-if="column.dataIndex === 'attachment'"></template>
            </template>
          </BasicTable>
          <ImportTemplateModal
            v-model:open="importModalVisible"
            title="KCP导入"
            dictKey="nk_file_model"
            downloadFileName="KCP导入模板.xlsx"
            :importHandler="handleImportUpload"
          >
            <template #extra>
              <section class="import-section">
                <h3 class="import-section-title required">{{ t('main.index.内控矩阵分类') }}</h3>
                <a-space align="center">
                  <a-select
                    ref="select"
                    v-model:value="nkjzCode"
                    style="width: 220px"
                    :options="nkjzCodeOptions"
                    :placeholder="t('main.index.请选择')"
                  />
                </a-space>
              </section>
            </template>
          </ImportTemplateModal>
        </a-col>
      </a-row>
    </a-layout-content>
  </a-layout>
</template>

<script lang="ts" name="KCP" setup>
  import { computed, onActivated, onMounted, ref, watch } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { useRouter } from 'vue-router';
  import { BasicTable, TableAction } from '@/components/Table';
  import { useListPage } from '@/hooks/system/useListPage';
  import { getKcpList, deleteKcp, changeStatus, getProcessMatrixList, getImportUrl } from './api';
  import { kcpColumns, kcpSearchFormSchemas } from './data';
  import { KcpStatus } from './enum';
  import Icon from '@/components/Icon/src/Icon.vue';
  import { getDictItemsFromCache } from '/@/utils/dict';
  import { message } from 'ant-design-vue';
  import { downloadFile } from '@/api/common/api';
  import { KcpImportData, KcpImportItem } from './type';
  import { downApi } from '@/api/attachment/attachment';
  import microHelper from '@/utils/microHelper';
  import { useEventBusListener } from '@/hooks/web/useEventBusListener';
  import ImportTemplateModal from '@/components/ImportTemplateModal/index.vue';

  const props = defineProps({
    cited: {
      type: Boolean,
      default: false,
    },
    modelValue: {
      type: Object,
      default: () => ({}),
    },
  });

  /**
   * 国际化翻译方法
   */
  const { t } = useI18n();

  /**
   * 路由
   */
  const router = useRouter();

  /**
   * 树形数据状态
   */
  const processList = ref<any[]>([]);
  const listLoading = ref(false);
  const selectedCategoryName = ref<string>(''); // 选中的矩阵分类名称（用于显示判断）
  const selectedCategoryCode = ref<string>(''); // 选中的矩阵分类编码（用于传参）
  const importModalVisible = ref(false);

  /**
   * 操作栏
   */
  function buildActionList(record) {
    const actions: any[] = [];

    // 只有非启用状态才可以编辑（草稿、禁用状态可编辑）
    if (record.status !== KcpStatus.ENABLED) {
      actions.push({
        label: t('sys.btn.编辑'),
        onClick: () =>
          microHelper.forcePush({
            name: 'KCPForm',
            params: { type: 'edit', id: record.id },
            query: { tab: `${t('main.index.KCP管理')}-${t('main.index.编辑')}` },
          }),
        // auth: 'kcp:kcp:edit',
      });
    }

    // 根据状态显示启用/禁用按钮
    if (record.status === KcpStatus.ENABLED) {
      // 启用状态(1) → 显示禁用按钮
      actions.push({
        label: t('sys.btn.禁用'),
        popConfirm: {
          title: t('main.index.确认禁用'),
          confirm: () => handleToggleStatus(record.id),
          placement: 'topLeft',
        },
        // auth: 'kcp:kcp:disable',
      });
    }
    if (record.status === KcpStatus.DISABLED) {
      // 禁用状态(2) → 显示启用按钮
      actions.push({
        label: t('sys.btn.启用'),
        popConfirm: {
          title: t('main.index.确认启用'),
          confirm: () => handleToggleStatus(record.id),
          placement: 'topLeft',
        },
        // auth: 'kcp:kcp:enable',
      });
    }

    // 只有草稿(3)或禁用(2)状态时才显示删除按钮
    if (record.status === KcpStatus.DRAFT || record.status === KcpStatus.DISABLED) {
      actions.push({
        label: t('sys.btn.删除'),
        popConfirm: {
          title: t('main.index.确认删除'),
          confirm: () => handleDelete(record.id),
          placement: 'topLeft',
        },
        // auth: 'kcp:kcp:delete',
      });
    }

    return actions;
  }

  function splitActions(actions: any[]) {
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

  const getKCPList = (record) => {
    // 处理日期范围和责任部门的格式转换
    const params = { ...record };

    if (record.createTime) {
      const [createTimeStart, createTimeEnd] = record.createTime.split(',');
      params.createTimeStart = createTimeStart;
      params.createTimeEnd = createTimeEnd;
    }
    delete params.createTime;

    let effectiveStart = '';
    let effectiveEnd = '';
    if (record.effectiveDate) {
      if (Array.isArray(record.effectiveDate)) {
        [effectiveStart = '', effectiveEnd = ''] = record.effectiveDate;
      } else if (typeof record.effectiveDate === 'string') {
        const parts = record.effectiveDate.split(',');
        effectiveStart = parts[0] ?? '';
        effectiveEnd = parts[1] ?? '';
      }
    }
    if (effectiveStart || effectiveEnd) {
      params.effectiveDateStart = effectiveStart;
      params.effectiveDateEnd = effectiveEnd;
    }
    delete params.effectiveDate;

    // 将categoryName添加到查询参数中
    const normalizedPageNo = Number(params.pageNo);
    if (normalizedPageNo <= 0 || Number.isNaN(normalizedPageNo)) {
      params.pageNo = 1;
    }

    const payload: Record<string, any> = {
      ...params,
    };

    if (selectedCategoryCode.value) {
      payload.categoryCode = [selectedCategoryCode.value];
    } else {
      delete payload.categoryCode;
    }

    if (props.cited) {
      payload.status = '1';
    }

    return getKcpList(payload);
  };

  const { tableContext, onImportXls } = useListPage({
    tableProps: {
      title: 'KCP',
      api: getKCPList,
      columns: kcpColumns,
      canResize: true,
      // 常规查询条件
      formConfig: {
        schemas: kcpSearchFormSchemas, // 传入搜索表单配置
        autoAdvancedCol: 2, // 超过2个字段就显示展开/收起按钮（默认是3）
        labelAlign: 'right', // 标签左对齐
        rowProps: { gutter: 30 },
        labelWidth: '120px', // 标签宽度
      },
      showActionColumn: !props.cited,
      rowSelection: {
        type: 'radio',
      },
      actionColumn: {
        width: 120,
        fixed: 'right',
        title: t('layout.company.操作'),
        align: 'left', // ✅ 在这里设置对齐方式
        customHeaderCell: () => ({
          class: 'kcp-table-action-header',
        }),
      },
    },

    // // 导出配置（需要时取消注释）
    // exportConfig: {
    //   url: getExportUrl,           // 导出接口 URL
    //   name: 'KCP控制点数据',        // 导出文件名
    // },

    // 导入配置（需要时取消注释）
    importConfig: {
      url: `${location.origin}${getImportUrl}`, // 导入接口 URL
      success: () => {
        importModalVisible.value = false;
        reload(); // 成功或部分成功时刷新表格
      },
    },
  });

  const [registerTable, { reload }, { selectedRows, rowSelection, selectedRowKeys }] = tableContext;

  /**
   * 删除KCP
   */
  const handleDelete = async (id: string | number) => {
    try {
      await deleteKcp({ id });
      reload(); // 刷新列表
    } catch (error) {
      // 错误已由接口统一处理
    }
  };

  /**
   * 切换KCP状态（启用/禁用）
   */
  const handleToggleStatus = async (id: string | number) => {
    try {
      await changeStatus({ id });
      reload(); // 刷新列表
    } catch (error) {
      // 错误已由接口统一处理
    }
  };

  const handleImportUpload = async (uploadParams) => {
    if (!nkjzCode.value) {
      message.error(t('main.index.内控矩阵分类') + t('sys.form.不能为空'));
      return;
    }
    if (!uploadParams) {
      return;
    }
    uploadParams.data = {
      matrixId: nkjzCode.value,
    };
    await onImportXls(uploadParams);
  };

  const addKCP = () => {
    microHelper.forcePush({ name: 'KCPForm', params: { type: 'add' }, query: { tab: `${t('main.index.KCP管理')}-${t('main.index.新增')}` } });
  };

  /**
   * 加载树形数据
   */
  async function loadProcessList() {
    try {
      listLoading.value = true;
      const result = await getProcessMatrixList({ pageNo: 1, pageSize: 999999 });
      let data: any[] = [];
      if (Array.isArray(result)) {
        data = result;
      } else if (result?.records) {
        data = result.records;
      }
      processList.value = data;
    } catch (error) {
      processList.value = [];
    } finally {
      listLoading.value = false;
    }
  }

  function handleProcessSelect(item?: any) {
    if (!item) {
      selectedCategoryName.value = '';
      selectedCategoryCode.value = '';
      reload({ page: 1 });
      return;
    }

    const categoryCode = String(item?.categoryCode || item?.code || '');
    if (selectedCategoryCode.value === categoryCode) {
      // 再次点击取消选中
      selectedCategoryName.value = '';
      selectedCategoryCode.value = '';
      reload({ page: 1 });
      return;
    }

    const displayName = item?.categoryName || item?.processName || item?.name || item?.title || '';
    selectedCategoryName.value = String(displayName);
    selectedCategoryCode.value = categoryCode;
    reload({ page: 1 });
  }

  // 点击 KCP 编号跳转详情
  const openKcpDetail = (id: string | number | undefined) => {
    if (!id) return;
    microHelper.forcePush({
      name: 'KCPForm',
      params: { type: 'detail', id },
      query: { tab: `${t('main.index.KCP管理')}-${t('main.index.查看')}` },
    });
  };

  const onDownloadImportTemplate = () => {
    const nkFileModel = getDictItemsFromCache('nk_file_model');
    const rawPath = nkFileModel?.find((item) => item.value === 'url')?.label;

    if (!rawPath) {
      message.error('导入模板地址错误或不存在');
      return;
    }
    const downloadUrl = `${downApi}${rawPath}`;
    downloadFile(downloadUrl, 'KCP导入模板.xlsx');
  };

  const openImportModal = () => {
    importModalVisible.value = true;
  };

  const closeImportModal = () => {
    importModalVisible.value = false;
  };

  const nkjzCode = ref('');

  const nkjzCodeOptions = computed<KcpImportData[]>(() =>
    (processList.value || []).map(
      (item: any): KcpImportData => ({
        label: item.categoryName,
        value: item.id,
      })
    )
  );

  const emit = defineEmits(['update:modelValue']);

  watch(
    selectedRows,
    (val) => {
      emit('update:modelValue', val);
    },
    { deep: true }
  );

  /**
   * 页面加载时获取流程列表
   */
  onMounted(() => {
    loadProcessList();
  });

  useEventBusListener('reloadPage', reload);
</script>

<style scoped lang="less">
  :deep(.ant-table-thead th.kcp-table-action-header) {
    text-align: center !important;
  }

  .left-content {
    display: flex;
    flex-direction: column;
    height: calc(100vh - 160px); /* 根据实际情况调整 */
    padding: 0;
    border: none !important;
  }

  .left-content .left-title-box {
    flex-shrink: 0; /* 标题不收缩 */
    padding-top: 10px;
    border-bottom: 1px solid #f0f0f0;
  }

  .left-content .left-title-text {
    font-size: 16px;
    font-weight: 600;
    padding: 16px;
    line-height: 30px;
  }

  .left-content-list {
    flex: 1;
    padding: 10px 0;
    overflow-y: auto;
    overflow-x: hidden;
  }

  .process-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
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
  }

  .process-item:hover {
    background-color: rgba(@primary-color, 0.3);
    border-inline-end-color: @primary-color;
    color: var(--ant-color-primary);
  }

  .process-item.active {
    background-color: rgba(@primary-color, 0.3);
    border-inline-end-color: @primary-color;
    color: var(--ant-color-primary);
    font-weight: 600;
  }

  .process-item-name {
    display: block;
    font-size: 14px;
    font-weight: 500;
    color: inherit;
  }

  .process-item-name-text {
    display: block;
    font-size: 14px;
    font-weight: 500;
    color: inherit;
    margin-left: 2em;
  }

  .process-item-domain {
    display: block;
    margin-top: 4px;
    font-size: 12px;
    color: var(--ant-color-text-secondary);
  }

  .import-modal-content {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 15px;
  }

  .import-section {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 10px;
  }

  .import-section-title {
    margin: 0;
    font-size: 14px;
    font-weight: 600;
    color: var(--ant-color-text);
    border-left: 3px solid #1890ff;
    padding-left: 10px;
  }

  .import-section-title.required::before {
    content: '*';
    color: #ff4d4f;
    margin-right: 4px;
  }

  /* :deep(.cssz-basic-table-action button) {
    min-width: 55px;
  } */
</style>
