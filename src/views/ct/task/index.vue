<!-- CT任务管理列表 -->
<template>
  <a-layout class="p-[16px]">
    <a-layout-content class="bg-white m-0 min-h-[280px]">
      <!--引用表格-->
      <BasicTable @register="registerTable">
        <!--插槽:table标题-->
        <template #tableTitle>
          <!--<a-button type="primary" @click="openModal = true"> {{ t('main.ct.转交') }}</a-button>-->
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
          <TableAction :actions="getTableAction(record)" />
        </template>
        <!--字段回显插槽-->
        <template v-slot:bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'taskCoding'">
            <a-button type="link" @click="handleToDetail(record)" style="padding: 0" :title="record.taskCoding">{{ record.taskCoding }}</a-button>
          </template>
          <template v-if="column.dataIndex === 'alertStatus'">
            <!--文件字段回显插槽-->
            <!--告警状态：1-红灯,2-黄灯,3-绿灯-->
            <a-tooltip>
              <template #title v-if="record.remainingDays && record.remainingDays !== '0'"
                >{{ t('main.ct.剩余天数') }}：{{ record.remainingDays }}</template
              >
              <AlertOutlined :class="`color-${record.alertStatus}`" />
            </a-tooltip>
          </template>
        </template>
      </BasicTable>

      <TaskForwardModal v-model="openModal" :key="openModal" />
    </a-layout-content>
  </a-layout>
</template>

<script lang="ts" name="CTTaskList" setup>
  import { nextTick, onMounted, ref, toRef, useTemplateRef } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { useRouter } from 'vue-router';
  import { BasicTable, TableAction } from '@/components/Table';
  import { useListPage } from '@/hooks/system/useListPage';
  import { list } from './api';
  import { columns, useSearchSchemas } from './data';
  import { AlertOutlined } from '@ant-design/icons-vue';
  import TaskForwardModal from './TaskForwardModal.vue';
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

  const openModal = ref(false);

  const listApi = (record) => {
    const params = { ...record };
    if (record.createTime) {
      const [createTimeStart, createTimeEnd] = record.createTime.split(',');
      params.createTimeStart = createTimeStart;
      params.createTimeEnd = createTimeEnd;
    }
    if (record.completeTime) {
      const [completeTimeStart, completeTimeEnd] = record.completeTime.split(',');
      params.completeTimeStart = completeTimeStart;
      params.completeTimeEnd = completeTimeEnd;
    }
    if (record.planEndTime) {
      const [planEndTimeStart, planEndTimeEnd] = record.planEndTime.split(',');
      params.planEndTimeStart = planEndTimeStart;
      params.planEndTimeEnd = planEndTimeEnd;
    }
    if (record.planStartTime) {
      const [planStartTimeStart, planStartTimeEnd] = record.planStartTime.split(',');
      params.planStartTimeStart = planStartTimeStart;
      params.planStartTimeEnd = planStartTimeEnd;
    }
    if (record.testStartTime) {
      const [testStartTimeStart, testStartTimeEnd] = record.testStartTime.split(',');
      params.testStartTimeStart = testStartTimeStart;
      params.testStartTimeEnd = testStartTimeEnd;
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
    delete params.completeTime;
    delete params.planEndTime;
    delete params.planStartTime;
    delete params.testStartTime;
    return list(params);
  };

  const { searchSchemas } = useSearchSchemas();

  /**
   * 表格上下文
   */
  const { tableContext } = useListPage({
    tableProps: {
      api: listApi,
      columns: columns,
      canResize: true,
      // 常规查询条件
      formConfig: {
        schemas: searchSchemas, // 传入搜索表单配置
        autoAdvancedCol: 2, // 超过2个字段就显示展开/收起按钮（默认是3）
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
    return [
      {
        label: t('sys.btn.编辑'),
        ifShow: record.stage_dictText !== 'CT结束',
        onClick: () =>
          microHelper.forcePush({
            name: 'CTTaskForm',
            params: { type: 'edit', id: record.id },
            query: { tab: `${record.taskCoding}-${t('main.ct.CT执行待办')}` },
          }),
        auth: 'cssz:ct_task:edit',
      },
    ];
  }

  const [registerTable, { reload }, { rowSelection, selectedRowKeys }] = tableContext;

  // 点击规则编码跳转详情
  const handleToDetail = (item) => {
    const id = item.id;
    microHelper.forcePush({
      name: 'CTTaskForm',
      params: { type: 'detail', id },
      query: { tab: `${item.taskCoding}-${t('main.index.CT执行待办')}` },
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

  useEventBusListener('reloadPage', reload);
</script>

<style scoped lang="less">
  .color-1 {
    color: red;
  }
  .color-2 {
    color: gold;
  }
  .color-3 {
    color: green;
  }
</style>
