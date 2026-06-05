<!-- SACA报告 -->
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
          <template v-if="column.dataIndex === 'releaseStatus'">
            <Tooltip :title="record.releaseStatus">
              <span>
                {{ record.releaseOaStatus !== '2' ? '' : render.renderSwitch(record.releaseStatus, getDictItemsFromCache('release_status')) }}
              </span>
            </Tooltip>
          </template>
          <template v-if="column.dataIndex === 'publisherName'">
            <Tooltip :title="record.releaseStatus">
              <span> {{ record.releaseOaStatus !== '2' ? '' : record.publisherName }}</span>
            </Tooltip>
          </template>
          <template v-if="column.dataIndex === 'reportCode'">
            <a-button type="link" @click="handleSACAReportToDetail(record)" style="padding: 0" :title="record.reportCode">{{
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
  import { sacaReportList, publishSacaReport } from './api';
  import { getRegOrgTree } from '@/views/rt/management/api';
  import { columns, useSearchSchemas } from './data';
  import { getDictItemsFromCache } from '@/utils/dict';
  import { render } from '@/utils/common/renderUtils';

  /**
   * 国际化翻译方法
   */
  const { t } = useI18n();

  /**
   * 路由
   */
  const router = useRouter();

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
      // 递归查找子节点
      if (item.children && Array.isArray(item.children)) {
        result.push(...filterByType(item.children, targetType));
      }
    });
    return result;
  };

  // 区间查询转化
  const getSacaReportList = (record) => {
    const params = { ...record };
    if (record.planStartTime) {
      const [planStartTimeStart, planStartTimeEnd] = record.planStartTime.split(',');
      params.planStartTimeStart = planStartTimeStart;
      params.planStartTimeEnd = planStartTimeEnd;
    }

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

    delete params.createTime;
    delete params.planTime;
    return sacaReportList(params);
  };

  const { searchSchemas } = useSearchSchemas();

  /**
   * 表格上下文
   */
  const { tableContext } = useListPage({
    tableProps: {
      api: getSacaReportList,
      columns: columns,
      canResize: true,
      showIndexColumn: true,
      // 常规查询条件
      formConfig: {
        schemas: searchSchemas, // 传入搜索表单配置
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
    if (record.releaseStatus === '2') {
      actions.push({
        label: t('sys.btn.发布'),
        popConfirm: {
          title: t('main.pr.是否确认发布'),
          confirm: async () => {
            await publishSacaReport({
              id: record.id,
            });
            reload();
          },
          placement: 'topLeft',
        },
        // auth: 'kcp:kcp:edit',
      });
    }

    return actions;
  }

  const [registerTable, { reload }] = tableContext;

  const handleSACAReportToDetail = (record: any) => {
    router.push({
      name: 'SacaReportForm',
      params: { type: 'detail', id: record.id },
      query: { tab: `${record.reportCode}-${t('main.saca.SACA报告查询详情')}` },
    });
  };
</script>
