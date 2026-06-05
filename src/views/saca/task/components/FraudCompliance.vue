<!-- 舞弊合规 -->
<template>
  <cs-card :title="title" :showExtra="true">
    <!-- <template #extra>
      <cs-button type="primary" size="small">查看详情</cs-button>
    </template> -->
    <a-alert type="warning" show-icon class="fraud-tip-alert">
      <template #message>
        <span>{{ ts1 }}</span>
        <span style="margin-left: 10px">{{ ts2 }}</span>
      </template>
    </a-alert>

    <BasicTable @register="registerTable" />
    <a-form-item :label="t('main.rt.说明')" :name="fraudMsg" style="padding: 0 8px">
      <a-textarea :rows="3" v-model:value="fraudMsg" show-count :maxlength="2000" disabled="disabled" />
    </a-form-item>
    <RtUploadFile :title="t('main.rt.附件信息')" v-model="baseFiles" :disabled="disabled" :showCard="false" stage="业务评估" />
  </cs-card>
</template>

<script lang="ts" setup>
  import CsCard from '@/components/CsCard/index.vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { computed, ref, type PropType } from 'vue';
  import { BasicTable, type BasicColumn } from '@/components/Table';
  import { useListPage } from '@/hooks/system/useListPage';
  import RtUploadFile from '@/views/rt/management/components/RtUploadFile.vue';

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
    fraudMsg: {
      type: String,
      default: '',
    },
    sacaMaster: {
      type: Object as PropType<any>,
      default: () => {},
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

  // 定义 Emits
  const emit = defineEmits(['update:modelValue', 'update:fraudMsg', 'update:baseFiles', 'update:sacaMaster']);

  // 使用计算属性进行双向绑定代理
  const modelValue = computed({
    get: () => props.modelValue,
    set: (val) => emit('update:modelValue', val),
  });
  const fraudMsg = computed({
    get: () => props.fraudMsg,
    set: (val) => emit('update:fraudMsg', val),
  });
  const baseFiles = computed({
    get: () => props.baseFiles,
    set: (val) => emit('update:baseFiles', val),
  });
  const sacaMaster = computed({
    get: () => props.sacaMaster,
    set: (val) => emit('update:sacaMaster', val),
  });
  const columns: BasicColumn[] = [
    {
      title: t('main.saca.调查事项'),
      dataIndex: 'type',
      key: 'type',
      ellipsis: true,
      customRender: ({ text }) => {
        if (text === 1) {
          return t('main.saca.有无单发舞弊');
        } else if (text === 2) {
          return t('main.saca.有无群发舞弊');
        } else if (text === 3) {
          return t('main.saca.有无群体舞弊');
        }
        return '';
      },
    },
    {
      title: t('main.saca.结果'),
      dataIndex: 'isSuccess',
      key: 'isSuccess',
      customRender: ({ text }) => {
        return text === 1 ? t('main.saca.是') : t('main.saca.否');
      },
    },
  ];

  /**
   * 表格上下文
   */
  const { tableContext } = useListPage({
    tableProps: {
      columns: columns,
      dataSource: modelValue,
      canResize: true,
      useSearchForm: false,
      showActionColumn: false,
      showTableSetting: false, // 隐藏表格右上角设置工具栏（刷新、密度、列设置等）
      ellipsis: true,
      pagination: false,
      minHeight: 350,
      maxHeight: 350,
    },
  });
  const [registerTable] = tableContext;

  const ts1 = computed(() => {
    const master = (sacaMaster.value as any) || {};
    return t('main.saca.此板块内容由内控项目经理撰写，项目经理：') + (master.projectManagerName || '');
  });

  const ts2 = computed(() => {
    const master = (sacaMaster.value as any) || {};
    return t('main.saca.工号：') + (master.projectManagerJobNumber || '');
  });
</script>

<style scoped>
  .fraud-tip-alert {
    margin: 0 8px 8px;
    color: #ff4d4f;
  }

  .fraud-label-top,
  .fraud-value-top {
    line-height: 35px;
  }

  .fraud-label-bottom,
  .fraud-value-bottom {
    line-height: 35px;
  }

  .divider-class {
    background-color: #f0f0f0;
    margin: 12px auto;
    padding: 0;
  }

  :deep(.ant-table-thead tr:nth-child(2)) {
    display: none;
  }
</style>
