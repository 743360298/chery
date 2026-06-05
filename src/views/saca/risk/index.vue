<!-- TOP风险 -->
<template>
  <a-layout class="p-[16px]">
    <a-layout-content class="bg-white m-0 min-h-[280px] rectification-page">
      <!--引用表格-->
      <BasicTable @register="registerTable">
        <!--插槽:table标题-->
        <template #tableTitle>
          <!--<a-button type="primary" preIcon="ant-design:plus-outlined" @click="add"> {{ t('sys.btn.新增') }}</a-button>-->
        </template>
        <!--操作栏-->
        <template #action="{ record }"> </template>
        <!--字段回显插槽-->
        <template v-slot:bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'attachment'">
            <!--文件字段回显插槽-->
          </template>
          <template v-if="column.dataIndex === 'coding'">
            <a-button type="link" @click="handleSACAToDetail(record)" style="padding: 0" :title="record.coding">{{ record.coding }}</a-button>
          </template>
          <template v-if="column.dataIndex === 'riskWarningLevel_dictText'">
            <Tag :color="getRiskWarningLevelColer(record)" style="padding: 0 15px">
              {{ record.riskWarningLevel_dictText }}
            </Tag>
          </template>
          <template v-if="column.dataIndex === 'topAttentType_dictText'">
            <Tag :color="getTopAttent(record)" style="padding: 0 15px">
              {{ record.topAttentType_dictText }}
            </Tag>
          </template>
        </template>
      </BasicTable>
    </a-layout-content>
  </a-layout>
</template>

<script name="SacaRiskList" lang="ts" setup>
  import { useI18n } from '@/hooks/web/useI18n';
  import { useRouter } from 'vue-router';
  import { BasicTable } from '@/components/Table';
  import { useListPage } from '@/hooks/system/useListPage';
  import { getSACAManagementListApi } from './api';
  import { sacaManagementColumns, specialCloseSearchFormSchemas } from './data';
  import { useEventBusListener } from '@/hooks/web/useEventBusListener';
  import { Tag } from 'ant-design-vue';
  import { getDictItemsFromCache } from '@/utils/dict';

  /**
   * 国际化翻译方法
   */
  const { t } = useI18n();

  /**
   * 路由
   */
  const router = useRouter();

  const getSACAManagementList = (record) => {
    const params = { ...record };

    // 评估期间-搜索（后端要求拆开两个字段传）
    if (record.assessPeriod) {
      const [assessStartTime, assessEndTime] = record.assessPeriod.split(',');
      params.assessStartTime = assessStartTime;
      params.assessEndTime = assessEndTime;
    }
    delete params.assessPeriod;
    return getSACAManagementListApi(params);
  };

  /**
   * 表格主要配置
   */
  const { tableContext } = useListPage({
    tableProps: {
      title: t('main.saca.TOP风险表'),
      // 表格获取列表数据接口
      api: getSACAManagementList,
      rowKey: 'index',
      // 表格列配置
      columns: sacaManagementColumns,
      // 表格是否开启超出宽度省略号--插槽渲染的可能没有悬浮提示
      ellipsis: true,
      showIndexColumn: true,
      // 表格搜索栏配置
      formConfig: {
        schemas: specialCloseSearchFormSchemas, // 传入搜索表单配置
        autoAdvancedCol: 2, // 常驻搜索栏（不折叠的搜索栏表单个数）
        labelAlign: 'right', // 标签左对齐
        rowProps: { gutter: 10 }, // 行间距
        labelWidth: 105, // 标签宽度自适应
      },
      showActionColumn: false,
    },
  });

  // 注册表格
  const [registerTable, { reload }] = tableContext;

  // 点击缺陷编码跳转详情
  const handleSACAToDetail = (record: any) => {
    router.push({
      name: 'SacaTaskForm',
      params: { type: 'detail', id: record.id },
      query: { tab: `${record.masterName}-${t('sys.btn.查看')}` },
    });
  };
  const getRiskWarningLevelColer = (record) => {
    // const dictItems = getDictItemsFromCache('risk_warning_level');
    // console.log('dictItems', dictItems);
    switch (record.riskWarningLevel) {
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
        return 'success';
      default:
        return 'default';
    }
  };

  const getTopAttent = (record) => {
    // const dictItems = getDictItemsFromCache('top_attent_type');
    switch (record.topAttentType) {
      case 'annual':
        return 'warning';
      case 'region':
        return 'processing';
      case 'role':
        return 'success';
      default:
        return 'default';
    }
  };

  useEventBusListener('reloadPage', reload);
</script>
