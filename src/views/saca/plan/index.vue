<!-- Saca计划管理列表 -->
<template>
  <a-layout class="p-[16px]">
    <a-layout-content class="bg-white m-0 min-h-[280px] rectification-page">
      <!--引用表格-->
      <BasicTable @register="registerTable">
        <!--插槽:table标题-->
        <template #tableTitle>
          <a-button type="primary" preIcon="ant-design:plus-outlined" @click="add"> {{ t('sys.btn.新增') }}</a-button>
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
          <template v-if="column.dataIndex === 'coding'">
            <!-- 悬浮提示 -->
            <Tooltip :title="record.coding">
              <a style="cursor: pointer" @click="handleSacaPlanToDetail(record)">{{ record.coding }}</a>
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

<script lang="ts" name="SacaPlanList" setup>
  import { useI18n } from '@/hooks/web/useI18n';
  import { useRouter } from 'vue-router';
  import { BasicTable, TableAction, ActionItem } from '@/components/Table';
  import { useListPage } from '@/hooks/system/useListPage';
  import { getSacaPlanListApi, getExportUrl, getImportUrl, delSacaPlanApi, cancelSacaPlanApi } from './api';
  import { sacaPlanColumns, sacaPlanSearchForm } from './data';
  import { getTextFromDict } from '@/utils/dict';
  import microHelper from '/@/utils/microHelper';
  import { useEventBusListener } from '/@/hooks/web/useEventBusListener';

  import { useAssociated } from '@/hooks/web/useAssociated';

  const { handleAssociationList } = useAssociated();

  /**
   * 国际化翻译方法
   */
  const { t } = useI18n();

  /**
   * 路由
   */
  const router = useRouter();

  const getSacaPlanList = (record) => {
    const params = { ...record };

    // 评估期间-搜索（后端要求拆开两个字段传）
    if (record.assessPeriod) {
      const [assessStartTime, assessEndTime] = record.assessPeriod.split(',');
      params.assessStartTime = assessStartTime;
      params.assessEndTime = assessEndTime;
    }
    if (record.planStartTime) {
      const [planStartTimeStart, planStartTimeEnd] = record.planStartTime.split(',');
      params.planStartTimeStart = planStartTimeStart;
      params.planStartTimeEnd = planStartTimeEnd;
    }
    delete params.assessPeriod;
    delete params.planStartTime;
    return getSacaPlanListApi(params);
  };

  /**
   * 表格主要配置
   */
  const { tableContext, onExportXls, onImportXls } = useListPage({
    tableProps: {
      title: t('main.rt.RT管理列表'),
      // 表格获取列表数据接口
      api: getSacaPlanList,
      // 表格列配置
      columns: sacaPlanColumns,
      // 表格是否开启超出宽度省略号--插槽渲染的可能没有悬浮提示
      ellipsis: true,
      // 表格搜索栏配置
      formConfig: {
        schemas: sacaPlanSearchForm, // 传入搜索表单配置
        autoAdvancedCol: 2, // 常驻搜索栏（不折叠的搜索栏表单个数）
        labelAlign: 'right', // 标签左对齐
        rowProps: { gutter: 10 }, // 行间距
        labelWidth: 120, // 标签宽度自适应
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
    exportConfig: {
      //导出配置
      url: getExportUrl, //导出接口
      name: '导出文件名', //导出文件名
    },
    importConfig: {
      //导入配置
      url: getImportUrl, //导入接口
      success: () => reload(), //导入成功后刷新列表
    },
  });

  // 注册表格
  const [registerTable, { reload }] = tableContext;

  //新增按钮方法
  const add = () => {
    microHelper.forcePush({
      name: 'SacaPlanForm',
      params: { type: 'add' },
      query: { tab: `${t('main.saca.SACA计划')}-${t('sys.btn.新增')}` },
    });
    // router.push();
  };

  // 编辑按钮方法
  const handleSacaPlanToEdit = (record) => {
    microHelper.forcePush({
      name: 'SacaPlanForm',
      params: { type: 'edit', id: record.id },
      query: { tab: `${record.coding}-${t('main.saca.SACA计划')}-${t('sys.btn.编辑')}` },
    });
  };

  // 查看详情按钮方法
  const handleSacaPlanToDetail = (record) => {
    microHelper.forcePush({
      name: 'SacaPlanForm',
      params: { type: 'detail', id: record.id },
      query: { tab: `${record.coding}-${t('main.saca.SACA计划')}-${t('sys.btn.详情')}` },
    });
    // router.push();
  };

  // 查看任务按钮方法
  const handleSacaTask = (record) => {
    const params = {
      masterName: record.coding,
    };
    handleAssociationList(params, 'SacaTaskList');
  };

  // 删除按钮方法
  const delSacaPlan = (record) => {
    delSacaPlanApi({ id: record.id }).then(() => {
      reload();
    });
  };

  // 作废按钮方法
  const handleSacaPlanToInvalid = (record) => {
    cancelSacaPlanApi({ id: record.id }).then(() => {
      reload();
    });
  };

  /**
   * 表格操作栏所有按钮配置
   */
  function buildActionList(record) {
    const actions: ActionItem[] = [];
    if (record.state === '1' && record.oaState !== '1') {
      actions.push({
        label: t('sys.btn.编辑'),
        onClick: () => handleSacaPlanToEdit(record),
        // auth: 'Rt:Rt:detail',
      });
    }
    if (record.state === '1' && record.oaState !== '1') {
      actions.push({
        label: t('sys.btn.删除'),
        popConfirm: {
          title: t('main.saca.确认删除?'),
          confirm: () => delSacaPlan(record),
          placement: 'topLeft',
        },
        // auth: 'Rt:Rt:detail',
      });
    }
    if (record.state !== '1' && record.state === '2' && record.oaState !== '1') {
      actions.push({
        label: t('sys.btn.作废'),
        popConfirm: {
          title: t('main.saca.确认作废?'),
          confirm: () => handleSacaPlanToInvalid(record),
          placement: 'topLeft',
        },
        // auth: 'Rt:Rt:detail',
      });
    }
    if (record.state === '3' || record.state === '4') {
      actions.push({
        label: t('sys.btn.查看任务'),
        onClick: () => handleSacaTask(record),
        // auth: 'Rt:Rt:detail',
      });
    }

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

  useEventBusListener('reloadPage', reload);
</script>

<style scoped>
  :deep(.ant-table-thead th.kcp-table-action-header) {
    text-align: center !important;
  }
</style>
