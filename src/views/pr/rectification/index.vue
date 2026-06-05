<!-- PR整改台账 -->
<template>
  <a-layout class="p-[16px]">
    <a-layout-content class="bg-white m-0 min-h-[280px] rectification-page">
      <!--引用表格-->
      <BasicTable @register="registerTable">
        <!--插槽:table标题-->
        <template #tableTitle>
          <!--<a-button type="primary" preIcon="ant-design:plus-outlined" @click="add"> {{ t('sys.btn.新增') }}</a-button>-->
          <!--<a-button type="primary" preIcon="ant-design:export-outlined" @click="onExportXls"> {{ t('sys.btn.导出') }}</a-button>-->
          <!--<j-upload-button type="primary" preIcon="ant-design:import-outlined" @click="onImportXls">{{ t('sys.btn.导入') }}</j-upload-button>-->
          <a-dropdown v-if="selectedRowKeys.length > 0">
            <!-- <template #overlay>
            <a-menu>
              <a-menu-item key="1" @click="batchHandleDelete">
                <Icon icon="ant-design:delete-outlined"></Icon>
                {{ t('sys.btn.删除') }}
              </a-menu-item>
            </a-menu>
          </template>
<a-button>{{ t('sys.btn.批量操作') }}
  <Icon icon="mdi:chevron-down"></Icon>
</a-button> -->
          </a-dropdown>
        </template>
        <!--操作栏-->
        <!--<template #action="{ record }">-->
        <!--  <TableAction :actions="getTableAction(record)" :dropDownActions="getDropDownAction(record)" />-->
        <!--</template>-->
        <!--字段回显插槽-->
        <template v-slot:bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'ctPlanCoding'">
            <a-button type="link" style="padding: 0" @click="handlePrToDetail(record)">
              {{ record.ctPlanCoding }}
            </a-button>
          </template>
          <template v-if="column.dataIndex === 'coding'">
            <a-button type="link" style="padding: 0" @click="handleRTToDetail(record)">
              {{ record.coding }}
            </a-button>
          </template>
          <template v-if="column.dataIndex === 'flawLevel'">
            <div class="level-item" :class="`flawLevel${record.flawLevel}`">{{ getTextFromDict(record.flawLevel, 'defect_level') }}</div>
          </template>
        </template>
      </BasicTable>
    </a-layout-content>
  </a-layout>
</template>

<script lang="ts" name="PRRectificationList" setup>
  import { useI18n } from '@/hooks/web/useI18n';
  import { useRouter } from 'vue-router';
  import { BasicTable } from '@/components/Table';
  import { useListPage } from '@/hooks/system/useListPage';
  import { list } from './api';
  import { columns, useSearchSchemas } from './data';
  import { getTextFromDict } from '@/utils/dict';

  /**
   * 国际化翻译方法
   */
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
    return list(params);
  };

  const { tableContext } = useListPage({
    tableProps: {
      api: listApi,
      columns: columns,
      canResize: true,
      showIndexColumn: true,
      showActionColumn: false,
      formConfig: {
        schemas: searchSchemas, // 传入搜索表单配置
        autoAdvancedCol: 2,
        labelAlign: 'right',
        rowProps: { gutter: 10 },
        labelWidth: 110,
      },
    },
  });

  /**
   * 操作栏
   */
  function getTableAction(record) {
    return [
      {
        label: t('sys.btn.查看'),
        onClick: () => {
          const tab = record.ctPlanCoding ? `${record.ctPlanCoding}-${t('main.pr.PR计划详情')}` : t('main.pr.PR计划详情');
          router.push({ name: 'PlanInfo', params: { type: 'detail', id: record.ctPlanId }, query: { tab, from: 'rectification' } });
        },
        // auth: 'pr:plan:detail',
      },
    ];
  }

  const [registerTable, { reload }, { rowSelection, selectedRowKeys }] = tableContext;

  // 点击缺陷编码跳转详情
  const handleRTToDetail = (record) => {
    const id = record.id;
    const name = record.name;
    router.push({
      name: 'RTForm',
      params: { type: 'detail', id },
      query: { tab: `${name}-${t('main.rt.RT管理详情')}` },
    });
  };

  // 点击PR计划编码跳转详情
  const handlePrToDetail = (record) => {
    const id = record.ctPlanId;
    const name = record.ctName || record.name;
    router.push({
      name: 'PlanInfo',
      params: { type: 'detail', id },
      query: { tab: `${name}-${t('main.pr.PR计划详情')}`, from: 'rectification' },
    });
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
      // 递归查找子节点
      if (item.children && Array.isArray(item.children)) {
        result.push(...filterByType(item.children, targetType));
      }
    });
    return result;
  };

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
</script>

<style lang="less" scoped>
  .rectification-page {
    .level-item {
      padding: 3px 15px;
      border-radius: 20px;
      color: white;
      display: inline;
    }

    .flawLevel1 {
      background-color: green;
    }

    .flawLevel2 {
      background-color: gold;
    }

    .flawLevel3 {
      background-color: red;
    }
  }

  :deep(.ant-table-thead th.kcp-table-action-header) {
    text-align: center !important;
  }
</style>
