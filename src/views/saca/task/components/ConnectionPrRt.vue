<!--  -->
<template>
  <div>
    <span style="margin-left: 10px">{{ title }}</span>
    <!-- 根据dataTypes动态选择数据源 -->
    <BasicTable
      @register="registerTable"
      :dataSource="dataTypes ? modelValue.relatedPrList : modelValue.relatedRtList"
      :locale="{ emptyText: t('main.saca.当前评估期间内无相关' + (dataTypes ? 'PR' : 'RT') + '记录') }"
    >
      <!--字段回显插槽-->
      <template v-slot:bodyCell="{ column, record }">
        <template v-if="column.dataIndex === 'attachment'">
          <!--文件字段回显插槽-->
        </template>

        <template v-if="column.dataIndex === 'prCoding'">
          <Tooltip :title="record.prCoding">
            <a-button type="link" @click="handleDetails(record, 'prCoding')" style="padding: 0" :title="record.prCoding">{{
              record.prCoding
            }}</a-button>
          </Tooltip>
        </template>
        <template v-if="column.dataIndex === 'rtCoding'">
          <Tooltip :title="record.rtCoding">
            <a-button type="link" @click="handleDetails(record, 'rtCoding')" style="padding: 0" :title="record.rtCoding">{{
              record.rtCoding
            }}</a-button>
          </Tooltip>
        </template>
      </template>
      <!-- 合计行插槽 -->
      <template #summary>
        <a-table-summary fixed="bottom">
          <a-table-summary-row style="text-align: center">
            <a-table-summary-cell :index="0" :col-span="2">
              {{ t('main.saca.综合得分') }}
            </a-table-summary-cell>
            <a-table-summary-cell :index="2" :col-span="dataTypes ? columnsPR.length - 1 : columnsRT.length - 1">
              <!-- {{ t('main.saca.问题关闭率') + '：' + (dataTypes ? modelValue.prScore : modelValue.rtScore) }} -->

              <span> {{ dataTypes ? modelValue.prScore : t('main.saca.问题关闭率') + '：' + (modelValue.rtCloseRate || '') }}</span>
              <span style="margin-left: 20px"> {{ dataTypes ? '' : t('main.saca.RT关闭得分') + '：' + (modelValue.rtScore || '') }}</span>
            </a-table-summary-cell>
          </a-table-summary-row>
        </a-table-summary>
      </template>
    </BasicTable>
  </div>
</template>

