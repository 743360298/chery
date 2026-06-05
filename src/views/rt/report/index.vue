<!-- RT管理 -->
<template>
  <a-layout class="p-[16px]">
    <a-layout-content class="bg-white m-0 min-h-[280px] rt-report-page">
      <!--引用表格-->
      <BasicTable @register="registerTable">
        <!--插槽:table标题-->
        <template #tableTitle>
          <!--<a-button type="primary" preIcon="ant-design:plus-outlined" @click="addRT"> {{ t('sys.btn.新增') }}</a-button>-->
          <!-- <a-button type="primary" preIcon="ant-design:export-outlined" @click="onExportXls"> {{ t('sys.btn.导出') }}</a-button>
            <j-upload-button type="primary" preIcon="ant-design:import-outlined" @click="onImportXls">{{ t('sys.btn.导入') }}</j-upload-button> -->
        </template>
        <!--操作栏-->
        <template #action="{ record }">
          <TableAction :actions="getTableAction(record)" :dropDownActions="getDropDownAction(record)" />
        </template>
        <!--字段回显插槽-->
        <template v-slot:bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'attachment'">
            <!--文件字段回显插槽-->
          </template>
          <template v-if="column.dataIndex === 'reportCode'">
            <Tooltip :title="record.reportCode">
              <a
                style="cursor: pointer; display: inline-block; max-width: 100%; overflow: hidden; white-space: nowrap; text-overflow: ellipsis"
                :title="record.reportCode"
                @click="handleReportToDetail(record)"
              >
                {{ record.reportCode }}
              </a>
            </Tooltip>
          </template>
          <template v-if="column.dataIndex === 'flawLevel'">
            <div class="level-item" :class="`flawLevel${record.flawLevel}`">{{ getTextFromDict(record.flawLevel, 'defect_level') }}</div>
          </template>
        </template>
      </BasicTable>
    </a-layout-content>
  </a-layout>
</template>

<script lang="ts" name="RTManagement" setup>
  import { useI18n } from '@/hooks/web/useI18n';
  import { useRouter } from 'vue-router';
  import { BasicTable, TableAction, ActionItem } from '@/components/Table';
  import { useListPage } from '@/hooks/system/useListPage';
  import { getReportManagementList, publishReport } from './api';
  import { columns, useSearchSchemas } from './data';
  import { nextTick, onActivated, onMounted, ref } from 'vue';
  import { getRegOrgTree } from '@/views/rt/management/api';
  import { getTextFromDict } from '@/utils/dict';
  import { useMessage } from '@/hooks/web/useMessage';
  const { createMessage } = useMessage();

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

  /**
   * 所有操作栏按钮列表
   */
  function buildActionList(record) {
    const actions: any[] = [];

    // 未发布状态可以发布
    if (record.releaseStatus !== 1) {
      actions.push({
        label: t('sys.btn.发布'),
        popConfirm: {
          title: t('main.pr.是否确认发布'),
          confirm: async () => {
            await publishReport({
              id: record.id,
            });
            createMessage.success(t('main.rt.发布成功'));
            reload();
          },
          placement: 'topLeft',
        },
        auth: 'cssz:rt_report:push',
      });
    }

    return actions;
  }

  function splitActions(actions: ActionItem[]) {
    // 如果按钮刚好是两个，判断一下第二个按钮的label属性是几个字符，如果是4个及以上就放到更多里面，如果不是则两个按钮正常现在常驻
    if (actions.length === 2) {
      const secondLabel = actions[1].label as string;
      if (secondLabel && secondLabel.length >= 4) {
        return {
          actions: actions.slice(0, 1),
          dropDownActions: actions.slice(1),
        };
      }
      return {
        actions,
        dropDownActions: [],
      };
    }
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

  function getTableAction(record): ActionItem[] {
    const allActions = buildActionList(record);
    return splitActions(allActions).actions;
  }

  /**
   * 下拉操作栏
   */
  function getDropDownAction(record): ActionItem[] {
    const allActions = buildActionList(record);
    return splitActions(allActions).dropDownActions;
  }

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

    return getReportManagementList(params);
  };

  /**
   * 表格上下文
   */
  const { tableContext } = useListPage({
    tableProps: {
      title: 'RT报告查询',
      api: listApi,
      columns: columns,
      canResize: true,
      // 常规查询条件
      formConfig: {
        schemas: searchSchemas, // 传入搜索表单配置
        autoAdvancedCol: 2, // 超过3个字段就显示展开/收起按钮（默认是3）
        labelAlign: 'right', // 标签左对齐
        rowProps: { gutter: 30 },
        labelWidth: 105, // 标签宽度自适应
      },
      actionColumn: {
        width: 100,
        fixed: 'right',
        title: t('layout.company.操作'),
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

  const [registerTable, { reload }] = tableContext;

  // const addRT = () => {
  //   router.push({ name: 'ReportForm', params: { type: 'add' }, query: { tab: `${t('main.rt.RT报告')}-${t('main.index.新增')}` } });
  // };

  // 点击报告编码跳转详情
  const handleReportToDetail = (record: any) => {
    router.push({
      name: 'ReportForm',
      params: { type: 'detail', id: record.id },
      query: { tab: `${record.name}-${t('main.rt.RT报告')}-${t('sys.btn.查看')}` },
    });
  };
</script>

<style lang="less" scoped>
  .rt-report-page {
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
  :deep(.ant-table-thead th.rt-table-action-header) {
    text-align: center !important;
  }
</style>
