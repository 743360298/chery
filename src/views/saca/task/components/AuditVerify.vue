<!-- 流程内控评估 -->
<template>
  <CsCard :title="title">
    <div class="sjyz-container">
      <BasicTable @register="registerTable">
        <!--字段回显插槽-->
        <template v-slot:bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'attachment'">
            <!--文件字段回显插槽-->
          </template>
          <template v-if="column.dataIndex === 'prCoding'">
            <!-- 悬浮提示 -->
            <a-tooltip :content="record.prCoding">
              <a style="color: #1890ff; cursor: pointer" @click="handleDetails(record)">{{ record.prCoding }}</a>
            </a-tooltip>
          </template>
        </template>
      </BasicTable>
    </div>
  </CsCard>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import type { PropType } from 'vue';
  import { BasicTable } from '@/components/Table';
  import { BasicColumn } from '@/components/Table';
  import CsCard from '@/components/CsCard/index.vue';
  import { useListPage } from '@/hooks/system/useListPage';
  import { useI18n } from '@/hooks/web/useI18n';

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
    disabled: {
      type: Boolean,
      default: false,
    },
  });

  const columns: BasicColumn[] = [
    {
      title: t('main.saca.审计编码'),
      dataIndex: 'prCoding',
      key: 'prCoding',
      // 溢出省略号
      ellipsis: true,
    },
    {
      title: t('main.saca.审计项目名称'),
      dataIndex: 'prName',
      key: 'prName',
      // 溢出省略号
      ellipsis: true,
    },
    {
      title: t('main.saca.审计期间'),
      dataIndex: 'planAuditPeriodEnd',
      key: 'planAuditPeriodEnd',
      // 溢出省略号
      ellipsis: true,
    },
    {
      title: t('main.saca.审计状态'),
      dataIndex: 'ctState',
      key: 'ctState',
      // 溢出省略号
      ellipsis: true,
    },
    {
      title: t('main.saca.审计结果'),
      dataIndex: 'ctResult',
      key: 'ctResult',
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
      dataSource: props.modelValue, // 表格数据来源-使用父组件传入的modelValue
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

  const handleDetails = (record) => {};

  // 使用计算属性进行双向绑定代理
  const modelValue = computed({
    get: () => props.modelValue,
    set: (val) => emit('update:modelValue', val),
  });
</script>

<style scoped>
  .sjyz-container {
    width: 100%;
  }
</style>
