<!-- CT整改台账 -->
<template>
  <a-layout class="p-[16px]">
    <a-layout-content class="bg-white m-0 min-h-[280px] ct-rectification-page">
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
          <a-button
            >{{ t('sys.btn.批量操作') }}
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
          <template v-if="column.dataIndex === 'coding'">
            <a-button type="link" @click="handleRTToDetail(record)" style="padding: 0" :title="record.coding">{{ record.coding }}</a-button>
          </template>
          <template v-if="column.dataIndex === 'ctPlanCoding'">
            <a-button type="link" @click="handleCtToDetail(record)" style="padding: 0" :title="record.ctPlanCoding">{{
              record.ctPlanCoding
            }}</a-button>
          </template>
          <template v-if="column.dataIndex === 'flawLevel'">
            <div class="level-item" :class="`flawLevel${record.flawLevel}`">{{ getTextFromDict(record.flawLevel, 'defect_level') }}</div>
          </template>
        </template>
      </BasicTable>
    </a-layout-content>
  </a-layout>
</template>

<script lang="ts" name="CTRectificationList" setup>
  import { useI18n } from '@/hooks/web/useI18n';
  import { useRouter } from 'vue-router';
  import { BasicTable } from '@/components/Table';
  import { useListPage } from '@/hooks/system/useListPage';
  import { list } from './api';
  import { columns, useSearchSchemas } from './data';
  import { getTextFromDict } from '@/utils/dict';
  import { onMounted, onUnmounted, ref, nextTick } from 'vue';
  import { getRegOrgTree } from '@/views/rt/management/api';
  import microHelper from '@/utils/microHelper';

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

  /**
   * 表格上下文
   */
  const { tableContext } = useListPage({
    tableProps: {
      api: listApi,
      columns: columns,
      canResize: true,
      showIndexColumn: true,
      showActionColumn: false,
      // 常规查询条件
      formConfig: {
        schemas: searchSchemas, // 传入搜索表单配置
        autoAdvancedCol: 3, // 超过3个字段就显示展开/收起按钮（默认是3）
        labelAlign: 'right', // 标签左对齐
        rowProps: { gutter: 10 },
        labelWidth: 110, // 标签宽度自适应
      },
      // actionColumn: {
      //   width: 100,
      //   fixed: 'right',
      //   title: t('main.ct.操作'),
      // },
    },
  });

  /**
   * 操作栏
   */
  function getTableAction(record) {
    return [
      {
        label: t('sys.btn.查看'),
        onClick: () => router.push({ name: 'KCPForm', params: { type: 'detail', id: record.id } }),
        // auth: 'kcp:kcp:detail',
      },
    ];
  }

  const [registerTable, { reload }, { rowSelection, selectedRowKeys }] = tableContext;

  // 点击缺陷编码跳转详情
  const handleRTToDetail = (item) => {
    const id = item.id;
    const name = item.name;
    microHelper.forcePush({
      name: 'RTForm',
      params: { type: 'detail', id },
      query: { tab: `${item.name}-${t('main.rt.RT管理详情')}` },
    });
  };

  // 点击CT编码跳转详情
  const handleCtToDetail = (item) => {
    const id = item.ctTaskId;
    const ctName = item.ctName;
    microHelper.forcePush({
      name: 'CTTaskForm',
      params: { type: 'detail', id, step: 3 },
      query: { tab: `${item.ctName}-${t('main.ct.CT计划详情')}` },
    });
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
  .ct-rectification-page {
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
