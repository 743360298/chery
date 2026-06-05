<!-- 抽样方案配置 -->
<template>
  <a-layout class="p-[16px]">
    <a-layout-content class="bg-white m-0 min-h-[280px]">
      <!--引用表格-->
      <BasicTable @register="registerTable">
        <!--插槽:table标题-->
        <template #tableTitle>
          <a-button type="primary" preIcon="ant-design:plus-outlined" @click="addRule"> {{ t('sys.btn.新增') }}</a-button>
          <!-- <a-button type="primary" preIcon="ant-design:export-outlined" @click="onExportXls"> {{ t('sys.btn.导出') }}</a-button>
      <j-upload-button type="primary" preIcon="ant-design:import-outlined" @click="onImportXls">{{ t('sys.btn.导入') }}</j-upload-button> -->
          <a-dropdown v-if="selectedRowKeys.length > 0">
            <!-- <template #overlay>
          <a-menu>
            <a-menu-item key="1" @click="batchHandleDelete">
              <Icon icon="ant-design:delete-outlined"></Icon>
              {{ t('sys.btn.删除') }}
            </a-menu-item>
          </a-menu>
        </template>
        <a-button
          >{{ t('sys.btn.批量操作') }}
          <Icon icon="mdi:chevron-down"></Icon>
        </a-button> -->
          </a-dropdown>
        </template>
        <!--操作栏-->
        <template #action="{ record }">
          <TableAction :actions="getTableAction(record)" :dropDownActions="getDropDownAction(record)" />
          <!--            <TableAction :actions="getTableAction(record)" :dropDownActions="getDropDownAction(record)" />-->
        </template>
        <!--字段回显插槽-->
        <template v-slot:bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'attachment'">
            <!--文件字段回显插槽-->
            <!-- <span v-if="!text" style="font-size: 12px; font-style: italic">{{ t('sys.form.无文件') }}</span>
        <a-button v-else :ghost="true" type="primary" preIcon="ant-design:download-outlined" size="small" @click="downloadFile(text)">{{
          t('sys.btn.下载')
        }}</a-button> -->
          </template>
          <template v-if="column.dataIndex === 'ruleCode'">
            <a-button type="link" @click="handleRuleToDetail(record)" style="padding: 0" :title="record.ruleCode">{{ record.ruleCode }}</a-button>
          </template>
        </template>
      </BasicTable>
    </a-layout-content>
  </a-layout>
</template>

