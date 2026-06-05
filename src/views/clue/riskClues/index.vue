<!-- 内控线索 -->
<template>
  <a-layout class="p-[16px]">
    <a-layout-content class="bg-white m-0 min-h-[280px]">
      <!--引用表格-->
      <BasicTable @register="registerTable" :rowSelection="rowSelection">
        <!--插槽:table标题-->
        <template #tableTitle>
          <a-button type="primary" preIcon="ant-design:plus-outlined" @click="forward"> {{ t('main.clue.移交') }}</a-button>
          <a-dropdown v-if="selectedRowKeys.length > 0">
            <!--<template #overlay>-->
            <!--  <a-menu>-->
            <!--    <a-menu-item key="1" @click="batchHandleDelete">-->
            <!--      <Icon icon="ant-design:delete-outlined"></Icon>-->
            <!--      {{ t('sys.btn.删除') }}-->
            <!--    </a-menu-item>-->
            <!--  </a-menu>-->
            <!--</template>-->
            <!--<a-button-->
            <!--  >{{ t('sys.btn.批量操作') }}-->
            <!--  <Icon icon="mdi:chevron-down"></Icon>-->
            <!--</a-button>-->
          </a-dropdown>
        </template>
        <!--操作栏-->
        <template #action="{ record }">
          <TableAction :actions="getTableAction(record)" />
        </template>
        <!--字段回显插槽-->
        <template v-slot:bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'attachment'">
            <!--文件字段回显插槽-->
            <!-- <span v-if="!text" style="font-size: 12px; font-style: italic">{{ t('sys.form.无文件') }}</span>
        <a-button v-else :ghost="true" type="primary" preIcon="ant-design:download-outlined" size="small" @click="downloadFile(text)">{{
          t('sys.btn.下载')
        }}</a-button> -->
          </template>
          <template v-if="column.dataIndex === 'riskName'">
            <a v-if="record.state === '1'" @click="handleToForm(record)" :title="record.riskName">{{ record.riskName }}</a>
            <template v-else>{{ record.riskName }}</template>
          </template>
        </template>
      </BasicTable>
    </a-layout-content>
  </a-layout>

  <DeliverToModal v-model="openModal" :key="openModal" :ids="selectedRowKeys" @change="reload()" />
</template>

<script lang="ts" name="RiskClues" setup>
  import DeliverToModal from './components/DeliverToModal.vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { useRouter } from 'vue-router';
  import { BasicTable, TableAction } from '@/components/Table';
  import { useListPage } from '@/hooks/system/useListPage';
  import { reopenApi, riskCluesApi } from './api';
  import { RuleColumns, RuleSearchFormSchemas } from './data';
  import { onMounted, onUnmounted, nextTick, onActivated, ref } from 'vue';
  import microHelper from '@/utils/microHelper';
  import { useEventBusListener } from '@/hooks/web/useEventBusListener';
  import { navigateToRiskInfo } from '@/views/clue/riskClues/riskNavigation';
  import microConfirm from '@/utils/microConfirm';
  import { useMessage } from '@/hooks/web/useMessage';

  const openModal = ref(false);
  const { createMessage } = useMessage();

  /**
   * 国际化翻译方法
   */
  const { t } = useI18n();

  /**
   * 路由
   */
  const router = useRouter();

  /**
   * 操作栏
   */
  function getTableAction(record) {
    const actions: any[] = [];
    if (record.state !== '1') {
      actions.push({
        label: t('sys.btn.编辑'),
        onClick: () => handleToForm(record, 'edit'),
      });
    }
    if (+record.needRectify === 2 && +record.state === 1) {
      actions.push({
        label: t('main.clue.重新打开'),
        onClick: () => handleReopen(record),
      });
    }

    return actions;
  }

  const handleReopen = async (record) => {
    const isSubmit = await microConfirm.confirmSubmission('是否确认重新打开该风险信息？', '提示');
    if (!isSubmit) return;
    await reopenApi({ id: record.id });
    await handleToForm(record, 'edit');
    await reload();
  };

  const forward = () => {
    if (selectedRowKeys.value.length === 0) {
      return createMessage.warning(t('main.clue.请选择需要移交的数据'));
    }
    openModal.value = true;
  };

  // 点击跳转表单
  const handleToForm = (item, type = 'detail') => {
    const id = item.id;
    const pageType = type === 'detail' ? t('sys.btn.查看') : t('sys.btn.编辑');
    microHelper.forcePush({
      name: 'RiskCluesForm',
      params: { type: type, id, clueType: item.type },
      query: { tab: `${t('main.clue.风险管理系统风险缺陷确认')}-${pageType}` },
    });
  };

  // 点击跳转风险详情
  const handleToRiskForm = async (item) => {
    await navigateToRiskInfo(item.type, item.riskRelationId);
  };

  /**
   * 成功回调
   */
  const handleSuccess = async () => {
    await nextTick();
    await reload();
  };

  const getlist = (record) => {
    const params = { ...record };

    // 创建时间-搜索（后端要求拆开两个字段传）
    if (record.createTime) {
      const [createTimeStart, createTimeEnd] = record.createTime.split(',');
      params.createTimeStart = createTimeStart;
      params.createTimeEnd = createTimeEnd;
    }
    // 处置日期-搜索（后端要求拆开两个字段传）
    if (record.handleDate) {
      const [handleDateStart, handleDateEnd] = record.handleDate.split(',');
      params.handleDateStart = handleDateStart;
      params.handleDateEnd = handleDateEnd;
    }

    delete params.createTime;
    delete params.handleDate;
    return riskCluesApi(params);
  };

  const { tableContext } = useListPage({
    tableProps: {
      api: getlist,
      columns: RuleColumns,
      canResize: true,
      showIndexColumn: true,
      // 常规查询条件
      formConfig: {
        schemas: RuleSearchFormSchemas, // 传入搜索表单配置
        labelWidth: 120, // 可选：标签宽度（统一设置的搜索栏标签宽度，如果某个字段需要单独设置，可以在字段配置中设置labelWidth）
        autoAdvancedCol: 3, // 超过1个字段就显示展开/收起按钮（默认是3）
      },
      actionColumn: {
        width: 100,
        fixed: 'right',
        title: t('main.index.操作'),
        align: 'center', // ✅ 在这里设置对齐方式
      },
      rowSelection: {
        type: 'checkbox',
        getCheckboxProps: (record) => ({
          disabled: +record.state === 1,
        }),
      },
    },
  });

  const [registerTable, { reload }, { rowSelection, selectedRowKeys }] = tableContext;

  // 将 reload 方法暴露给父组件使用
  defineExpose({
    reload,
  });

  useEventBusListener('reloadPage', reload);
</script>
