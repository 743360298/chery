<!-- CT计划管理列表 -->
<template>
  <a-layout class="p-[16px]">
    <a-layout-content class="bg-white m-0 min-h-[280px]">
      <!--引用表格-->
      <BasicTable @register="registerTable">
        <!--插槽:table标题-->
        <template #tableTitle>
          <a-button type="primary" preIcon="ant-design:plus-outlined" v-has="'cssz:ct_plan:add'" @click="add"> {{ t('sys.btn.新增') }}</a-button>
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
        </template>
        <!--字段回显插槽-->
        <template v-slot:bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'coding'">
            <a-button type="link" @click="handleToDetail(record)" style="padding: 0" :title="record.coding">{{ record.coding }}</a-button>
          </template>
          <template v-if="column.dataIndex === 'attachment'">
            <!--文件字段回显插槽-->
          </template>
        </template>
      </BasicTable>
    </a-layout-content>
  </a-layout>
</template>

<script lang="ts" name="CTPlanList" setup>
  import { nextTick } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { useRoute, useRouter } from 'vue-router';
  import { BasicTable, TableAction } from '@/components/Table';
  import { useListPage } from '@/hooks/system/useListPage';
  import { ctMasterlist, deleteOne, voidPlan, generateReport } from './api';
  import { columns, searchFormSchema } from './data';
  import { Modal } from 'ant-design-vue';
  import microHelper from '@/utils/microHelper';
  import { useMessage } from '@/hooks/web/useMessage';
  import { useEventBusListener } from '@/hooks/web/useEventBusListener';

  const { createMessage } = useMessage();

  /**
   * 国际化翻译方法
   */
  const { t } = useI18n();

  /**
   * 路由
   */
  const router = useRouter();
  const route = useRoute();

  const getCtMasterlist = (record) => {
    const params = { ...record };

    // 创建时间-搜索（后端要求拆开两个字段传）
    if (record.createTime) {
      const [createTimeStart, createTimeEnd] = record.createTime.split(',');
      params.createTimeStart = createTimeStart;
      params.createTimeEnd = createTimeEnd;
    }

    // 计划启动时间-搜索（后端要求拆开两个字段传）
    if (record.planStartTime) {
      const [planStartTimeStart, planStartTimeEnd] = record.planStartTime.split(',');
      params.planStartTimeStart = planStartTimeStart;
      params.planStartTimeEnd = planStartTimeEnd;
    }

    // 截止时间-搜索（后端要求拆开两个字段传）
    if (record.planEndTime) {
      const [planEndTimeStart, planEndTimeEnd] = record.planEndTime.split(',');
      params.planEndTimeStart = planEndTimeStart;
      params.planEndTimeEnd = planEndTimeEnd;
    }

    // 测试期间-搜索（后端要求拆开两个字段传）
    if (record.testPeriod) {
      const [testStartTimeStart, testStartTimeEnd] = record.testPeriod.split(',');
      params.testStartTimeStart = testStartTimeStart;
      params.testStartTimeEnd = testStartTimeEnd;
    }

    // 自动分配时间-搜索（后端要求拆开两个字段传）
    if (record.autoTime) {
      const [autoTimeStart, autoTimeEnd] = record.autoTime.split(',');
      params.autoTimeStart = autoTimeStart;
      params.autoTimeEnd = autoTimeEnd;
    }

    delete params.createTime;
    delete params.planStartTime;
    delete params.planEndTime;
    delete params.testPeriod;
    delete params.autoTime;
    return ctMasterlist(params);
  };

  /**
   * 表格上下文
   */
  const { tableContext } = useListPage({
    tableProps: {
      api: getCtMasterlist,
      columns: columns,
      canResize: true,
      // 常规查询条件
      formConfig: {
        schemas: searchFormSchema, // 传入搜索表单配置
        autoAdvancedCol: 2, // 超过3个字段就显示展开/收起按钮（默认是3）
        labelAlign: 'right', // 标签左对齐
        rowProps: { gutter: 30 },
        labelWidth: '110px', // 标签宽度
      },
      actionColumn: {
        width: 150,
        fixed: 'right',
        title: t('main.ct.操作'),
      },
    },

    // // 导出配置（需要时取消注释）
    // exportConfig: {
    //   url: getExportUrl,           // 导出接口 URL
    //   name: 'KCP控制点数据',        // 导出文件名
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

  /**
   * 操作栏
   */
  function getTableAction(record) {
    return [
      {
        label: t('sys.btn.编辑'),
        ifShow: record.state === 1 && record.oaState !== 1,
        onClick: () =>
          microHelper.forcePush({
            name: 'CTPlanForm',
            params: { type: 'edit', id: record.id },
            query: { tab: `${record.coding}-${t('main.ct.CT计划')}-${t('sys.btn.编辑')}` },
          }),
        auth: 'cssz:ct_plan:edit',
      },
      {
        label: t('sys.btn.删除'),
        ifShow: record.state === 1 && record.oaState !== 1,
        onClick: () => {
          handleDelete(record);
        },
        auth: 'cssz:ct_plan:del',
      },
      {
        label: t('main.ct.作废'),
        ifShow: record.state === 2 && record.oaState === 2,
        onClick: () => {
          handleVoidPlan(record);
        },
        auth: 'cssz:ct_plan:void',
      },
      // {
      //   label: t('main.ct.生成报告'),
      //   ifShow: record.state === 4 && record.reports !== 1,
      //   onClick: () => {
      //     handleGenerateReport(record);
      //   },
      //   auth: 'cssz:ct_plan:report',
      // },
      {
        label: t('main.ct.生成报告'),
        ifShow: record.state === 4 && record.reports !== 1,
        popConfirm: {
          title: t('main.ct.是否确认生成报告'),
          confirm: async () => {
            await handleGenerateReport(record);
          },
          placement: 'topLeft',
        },
        auth: 'cssz:ct_plan:report',
      },
    ];
  }

  /**
   * 删除事件
   */
  async function handleDelete(record) {
    const title = t('main.index.提示');
    const content = t('main.index.是否确认删除');
    Modal.confirm({
      title: title,
      content: content,
      okType: 'primary',
      async onOk() {
        await deleteOne({ id: record.id }, handleSuccess);
        await handleSuccess();
      },
      onCancel() {},
    });
  }

  /**
   * 作废
   */
  async function handleVoidPlan(record) {
    const title = t('main.index.提示');
    const content = t('main.ct.确认作废该条数据');
    Modal.confirm({
      title: title,
      content: content,
      okType: 'primary',
      async onOk() {
        await voidPlan({ id: record.id }, handleSuccess);
        await handleSuccess();
      },
      onCancel() {},
    });
  }

  /**
   * 生成报告
   */
  async function handleGenerateReport(record) {
    await generateReport({ id: record.id });
    createMessage.success(t('main.index.生成成功'));
    await handleSuccess();
  }

  /**
   * 成功回调
   */
  const handleSuccess = async () => {
    await nextTick();
    await reload();
  };

  /**
   * 下拉操作栏
   */
  function getDropDownAction(record) {
    const actions: any[] = [];

    // // 只有非启用状态才可以编辑（草稿、禁用状态可编辑）
    // if (record.status !== KcpStatus.ENABLED) {
    //   actions.push({
    //     label: t('sys.btn.编辑'),
    //     onClick: () =>
    //       router.push({
    //         name: 'KCPForm',
    //         params: { type: 'edit', id: record.id },
    //         query: { tab: `${t('main.index.KCP维护')}-${t('main.index.编辑')}` },
    //       }),
    //     // auth: 'kcp:kcp:edit',
    //   });
    // }

    // // 根据状态显示启用/禁用按钮
    // if (record.status === KcpStatus.ENABLED) {
    //   // 启用状态(1) → 显示禁用按钮
    //   actions.push({
    //     label: t('sys.btn.禁用'),
    //     popConfirm: {
    //       title: t('main.index.确认禁用'),
    //       confirm: () => handleToggleStatus(record.id),
    //       placement: 'topLeft',
    //     },
    //     // auth: 'kcp:kcp:disable',
    //   });
    // } else {
    //   // 非禁用状态 → 显示启用按钮
    //   actions.push({
    //     label: t('sys.btn.启用'),
    //     popConfirm: {
    //       title: t('main.index.确认启用'),
    //       confirm: () => handleToggleStatus(record.id),
    //       placement: 'topLeft',
    //     },
    //     // auth: 'kcp:kcp:enable',
    //   });
    // }

    // // 只有草稿(3)或禁用(2)状态时才显示删除按钮
    // if (record.status === KcpStatus.DRAFT || record.status === KcpStatus.DISABLED) {
    //   actions.push({
    //     label: t('sys.btn.删除'),
    //     popConfirm: {
    //       title: t('main.index.确认删除'),
    //       confirm: () => handleDelete(record.id),
    //       placement: 'topLeft',
    //     },
    //     // auth: 'kcp:kcp:delete',
    //   });
    // }

    return actions;
  }

  const [registerTable, { reload }, { rowSelection, selectedRowKeys }] = tableContext;

  const add = () => {
    microHelper.forcePush({ name: 'CTPlanForm', params: { type: 'add' }, query: { tab: `${t('main.ct.CT计划发起')}` } });
  };

  // 点击规则编码跳转详情
  const handleToDetail = (item) => {
    const id = item.id;
    microHelper.forcePush({
      name: 'CTPlanForm',
      params: { type: 'detail', id },
      query: { tab: `${item.coding}-${t('main.index.CT计划详情')}` },
    });
  };

  useEventBusListener('reloadPage', handleSuccess);
</script>

<style scoped></style>