<script lang="ts" name="Rule" setup>
  import { useI18n } from '@/hooks/web/useI18n';
  import { useRouter } from 'vue-router';
  import { BasicTable, TableAction } from '@/components/Table';
  import { useListPage } from '@/hooks/system/useListPage';
  import { deleteRule, getRuleList, changeRuleStatus } from './api';
  import { RuleColumns, RuleSearchFormSchemas } from './data';
  import { onMounted, onUnmounted, nextTick, onActivated } from 'vue';
  import { RuleState } from '@/views/basic/rule/enum';
  import { SamplingState } from '@/views/basic/samplingConfig/enum';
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

  /**
   * 操作栏
   */
  function getTableAction(record) {
    const actions: any[] = [];
    if (record.status !== RuleState.ENABLED) {
      actions.push({
        label: t('sys.btn.编辑'),
        onClick: () =>
          microHelper.forcePush({
            name: 'RuleForm',
            params: { type: 'edit', id: record.id },
            query: { tab: `${t('main.index.规则管理')}-${t('main.index.编辑')}` },
          }),
      });
    }

    if (record.status === RuleState.ENABLED) {
      // 启用状态(1) → 显示禁用按钮
      actions.push({
        label: t('sys.btn.禁用'),
        // icon: 'ant-design:stop-outlined',
        popConfirm: {
          title: t('main.index.确认禁用'),
          confirm: () => handleToggleStatus(record.id),
          placement: 'topLeft',
        },
      });
    }
    return actions;
  }

  /**
   * 操作下拉
   */
  function getDropDownAction(record) {
    const actions: any[] = [];
    // 根据状态显示启用/禁用按钮
    if (record.status !== RuleState.ENABLED) {
      // 启用状态(1) → 显示禁用按钮
      actions.push({
        label: t('sys.btn.启用'),
        popConfirm: {
          title: t('main.index.确认启用'),
          confirm: () => handleToggleStatus(record.id),
          placement: 'topLeft',
        },
      });
    }
    if (record.status !== SamplingState.ENABLED) {
      actions.push({
        label: t('sys.btn.删除'),
        popConfirm: {
          title: t('main.index.确认删除'),
          confirm: () => handleDelete(record.id),
          placement: 'topLeft',
        },
      });
    }
    return actions;
  }

  // 点击规则编码跳转详情
  const handleRuleToDetail = (item) => {
    const id = item.id;
    microHelper.forcePush({
      name: 'RuleForm',
      params: { type: 'detail', id },
      query: { tab: `${t('main.index.规则管理')}-${t('main.index.查看')}` },
    });
  };

  // 监听事件
  onMounted(() => {
    window.addEventListener('ruleToDetail', handleRuleToDetail as EventListener);
  });

  onUnmounted(() => {
    window.removeEventListener('ruleToDetail', handleRuleToDetail as EventListener);
  });

  /**
   * 切换抽样状态（启用/禁用）
   */
  const handleToggleStatus = async (id: string | number) => {
    try {
      await changeStatus({ id });
    } catch (error) {
      // 错误已由接口统一处理
    }
  };

  // 切换状态
  async function changeStatus(record) {
    await changeRuleStatus(record.id);
    await handleSuccess();
  }

  /**
   * 成功回调
   */
  const handleSuccess = async () => {
    await nextTick();
    await reload();
  };

  const handleDelete = (id) => {
    deleteRule({ id }).then(() => {
      reload(); // 刷新表格数据
    });
  };

  const getRuleDate = (record) => {
    const params = {
      ...record,
    };
    if (record.createTime) {
      const [createTimeStart, createTimeEnd] = record.createTime.split(',');
      params.createTimeStart = createTimeStart;
      params.createTimeEnd = createTimeEnd;
    }
    delete params.createTime;
    return getRuleList(params);
  };

  const { tableContext } = useListPage({
    tableProps: {
      // title: 'Rule',
      api: getRuleDate,
      columns: RuleColumns,
      canResize: true,
      showIndexColumn: true,
      // 常规查询条件
      formConfig: {
        schemas: RuleSearchFormSchemas, // 传入搜索表单配置
        labelWidth: 120, // 可选：标签宽度（统一设置的搜索栏标签宽度，如果某个字段需要单独设置，可以在字段配置中设置labelWidth）
        autoAdvancedCol: 2, // 超过1个字段就显示展开/收起按钮（默认是3）
      },
      actionColumn: {
        width: 100,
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
    //   name: 'Rule控制点数据',        // 导出文件名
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

  const [registerTable, { reload }, { rowSelection, selectedRowKeys }] = tableContext;

  // 将 reload 方法暴露给父组件使用
  defineExpose({
    reload,
  });

  const addRule = () => {
    microHelper.forcePush({ name: 'RuleForm', params: { type: 'add' }, query: { tab: `${t('main.index.规则管理')}-${t('main.index.新增')}` } });
  };

  useEventBusListener('reloadPage', reload);
</script>

<style scoped>
  .left-content {
    height: 100%;
    border-right: 1px solid #e8e8e8;
    padding: 0;
  }

  .left-content .left-title-box {
    padding-top: 10px;
    border-bottom: 1px solid #e8e8e8;
  }

  .left-content .left-title-text {
    font-size: 16px;
    font-weight: 600;
    padding: 16px;
    line-height: 30px;
  }

  :deep(.ant-table-thead th.kcp-table-action-header) {
    text-align: center !important;
  }
</style>
