<!-- SOD -->
<template>
  <div>
    <a-layout class="p-[16px]">
      <a-layout-content class="bg-white m-0 min-h-[280px]">
        <!--引用表格-->
        <BasicTable @register="registerTable">
          <!--插槽:table标题-->
          <template #tableTitle>
            <a-button type="primary" preIcon="ant-design:plus-outlined" @click="addSOD">
              {{ t('sys.btn.新增') }}
            </a-button>
            <!-- <a-button type="primary" preIcon="ant-design:export-outlined" @click="onExportXls">
              {{ t('sys.btn.导出') }}
            </a-button>
            <j-upload-button type="primary" preIcon="ant-design:import-outlined" @click="onImportXls">
              {{ t('sys.btn.导入') }}
            </j-upload-button> -->
            <!-- <a-dropdown v-if="selectedRowKeys.length > 0">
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
            </a-dropdown> -->
          </template>
          <!--操作栏-->
          <template #action="{ record }">
            <TableAction v-bind="getTableActions(record)" />
          </template>
          <!--字段回显插槽-->
          <template v-slot:bodyCell="{ column, record, text }">
            <template v-if="column.dataIndex === 'coding'">
              <a :title="text || record?.coding || ''" style="cursor: pointer" @click="openSodDetail(record?.id)">
                {{ text || record?.coding || '' }}
              </a>
            </template>
            <template v-else-if="column.dataIndex === 'attachment'">
              <!--文件字段回显插槽-->
            </template>
          </template>
        </BasicTable>
      </a-layout-content>
    </a-layout>
  </div>
</template>

<script lang="ts" name="SOD" setup>
  import { useI18n } from '@/hooks/web/useI18n';
  import { useRouter } from 'vue-router';
  import { BasicTable, TableAction } from '@/components/Table';
  import { useListPage } from '@/hooks/system/useListPage';
  import { getSodList, deleteSod, changeSodStatus } from './api';
  import { sodColumns, sodSearchFormSchemas } from './data';
  import { SodState } from './enum';
  import { onActivated } from 'vue';
  import microHelper from '@/utils/microHelper';
  import { useEventBusListener } from '@/hooks/web/useEventBusListener';
  /**
   * 国际化翻译方法
   */
  const { t } = useI18n();

  /**
   * 路由
   */
  const router = useRouter();

  // 点击 SOD 编码跳转详情
  const openSodDetail = (id: string | number | undefined) => {
    if (!id) return;
    microHelper.forcePush({
      name: 'SODForm',
      params: { type: 'detail', id },
      query: { tab: `${t('main.index.SOD管理')}-${t('main.index.查看')}` },
    });
  };

  const getSODList = (record) => {
    // 处理日期范围和责任部门的格式转换
    const params = { ...record };

    // 处理责任部门：字符串 → 数组
    if (params.responsibleDepartment && typeof params.responsibleDepartment === 'string') {
      params.responsibleDepartment = params.responsibleDepartment.split(',');
    }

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
    return getSodList(payload);
  };

  const { tableContext } = useListPage({
    tableProps: {
      title: 'SOD',
      api: getSODList,
      columns: sodColumns,
      canResize: true,
      // 常规查询条件
      formConfig: {
        schemas: sodSearchFormSchemas, // 传入搜索表单配置
        autoAdvancedCol: 1, // 超过2个字段就显示展开/收起按钮（默认是3）
        labelAlign: 'right', // 标签左对齐
        labelWidth: '80px', // 标签宽度
        rowProps: { gutter: 30 },
        compact: false, // 紧凑模式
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
    //   name: 'SOD数据',              // 导出文件名
    // },

    // // 导入配置（需要时取消注释）
    // importConfig: {
    //   url: getImportUrl,          // 导入接口 URL
    //   success: (fileInfo) => {    // 导入完成回调（成功/失败都会调用）
    //     // 系统会自动显示成功/失败消息，这里只需处理业务逻辑
    //     if (fileInfo?.code === 200) {
    //       reload();               // 成功或部分成功时刷新表格
    //     }
    //   },
    // },
  });

  const [registerTable, { reload }] = tableContext;

  /**
   * 删除SOD
   */
  const handleDelete = async (id: string | number) => {
    try {
      await deleteSod({ id });
      reload(); // 刷新列表
    } catch (error) {
      // 错误已由接口统一处理
    }
  };

  /**
   * 操作栏
   */
  function buildActionList(record) {
    const actions: any[] = [];

    // 只有非启用状态才可以编辑（草稿、禁用状态可编辑）
    if (record.status !== SodState.ENABLED) {
      actions.push({
        label: t('sys.btn.编辑'),
        onClick: () =>
          microHelper.forcePush({
            name: 'SODForm',
            params: { type: 'edit', id: record.id },
            query: { tab: `${t('main.index.SOD管理')}-${t('main.index.编辑')}` },
          }),
        // auth: 'sod:sod:edit',
      });
    }

    // 根据状态显示启用/禁用按钮
    if (record.status === SodState.ENABLED) {
      actions.push({
        label: t('sys.btn.禁用'),
        popConfirm: {
          title: t('main.index.确认禁用'),
          confirm: () => handleToggleStatus(record.id),
          placement: 'topLeft',
        },
        // auth: 'sod:sod:disable',
      });
    }
    if (record.status === SodState.DISABLED) {
      actions.push({
        label: t('sys.btn.启用'),
        popConfirm: {
          title: t('main.index.确认启用'),
          confirm: () => handleToggleStatus(record.id),
          placement: 'topLeft',
        },
        // auth: 'sod:sod:enable',
      });
    }

    if (record.status !== SodState.ENABLED) {
      actions.push({
        label: t('sys.btn.删除'),
        popConfirm: {
          title: t('main.index.确认删除'),
          confirm: () => handleDelete(record.id),
          placement: 'topLeft',
        },
        // auth: 'sod:sod:delete',
      });
    }

    return actions;
  }

  /**
   * 切换SOD状态（启用/禁用）
   */
  const handleToggleStatus = async (id: string | number) => {
    try {
      await changeSodStatus({ id });
      reload();
    } catch (error) {
      // 错误已由接口统一处理
    }
  };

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

  const addSOD = () => {
    microHelper.forcePush({ name: 'SODForm', params: { type: 'add' }, query: { tab: `${t('main.index.SOD管理')}-${t('main.index.新增')}` } });
  };

  useEventBusListener('reloadPage', reload);
</script>

<style scoped>
  :deep(.ant-table-thead th.kcp-table-action-header) {
    text-align: center !important;
  }
</style>
