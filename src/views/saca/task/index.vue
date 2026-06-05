<!-- Saca任务管理列表 -->
<template>
  <a-layout class="p-[16px]">
    <a-layout-content class="bg-white m-0 min-h-[280px]">
      <!--引用表格-->
      <BasicTable @register="registerTable" @reset="resetForm" ref="tableRef">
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
          <TableAction :actions="getTableAction(record)" :dropDownActions="getDropDownAction(record)" />
        </template>
        <!--字段回显插槽-->
        <template v-slot:bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'coding'">
            <Tooltip :title="record.coding">
              <a-button type="link" @click="taskDetails(record)" style="padding: 0" :title="record.coding">{{ record.coding }}</a-button>
            </Tooltip>
          </template>
          <!-- <template v-if="column.dataIndex === 'masterCoding'">
            <Tooltip :title="record.masterCoding">
              <a-button type="link" @click="planDetails(record)" style="padding: 0" :title="record.masterCoding">{{ record.masterCoding }}</a-button>
            </Tooltip>
          </template> -->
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
    </a-layout-content>
  </a-layout>
</template>

<script lang="ts" name="SacaTaskList" setup>
  /* eslint-disable max-lines */
  import { nextTick, onActivated, onMounted, onUnmounted, ref } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { useRouter } from 'vue-router';
  import { BasicTable, TableAction, ActionItem } from '@/components/Table';
  import { useListPage } from '@/hooks/system/useListPage';
  import { list, generateReportApi } from './api';
  import { columns, useSearchSchemas, taskSearchFormSchema } from './data';
  import { AlertOutlined } from '@ant-design/icons-vue';
  import { getRegOrgTree } from '@/views/rt/management/api';
  import { useEventBusListener } from '/@/hooks/web/useEventBusListener';
  import microHelper from '/@/utils/microHelper';
  import { useAssociated } from '@/hooks/web/useAssociated';
  import { useMessage } from '@/hooks/web/useMessage';
  const { createMessage } = useMessage();

  const { setSearchForm, removeSearchForm } = useAssociated();
  const { handleAssociationList } = useAssociated();

  const tableRef = ref<InstanceType<typeof BasicTable> | null>(null);

  /**
   * 国际化翻译方法
   */
  const { t } = useI18n();

  /**
   * 路由
   */
  const router = useRouter();

  // const searchFormSchema = ref(taskSearchFormSchema);

  const openModal = ref(false);

  const listApi = (record) => {
    const params = { ...record };
    if (record.testStartTime) {
      const [testStartTimeStart, testStartTimeEnd] = record.testStartTime.split(',');
      params.testStartTimeStart = testStartTimeStart;
      params.testStartTimeEnd = testStartTimeEnd;
    }
    if (record.assessYear) {
      const [assessStartYear, assessEndYear] = record.assessYear.split(',');
      params.assessStartYear = assessStartYear;
      params.assessEndYear = assessEndYear;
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

    delete params.assessYear;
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
      },
      // 表格操作栏配置
      actionColumn: {
        width: 140,
        fixed: 'right',
        title: t('layout.company.操作'),
        align: 'left', // ✅ 在这里设置对齐方式
        customHeaderCell: () => ({
          class: 'kcp-table-action-header',
        }),
      },
    },
  });

  const generateReport = async (record) => {
    try {
      const res = await generateReportApi({ id: record.id });
      // 使用 res.code 判断是否成功
      if (res && res.code === 200) {
        createMessage.success(t('main.saca.生成报告成功'));
        reload();
      } else {
        createMessage.error(res?.message || t('main.saca.生成报告失败'));
      }
    } catch {}
  };

  const taskEdit = (record) => {
    microHelper.forcePush({
      name: 'SacaTaskForm',
      params: { type: 'edit', id: record.id },
      query: { tab: `${record.coding}-${t('main.saca.SACA任务')}-${t('sys.btn.编辑')}` },
    });
  };

  const taskDetails = (record) => {
    router.push({
      name: 'SacaTaskForm',
      params: { type: 'detail', id: record.id },
      query: { tab: `${record.coding}-${t('main.saca.SACA任务')}-${t('sys.btn.详情')}` },
    });
  };
  const planDetails = (record) => {
    const params = {
      masterName: record.masterCoding,
    };
    handleAssociationList(params, 'SacaPlanList');
  };
  const todo = (record) => {
    microHelper.forcePush({
      name: 'SacaTaskToDo',
      params: { type: 'edit', id: record.id },
      query: { tab: `${record.coding}-${t('main.saca.舞弊合规待办')}-${t('sys.btn.编辑')}` },
    });
  };

  /**
   * 表格操作栏所有按钮配置
   */
  function buildActionList(record) {
    const actions: ActionItem[] = [];

    if (record.stage !== '6' && record.oaState !== '1' && record.state === '1') {
      actions.push({
        label: t('sys.btn.编辑'),
        onClick: () => taskEdit(record),
        // auth: 'Rt:Rt:detail',
      });
    }

    if (record.reports !== '1' && record.state !== '1') {
      actions.push({
        label: t('main.saca.生成报告'),
        onClick: () => generateReport(record),
        // auth: 'Rt:Rt:detail',
      });
    }

    // actions.push({
    //   label: t('main.saca.SACA计划待办'),
    //   onClick: () => todo(record),
    //   // auth: 'Rt:Rt:detail',
    // });

    return actions;
  }

  // 将表格操作栏所有按钮配置分类为常驻按钮和下拉按钮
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

  // 获取表格操作栏‘常驻按钮’-通过splitActions方法分类后，返回常驻操作栏按钮
  function getTableAction(record): ActionItem[] {
    const allActions = buildActionList(record);
    return splitActions(allActions).actions;
  }

  // 获取表格操作栏’下拉按钮‘-通过splitActions方法分类后，返回下拉操作栏按钮
  function getDropDownAction(record): ActionItem[] {
    const allActions = buildActionList(record);
    return splitActions(allActions).dropDownActions;
  }

  const [registerTable, { reload, getForm }, { rowSelection, selectedRowKeys }] = tableContext;

  // 点击规则编码跳转详情
  const handleToDetail = (event: CustomEvent) => {
    const id = event.detail.id;
    router.push({
      name: 'SacaTaskForm',
      params: { type: 'detail', id, step: event.detail.stage },
      query: { tab: `${event.detail.taskCoding}-${t('main.index.CT执行待办')}` },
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

  const resetForm = async () => {
    await nextTick();
    await tableRef.value.resetDefaultValue('coding');
    await reload();
  };

  const applyAssociatedSearch = async () => {
    await nextTick();
    const associated = setSearchForm();
    if (!associated) {
      return;
    }

    const form = getForm();
    await form.setFieldsValue({
      coding: associated.masterName,
    });

    await reload();
    removeSearchForm();
  };

  onActivated(async () => {
    await applyAssociatedSearch();
  });

  // 监听事件
  onMounted(async () => {
    // await applyAssociatedSearch();
  });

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
  :deep(.ant-table-thead th.kcp-table-action-header) {
    text-align: center !important;
  }
</style>
