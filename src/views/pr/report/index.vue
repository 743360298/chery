<!-- PR报告 -->
<template>
  <a-layout class="p-[16px]">
    <a-layout-content class="bg-white m-0 min-h-[280px]">
      <!--引用表格-->
      <BasicTable @register="registerTable">
        <!--插槽:table标题-->
        <template #tableTitle> </template>
        <!--操作栏-->
        <template #action="{ record }">
          <TableAction :actions="getTableAction(record)" :dropDownActions="getDropDownAction()" />
        </template>
        <!--字段回显插槽-->
        <template v-slot:bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'reportCoding'">
            <a-button type="link" style="padding: 0" @click="handlePRReportToDetail(record)">
              {{ record.reportCoding }}
            </a-button>
          </template>
          <template v-if="column.dataIndex === 'coding'">
            <a-button type="link" style="padding: 0" @click="handlePrToDetail(record)">
              {{ record.coding }}
            </a-button>
          </template>
        </template>
      </BasicTable>
    </a-layout-content>
  </a-layout>
</template>

<script lang="ts" name="PRReportList" setup>
  import { nextTick, onMounted, onUnmounted, ref } from 'vue';
  import { useRouter } from 'vue-router';
  import { BasicTable, TableAction, ActionItem } from '@/components/Table';
  import { useListPage } from '@/hooks/system/useListPage';
  import { prReportList, publishPrReport } from './api';
  import { columns, useSearchSchemas } from './data';
  import { getRegOrgTree } from '@/views/rt/management/api';
  import { getDictItemsFromCache } from '@/utils/dict';
  import { useI18n } from '@/hooks/web/useI18n';

  const { t } = useI18n();

  /**
   * 路由
   */
  const router = useRouter();

  const { searchSchemas } = useSearchSchemas();

  const listApi = (record) => {
    const params = { ...record };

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

    return prReportList(params);
  };

  const { tableContext } = useListPage({
    tableProps: {
      api: listApi,
      columns: columns,
      canResize: true,
      showIndexColumn: true,
      // 常规查询条件
      formConfig: {
        schemas: searchSchemas, // 传入搜索表单配置
        autoAdvancedCol: 2, // 超过2个字段就显示展开/收起按钮
        labelAlign: 'right', // 标签右对齐
        rowProps: { gutter: 30 },
        labelWidth: '110px', // 标签宽度
      },
      actionColumn: {
        width: 100,
        fixed: 'right',
        title: t('sys.btn.操作'),
      },
    },
  });

  /**
   * 操作栏
   */
  function getTableAction(record): ActionItem[] {
    return [
      {
        label: t('sys.btn.发布'),
        ifShow: record.planStatusName === 'draftRelease' && record.reportApprovalStatus !== '审批中',
        popConfirm: {
          title: t('main.pr.是否确认发布'),
          confirm: async () => {
            await publishPrReport({
              id: record.id,
            });
            reload();
          },
          placement: 'topLeft',
        },
        auth: 'cssz:pr_report:push',
      },
    ];
  }

  /**
   * 下拉操作栏（更多）
   */
  function getDropDownAction(): ActionItem[] {
    return [];
  }

  const [registerTable, { reload }] = tableContext;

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

  const filterByType = (items: any[], targetType: number): any[] => {
    const result: any[] = [];
    items.forEach((item) => {
      if (item.type === targetType) {
        result.push({ label: item.title, value: item.unitCode });
      }
      if (item.children && Array.isArray(item.children)) {
        result.push(...filterByType(item.children, targetType));
      }
    });
    return result;
  };

  /**
   * 处理点击PR编码跳转到PR计划详情
   */
  const handlePrToDetail = (record) => {
    const id = record.prPlanId || record.id;
    const name = record.prName || record.name || record.coding;
    router.push({
      name: 'PlanInfo',
      params: { type: 'detail', id },
      query: { tab: `${name}-${t('main.pr.PR计划详情')}`, from: 'report' },
    });
  };

  const handlePRReportToDetail = (record: any) => {
    router.push({
      name: 'PRReportForm',
      params: { type: 'detail', id: record.id },
      query: { tab: `${record.reportCoding || record.reportCode || ''}-${t('main.pr.报告详情')}` },
    });
  };
</script>
