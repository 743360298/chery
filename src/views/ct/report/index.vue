<!-- CT报告 -->
<template>
  <a-layout class="p-[16px]">
    <a-layout-content class="bg-white m-0 min-h-[280px]">
      <!--引用表格-->
      <BasicTable @register="registerTable">
        <!--插槽:table标题-->
        <template #tableTitle> </template>
        <!--操作栏-->
        <template #action="{ record }">
          <TableAction :actions="getTableAction(record)" />
        </template>
        <!--字段回显插槽-->
        <template v-slot:bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'attachment'">
            <!--文件字段回显插槽-->
          </template>
          <template v-if="column.dataIndex === 'reportCode'">
            <a-button type="link" @click="handleCTReportToDetail(record)" style="padding: 0" :title="record.reportCode">{{
              record.reportCode
            }}</a-button>
          </template>
        </template>
      </BasicTable>
    </a-layout-content>
  </a-layout>
</template>

<script lang="ts" name="CTReportList" setup>
  import { useI18n } from '@/hooks/web/useI18n';
  import { useRouter } from 'vue-router';
  import { BasicTable, TableAction } from '@/components/Table';
  import { useListPage } from '@/hooks/system/useListPage';
  import { ctReportList, publishCtReport } from './api';
  import { columns, searchFormSchemas } from './data';

  /**
   * 国际化翻译方法
   */
  const { t } = useI18n();

  /**
   * 路由
   */
  const router = useRouter();

  // 区间查询转化
  const getCtReportList = (record) => {
    const params = { ...record };
    if (record.testPeriod) {
      const [testStartTime, testEndTime] = record.testPeriod.split(',');
      params.testStartTime = testStartTime;
      params.testEndTime = testEndTime;
    }
    if (record.planStartTime) {
      const [planStartTime, planEndTime] = record.planStartTime.split(',');
      params.planStartTime = planStartTime;
      params.planEndTime = planEndTime;
    }
    if (record.planEndTime) {
      const [planEndTimeStart, planEndTimeEnd] = record.planEndTime.split(',');
      params.planEndTimeStart = planEndTimeStart;
      params.planEndTimeEnd = planEndTimeEnd;
    }
    delete params.createTime;
    delete params.planTime;
    return ctReportList(params);
  };

  /**
   * 表格上下文
   */
  const { tableContext } = useListPage({
    tableProps: {
      api: getCtReportList,
      columns: columns,
      canResize: true,
      showIndexColumn: true,
      // 常规查询条件
      formConfig: {
        schemas: searchFormSchemas, // 传入搜索表单配置
        autoAdvancedCol: 2, // 超过3个字段就显示展开/收起按钮（默认是3）
        labelAlign: 'right', // 标签左对齐
        rowProps: { gutter: 30 },
        labelWidth: '110px', // 标签宽度
      },
      actionColumn: {
        width: 100,
        fixed: 'right',
        title: t('main.ct.操作'),
      },
    },
  });

  /**
   * 操作栏
   */
  function getTableAction(record) {
    const actions: any[] = [];

    // 未发布状态可以发布
    if (!((record.releaseOaStatus === 2 && record.releaseStatus === 1) || record.releaseOaStatus === 1)) {
      actions.push({
        label: t('sys.btn.发布'),
        popConfirm: {
          title: t('main.pr.是否确认发布'),
          confirm: async () => {
            await publishCtReport({
              id: record.id,
            });
            reload();
          },
          placement: 'topLeft',
        },
        auth: 'cssz:ct_report:push',
      });
    }

    return actions;
  }

  const [registerTable, { reload }] = tableContext;

  const handleCTReportToDetail = (record: any) => {
    router.push({
      name: 'CTReportForm',
      params: { type: 'detail', id: record.id },
      query: { tab: `${record.reportCode}-${t('main.ct.CT报告查询详情')}` },
    });
  };
</script>

<style scoped></style>
