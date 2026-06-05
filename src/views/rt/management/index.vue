<!-- RT管理 -->
<template>
  <a-layout class="p-[16px]">
    <a-layout-content class="bg-white m-0 min-h-[280px] rt-management-page">
      <!--引用表格-->
      <BasicTable @register="registerTable">
        <!--插槽:table标题-->
        <template #tableTitle>
          <a-button type="primary" preIcon="ant-design:plus-outlined" v-has="'cssz:rt_manage:add'" @click="addRT"> {{ t('sys.btn.新增') }}</a-button>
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
            <Tooltip :title="record.coding">
              <a-button type="link" @click="handleRTToDetail(record)" style="padding: 0" :title="record.coding">{{ record.coding }}</a-button>
            </Tooltip>
          </template>
          <template v-if="column.dataIndex === 'flawLevel'">
            <div class="level-item" :class="`flawLevel${record.flawLevel}`" v-if="record.flawLevel">{{
              getTextFromDict(record.flawLevel, 'defect_level')
            }}</div>
          </template>
        </template>
      </BasicTable>
    </a-layout-content>
  </a-layout>
</template>

<script lang="ts" name="RTManagement" setup>
  /* eslint-disable max-lines */
  import { useI18n } from '@/hooks/web/useI18n';
  import { useRouter } from 'vue-router';
  import { BasicTable, TableAction, ActionItem } from '@/components/Table';
  import { useListPage } from '@/hooks/system/useListPage';
  import { deleteRt, getRTManagementList, generateReport, getRegOrgTree } from './api';
  import { rtManagementColumns, useSearchSchemas } from './data';
  import { getTextFromDict } from '@/utils/dict';
  import { onMounted, ref, nextTick } from 'vue';
  import { useMessage } from '@/hooks/web/useMessage';
  import { useEventBusListener } from '@/hooks/web/useEventBusListener';
  import microHelper from '@/utils/microHelper';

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

    return getRTManagementList(params);
  };

  /**
   * 表格上下文
   */
  const { tableContext } = useListPage({
    tableProps: {
      title: t('main.rt.RT管理列表'),
      api: listApi,
      columns: rtManagementColumns,
      canResize: true,
      // 常规查询条件
      formConfig: {
        schemas: searchSchemas, // 传入搜索表单配置
        autoAdvancedCol: 3, // 超过3个字段就显示展开/收起按钮（默认是3）
        labelAlign: 'right', // 标签左对齐
        rowProps: { gutter: 10 },
        labelWidth: 105, // 标签宽度自适应
      },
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

  /**
   * 操作栏
   */
  function buildActionList(record) {
    if (record.oaState === 1) {
      return [];
    }
    const actions: ActionItem[] = [];

    // 编辑按钮
    if (record.stage !== '7' && record.oaState !== 1 && (record.state === 5 || record.state === 1)) {
      actions.push({
        label: t('sys.btn.编辑'),
        onClick: () =>
          microHelper.forcePush({
            name: 'RTForm',
            params: { type: 'edit', id: record.id },
            query: { tab: `${record.name}-${t('main.rt.RT管理')}-${t('sys.btn.编辑')}`, step: record.stage || '' },
          }),
        auth: 'cssz:rt_manage:edit',
      });
    }

    // 只有整改状态等于5（草稿）时才显示删除按钮
    if (record.state === 5 && record.oaState !== 1) {
      actions.push({
        label: t('sys.btn.删除'),
        popConfirm: {
          title: t('main.index.确认删除'),
          confirm: () => handleDelete(record.id),
          placement: 'topLeft',
        },
        auth: 'cssz:rt_manage:del',
      });
    }

    // 延期按钮
    if (record.stage !== '1' && record.stage !== '7' && record.oaState !== 1 && record.state !== 5 && record.state !== 6 && record.state !== 7) {
      actions.push({
        label: t('main.rt.延期'),
        onClick: () => {
          microHelper.forcePush({
            name: 'Postpone',
            query: { id: record.id, tab: `${t('main.rt.整改延期')}` },
          });
        },
        auth: 'cssz:rt_manage:postpone',
      });
    }

    // 只有整改状态等于5（草稿）时才显示删除按钮
    if (record.state !== 5 && record.stage !== '7') {
      actions.push({
        label: t('main.rt.特殊关闭'),
        onClick: () => {
          microHelper.forcePush({
            name: 'SpecialClose',
            params: { type: record.state === 6 || record.state === 7 ? 'details' : 'edit', id: record.id },
            query: { tab: `${t('main.rt.RT管理')}-${t('main.rt.特殊关闭')}` },
          });
        },
        auth: 'cssz:rt_manage:close',
      });
    }

    // 未发布状态可以发布
    if (record.stage === '7' && !(record.reports === 1)) {
      actions.push({
        label: t('main.index.生成报告'),
        popConfirm: {
          title: '是否确认生成报告',
          confirm: async () => {
            await generateReport({
              id: record.id,
            });
            createMessage.success(t('main.index.生成成功'));
            reload();
          },
          placement: 'topLeft',
        },
        auth: 'cssz:rt_manage:report',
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

  const [registerTable, { reload }] = tableContext;

  const addRT = () => {
    microHelper.forcePush({ name: 'RTForm', params: { type: 'add' }, query: { tab: `${t('main.rt.RT管理')}-${t('sys.btn.新增')}` } });
  };

  const handleDelete = (id) => {
    deleteRt({ id }).then(() => {
      reload();
    });
  };

  // 点击缺陷编码跳转详情
  const handleRTToDetail = (record: any) => {
    microHelper.forcePush({
      name: 'RTForm',
      params: { type: 'detail', id: record.id },
      query: { tab: `${record.name}-${t('main.rt.RT管理')}-${t('sys.btn.查看')}` },
    });
  };

  useEventBusListener('reloadPage', reload);
</script>

<style lang="less" scoped>
  .rt-management-page {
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