<script lang="ts" setup>
  import { useI18n } from '@/hooks/web/useI18n';
  import { computed } from 'vue';
  import { useListPage } from '@/hooks/system/useListPage';
  import { BasicColumn } from '@/components/Table';
  import { BasicTable } from '@/components/Table';
  import { getDictItemsFromCache } from '@/utils/dict';
  import { render } from '@/utils/common/renderUtils';
  import microHelper from '/@/utils/microHelper';

  const { t } = useI18n();
  const props = defineProps({
    title: {
      type: String,
      default: '',
    },
    modelValue: {
      type: Object,
      default: () => {},
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    dataTypes: {
      type: Boolean,
      default: false,
    },
  });
  const dataTypes = computed(() => props.dataTypes);

  const columnsPR: BasicColumn[] = [
    {
      title: t('main.saca.PR计划编码'),
      dataIndex: 'prCoding',
      key: 'prCoding',
      // 溢出省略号
      ellipsis: true,
    },
    {
      title: t('main.saca.PR项目名称'),
      dataIndex: 'prName',
      key: 'prName',
      // 溢出省略号
      ellipsis: true,
    },
    {
      title: t('main.saca.计划审视期间'),
      dataIndex: 'planAuditPeriodEnd',
      key: 'planAuditPeriodEnd',
      // 溢出省略号
      ellipsis: true,
    },
    {
      title: t('main.saca.测试人'),
      dataIndex: 'testPerson',
      key: 'testPerson',
      // 溢出省略号
      ellipsis: true,
    },
  ];
  const columnsRT: BasicColumn[] = [
    {
      title: t('main.saca.RT编码'),
      dataIndex: 'rtCoding',
      key: 'rtCoding',
      // 溢出省略号
      ellipsis: true,
      width: 210,
    },
    {
      title: t('main.saca.RT名称'),
      dataIndex: 'rtName',
      key: 'rtName',
      // 溢出省略号
      ellipsis: true,
      width: 210,
    },
    {
      title: t('main.saca.缺陷类型'),
      dataIndex: 'flawType',
      key: 'flawType',
      // 溢出省略号
      ellipsis: true,
      customRender: ({ text }: { text?: string }) => {
        if (!text) {
          return '';
        }
        return render.renderSwitch(text, getDictItemsFromCache('defect_type'));
      },
    },
    {
      title: t('main.saca.缺陷等级'),
      dataIndex: 'flawLevel',
      key: 'flawLevel',
      // 溢出省略号
      ellipsis: true,
      customRender: ({ text }: { text?: string }) => {
        if (!text) {
          return '';
        }
        return render.renderSwitch(text, getDictItemsFromCache('defect_level'));
      },
    },
    {
      title: t('main.saca.业务领域'),
      dataIndex: 'businessDomain',
      key: 'businessDomain',
      // 溢出省略号
      ellipsis: true,
      customRender: ({ text }: { text?: string }) => {
        if (!text) {
          return '';
        }
        return render.renderSwitch(text, getDictItemsFromCache('business_domain'));
      },
    },
    {
      title: t('main.saca.流程名称'),
      dataIndex: 'processName',
      key: 'processName',
      // 溢出省略号
      ellipsis: true,
    },
    {
      title: t('main.saca.跟进人'),
      dataIndex: 'followUp',
      key: 'followUp',
      // 溢出省略号
      ellipsis: true,
    },
    {
      title: t('main.saca.跟进人部门'),
      dataIndex: 'followUpDept',
      key: 'followUpDept',
      // 溢出省略号
      ellipsis: true,
    },
    {
      title: t('main.saca.整改状态'),
      dataIndex: 'state',
      key: 'state',
      // 溢出省略号
      ellipsis: true,
      customRender: ({ text }: { text?: string }) => {
        if (!text) {
          return '';
        }
        return render.renderSwitch(text, getDictItemsFromCache('rt_rectify_state'));
      },
    },
    {
      title: t('main.saca.期望关闭时间'),
      dataIndex: 'expectCloseTime',
      key: 'expectCloseTime',
      // 溢出省略号
      ellipsis: true,
    },
    {
      title: t('main.saca.实际关闭时间'),
      dataIndex: 'closeTime',
      key: 'closeTime',
      // 溢出省略号
      ellipsis: true,
    },
  ];

  /**
   * 表格主要配置
   */
  const { tableContext } = useListPage({
    tableProps: {
      columns: dataTypes.value ? columnsPR : columnsRT,
      // dataSource: props.modelValue, // 表格数据来源-使用父组件传入的modelValue
      minHeight: 350,
      maxHeight: 350,
      ellipsis: true, // 表格是否开启超出宽度省略号--插槽渲染的可能没有悬浮提示
      showIndexColumn: true, // 显示序号列
      showTableSetting: false, // 隐藏表格右上角设置工具栏（刷新、密度、列设置等）
      showActionColumn: false, // 隐藏操作列  // 自定义合计表格内容
      inset: true, // 取消表格的默认padding
      pagination: {
        pageSize: 5,
        pageSizeOptions: ['5', '10', '20', '50'],
      },
    },
  });

  // 注册表格
  const [registerTable, { reload }] = tableContext;

  // 定义 Emits
  const emit = defineEmits(['update:modelValue']);

  const modelValue = computed({
    get: () => props.modelValue || {},
    set: (val) => emit('update:modelValue', val),
  });

  const handleDetails = (record, field) => {
    if (field === 'prCoding') {
      microHelper.forcePush({
        name: 'PlanInfo',
        params: { type: 'detail', id: record.prMasterId },
        query: { tab: `${record[field]}-${t('main.saca.PR任务')}-${t('sys.btn.详情')}` },
      });
    }
    if (field === 'rtCoding') {
      microHelper.forcePush({
        name: 'RTForm',
        params: { type: 'detail', id: record.rtMasterId },
        query: { tab: `${record[field]}-${t('main.saca.RT任务')}-${t('sys.btn.详情')}` },
      });
    }
  };
</script>

<style scoped></style>
