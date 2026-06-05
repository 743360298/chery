<!-- 流程内控评估 -->
<template>
  <CsCard :title="title">
    <div class="lcnkpg-container">
      <div calss="padding-class">
        <BasicTable @register="registerTable" :dataSource="listData" :locale="{ emptyText: t('main.saca.当前评估期间内无相关CT记录') }">
          <!--字段回显插槽-->
          <template v-slot:bodyCell="{ column, record }">
            <template v-if="column.dataIndex === 'attachment'">
              <!--文件字段回显插槽-->
            </template>

            <template v-if="column.dataIndex === 'ctTaskCoding'">
              <Tooltip :title="record.ctTaskCoding">
                <a-button type="link" @click="handleDetails(record)" style="padding: 0" :title="record.ctTaskCoding">{{
                  record.ctTaskCoding
                }}</a-button>
              </Tooltip>
            </template>
          </template>
          <!-- 合计行插槽 -->
          <template #summary>
            <TableSummary fixed>
              <TableSummaryRow style="text-align: center">
                <TableSummaryCell :index="0" :col-span="2">{{ t('main.saca.综合得分') }}</TableSummaryCell>
                <TableSummaryCell :index="2" :col-span="1"></TableSummaryCell>
                <TableSummaryCell :index="2" :col-span="3"></TableSummaryCell>
                <TableSummaryCell :index="5">{{ totalSatisfaction }}</TableSummaryCell>
                <TableSummaryCell :index="6">{{ totalMaturity }}</TableSummaryCell>
              </TableSummaryRow>
            </TableSummary>
          </template>
        </BasicTable>
      </div>
      <a-row :gutter="32" class="padding-class">
        <a-col :span="24">
          <a-form-item :label="t('main.saca.详细说明')" name="financialReport" :rules="[{ required: true, message: t('sys.form.请输入') }]">
            <a-textarea v-model:value="financialReport" :disabled="disabled" :auto-size="{ minRows: 3, maxRows: 5 }" show-count :maxlength="2000" />
          </a-form-item>
        </a-col>
      </a-row>

      <RtUploadFile :title="t('main.rt.附件信息')" v-model="baseFilesValue" :disabled="disabled" :showCard="false" stage="业务评估" />
    </div>
  </CsCard>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue';
  import type { PropType } from 'vue';
  import { TableSummary, TableSummaryRow, TableSummaryCell } from 'ant-design-vue';
  import { BasicTable } from '@/components/Table';
  import { BasicColumn } from '@/components/Table';
  import { useListPage } from '@/hooks/system/useListPage';
  import RtUploadFile from '@/views/rt/management/components/RtUploadFile.vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import CsCard from '@/components/CsCard/index.vue';
  import microHelper from '/@/utils/microHelper';

  const { t } = useI18n();

  // 定义 Props
  const props = defineProps({
    title: {
      type: String,
      default: '',
    },
    modelValue: {
      type: [String, Number, Object, Array] as PropType<any>,
      default: undefined,
    },
    financialReport: {
      type: String,
      default: '',
    },
    baseFiles: {
      type: Array as PropType<any[]>,
      default: () => [],
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  });

  const columns: BasicColumn[] = [
    {
      title: t('main.saca.CT任务编码'),
      dataIndex: 'ctTaskCoding',
      key: 'ctTaskCoding',
      // 溢出省略号
      ellipsis: true,
    },
    {
      title: t('main.saca.CT计划编码'),
      dataIndex: 'ctMasterCoding',
      key: 'ctMasterCoding',
      // 溢出省略号
      ellipsis: true,
    },
    {
      title: t('main.saca.CT计划名称'),
      dataIndex: 'ctMasterName',
      key: 'ctMasterName',
      // 溢出省略号
      ellipsis: true,
    },
    {
      title: t('main.saca.测试期间'),
      dataIndex: 'testEndTime',
      key: 'testEndTime',
      // 溢出省略号
      ellipsis: true,
    },
    {
      title: t('main.saca.CT状态'),
      dataIndex: 'ctState_dictText',
      key: 'ctState_dictText',
      // 溢出省略号
      ellipsis: true,
    },
    {
      title: t('main.saca.满意度评分'),
      dataIndex: 'satisfactionScore',
      key: 'satisfactionScore',
      // 溢出省略号
      ellipsis: true,
    },
    {
      title: t('main.saca.内控成熟度评分'),
      dataIndex: 'ripenessScore',
      key: 'ripenessScore',
      // 溢出省略号
      ellipsis: true,
    },
  ];

  /**
   * 表格主要配置
   */
  const { tableContext } = useListPage({
    tableProps: {
      columns: columns, // 表格列配置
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

  // 计算满意度评分合计
  const totalSatisfaction = computed(() => {
    return props.modelValue?.satisfactionScore || 0;
  });

  // 计算内控成熟度评分合计
  const totalMaturity = computed(() => {
    return props.modelValue?.ripenessScore || 0;
  });

  // 列表数据
  const listData = computed(() => {
    return props.modelValue?.ctInfoList || [];
  });

  // 定义 Emits
  const emit = defineEmits(['update:modelValue', 'update:financialReport', 'update:baseFiles']);

  const handleDetails = (record) => {
    microHelper.forcePush({
      name: 'CTTaskForm',
      params: { type: 'detail', id: record.ctTaskId },
      query: { tab: `${record.ctTaskCoding}-${t('main.saca.CT任务')}-${t('sys.btn.详情')}` },
    });
  };

  const baseFilesValue = computed({
    get: () => props.baseFiles || [],
    set: (val) => emit('update:baseFiles', val),
  });

  const financialReport = computed({
    get: () => props.financialReport || '',
    set: (val) => emit('update:financialReport', val),
  });

  // // 使用计算属性进行双向绑定代理
  // const modelValue = computed({
  //   get: () => props.modelValue,
  //   set: (val) => emit('update:modelValue', val),
  // });
</script>

<style scoped>
  .lcnkpg-container {
    width: 100%;
  }
  .padding-class {
    padding: 0 10px;
  }
</style>
