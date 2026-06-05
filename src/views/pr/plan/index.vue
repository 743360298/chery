<!-- PR计划管理列表 -->
<template>
  <a-layout class="p-[16px]">
    <a-layout-content class="bg-white m-0 min-h-[280px]">
      <!--引用表格-->
      <BasicTable @register="registerTable">
        <!--插槽:table标题-->
        <template #tableTitle>
          <a-button type="primary" preIcon="ant-design:plus-outlined" @click="handleAdd" v-has="canAdd">{{ t('main.btn.新增') }}</a-button>
        </template>
        <!--操作栏-->
        <template #action="{ record }">
          <TableAction :actions="getTableAction(record)" :dropDownActions="getDropDownAction()" />
        </template>
        <!--字段回显插槽-->
        <template v-slot:bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'coding'">
            <a-button type="link" @click="handleProjectCodeClick(record)" style="padding: 0" :title="record.coding">
              {{ record.coding }}
            </a-button>
          </template>
        </template>
      </BasicTable>
    </a-layout-content>
  </a-layout>
</template>

<script setup lang="ts" name="PRPlanList">
  /* eslint-disable max-lines */
  import { ref, onMounted, nextTick, onActivated } from 'vue';
  import { BasicTable, TableAction, ActionItem } from '@/components/Table';
  import { useListPage } from '@/hooks/system/useListPage';
  import { getPRPlanList, getRegOrgTree, deletePRPlan, invalidPRPlan, generateReport } from './api';
  import { columns, useSearchSchemas } from './data';
  import microHelper from '@/utils/microHelper';
  import { Modal } from 'ant-design-vue';
  import { getDictItemsFromCache } from '@/utils/dict';
  import { useI18n } from '@/hooks/web/useI18n';

  //按钮权限
  const canAdd = 'cssz:pr_plan:add';

  const { t } = useI18n();

  // 递归查找指定节点
  const findNodeByCode = (items: any[], targetCode: string, targetType?: number): any => {
    for (const item of items) {
      if (item.unitCode === targetCode && (!targetType || item.type === targetType)) {
        return item;
      }
      if (item.children && Array.isArray(item.children)) {
        const found = findNodeByCode(item.children, targetCode, targetType);
        if (found) return found;
      }
    }
    return null;
  };

  // 筛选指定类型的所有节点（递归）
  const filterByType = (items: any[], targetType: number): any[] => {
    const result: any[] = [];
    items.forEach((item) => {
      if (item.type === targetType) {
        result.push({
          label: item.title,
          value: item.unitCode,
        });
      }
      if (item.children && Array.isArray(item.children)) {
        result.push(...filterByType(item.children, targetType));
      }
    });
    return result;
  };

  const confirmWithModal = (title: string, content: string): Promise<boolean> =>
    new Promise((resolve) => {
      Modal.confirm({
        title,
        content,
        okType: 'primary',
        onOk: () => resolve(true),
        onCancel: () => resolve(false),
      });
    });

  const { searchSchemas } = useSearchSchemas();

  const listApi = (record) => {
    const params = { ...record };

    // 计划审视期间-搜索（后端要求拆开两个字段传）
    if (record.planAuditPeriod && record.planAuditPeriod.includes(',')) {
      const [planAuditPeriodStart, planAuditPeriodEnd] = record.planAuditPeriod.split(',');
      if (planAuditPeriodStart) params.planAuditPeriodStartInput = planAuditPeriodStart;
      if (planAuditPeriodEnd) params.planAuditPeriodEndInput = planAuditPeriodEnd;
    }

    // 计划启动时间-搜索（后端要求拆开两个字段传）
    if (record.planStartTimeRange && record.planStartTimeRange.includes(',')) {
      const [planStartTimeStart, planStartTimeEnd] = record.planStartTimeRange.split(',');
      if (planStartTimeStart) params.planStartTime_begin = planStartTimeStart;
      if (planStartTimeEnd) params.planStartTime_end = planStartTimeEnd;
    }

    // 创建时间-搜索（后端要求拆开两个字段传）
    if (record.createTime && record.createTime.includes(',')) {
      const [createTime_begin, createTime_end] = record.createTime.split(',');
      if (createTime_begin) params.createTime_begin = createTime_begin;
      if (createTime_end) params.createTime_end = createTime_end;
    }

    // 删除原始日期范围字段（已拆分为独立字段）
    delete params.planAuditPeriod;
    delete params.planStartTimeRange;
    delete params.createTime;

    if (record.mainBody) {
      const splitIntoChunks = (str: string): string[] => {
        return str.match(/.{1,4}/g) || [];
      };
      const [regionName, countryName, companyName, unitName] = splitIntoChunks(record.mainBody);
      params.regionName = regionName;
      params.countryName = countryName ? [regionName, countryName].filter(Boolean).join('') : '';
      params.companyName = companyName ? [regionName, countryName, companyName].filter(Boolean).join('') : '';
      params.unitName = unitName ? [regionName, countryName, companyName, unitName].filter(Boolean).join('') : '';

      delete params.mainBody;
    }

    return getPRPlanList(params);
  };

  /**
   * 表格上下文
   */
  const { tableContext } = useListPage({
    tableProps: {
      // api: async (params) => {
      //   const processedParams = getPRPlanListParams(params);
      //   const res = await getPRPlanList(processedParams);
      //   return {
      //     records: res?.records || [],
      //     total: res?.total || 0,
      //   };
      // },
      api: listApi,
      columns: columns,
      canResize: true,
      // 常规查询条件
      formConfig: {
        schemas: searchSchemas, // 传入搜索表单配置
        autoAdvancedCol: 2, // 超过3个字段就显示展开/收起按钮（默认是3）
        labelAlign: 'right', // 标签右对齐
        rowProps: { gutter: 10 },
        labelWidth: 105, // 标签宽度
      },
      actionColumn: {
        width: 120,
        fixed: 'right',
        title: t('sys.btn.操作'),
        align: 'left',
      },
    },
  });

  /**
   * 操作栏
   */
  function getTableAction(record): ActionItem[] {
    // 使用原始状态值进行比较，不要使用翻译后的值
    const editableStatuses = ['draft', 'inProgress', 'reviewing'];
    const isDraft = record.planStatusName === 'draft';
    const isApprovalEmptyOrRejected = !record.planApprovalStatus || record.planApprovalStatus === '审批拒绝';

    return [
      {
        label: t('sys.btn.编辑'),
        ifShow: editableStatuses.includes(record.planStatusName),
        onClick: () => {
          const tab =
            record.planStatusName === 'draft'
              ? t('main.pr.PR计划编辑')
              : record.coding
                ? `${record.coding}-${t('main.pr.PR执行待办')}`
                : t('main.pr.PR执行待办');
          microHelper.forcePush({
            name: 'PlanInfo',
            params: { type: 'edit', id: record.id },
            query: {
              tab,
              from: 'plan',
            },
          });
        },
        auth: 'cssz:pr_plan:edit',
      },
      {
        label: t('sys.btn.删除'),
        ifShow: isDraft && isApprovalEmptyOrRejected,
        onClick: () => {
          handleDelete(record);
        },
        auth: 'cssz:pr_plan:del',
      },
      {
        label: t('main.pr.生成报告'),
        ifShow: record.planStatusName === 'completed',
        onClick: () => {
          handleGenerateReport(record);
        },
        auth: 'cssz:pr_plan:report',
      },
      {
        label: t('main.pr.作废'),
        ifShow: record.planStatusName === 'auditing',
        onClick: () => {
          handleVoid(record);
        },
        auth: 'cssz:pr_plan:void',
      },
    ];
  }

  /**
   * 下拉操作栏（更多）
   */
  function getDropDownAction(): ActionItem[] {
    return [];
  }

  /**
   * 删除事件
   */
  function handleDelete(record: any) {
    if (!record?.id) return;
    const doDelete = async () => {
      try {
        const confirmed = await confirmWithModal(t('main.basic.提示'), t('main.pr.确定删除该草稿计划吗？'));
        if (!confirmed) return;
        await deletePRPlan(record.id);
        await reload();
      } catch (err) {}
    };
    doDelete();
  }

  /**
   * 作废
   */
  function handleVoid(record: any) {
    if (!record?.id) return;
    const doInvalid = async () => {
      try {
        const confirmed = await confirmWithModal(t('main.basic.提示'), t('main.pr.确认作废该条数据？'));
        if (!confirmed) return;
        await invalidPRPlan(record.id);
        await reload();
      } catch (err) {}
    };
    doInvalid();
  }

  /**
   * 生成报告（占位）
   */
  async function handleGenerateReport(record: any) {
    try {
      await generateReport(record.id);
      await reload();
    } catch (err) {}
  }

  const [registerTable, { reload, getForm }] = tableContext;

  const handleAdd = () => {
    microHelper.forcePush({
      name: 'PlanInfo',
      params: { type: 'add' },
      query: {
        tab: t('main.pr.PR计划发起'),
        from: 'plan',
      },
    });
  };

  // 点击PR项目编码跳转详情
  const handleProjectCodeClick = (record: any) => {
    const tab = record.coding ? `${record.coding}-${t('main.pr.PR计划详情')}` : t('main.pr.PR计划详情');
    microHelper.forcePush({
      name: 'PlanInfo',
      params: { type: 'detail', id: record.id },
      query: {
        tab,
        from: 'plan',
      },
    });
  };
</script>

<style lang="less" scoped>
  @import './index.less';
</style>
