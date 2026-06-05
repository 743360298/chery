<template>
  <cs-card :title="t('main.ct.审批记录')">
    <a-table bordered :columns="columns" :data-source="tableData" :pagination="false" style="margin: 8px 0 0">
      <template #bodyCell="{ column, index, record }">
        <template v-if="column.key === 'index'">
          {{ index + 1 }}
        </template>
        <template v-if="column.key === 'operation'">
          <a-button size="small" type="link">{{ t('main.ct.查看流程') }}</a-button>
        </template>
      </template>
    </a-table>
  </cs-card>
</template>

<script lang="ts" setup>
  import { useI18n } from '@/hooks/web/useI18n';
  import { TableColumnsType } from 'ant-design-vue';
  import { SampleDataItem } from '@/views/ct/plan/type';
  import CsCard from '@/components/CsCard/index.vue';

  interface Props {
    tableData?: SampleDataItem[];
  }
  const props = withDefaults(defineProps<Props>(), {
    tableData: () => [],
  });

  const { t } = useI18n();

  const columns: TableColumnsType = [
    { title: t('main.ct.序号'), width: 80, dataIndex: 'index', key: 'index', fixed: 'left', align: 'center' },
    { title: t('main.ct.审批事项'), dataIndex: 'name', key: '2' },
    { title: t('main.ct.发起人'), dataIndex: 'name', key: '2' },
    { title: t('main.ct.发起时间'), dataIndex: 'name', key: '2' },
    { title: t('main.ct.审批状态'), dataIndex: 'name', key: '2' },
    { title: t('main.ct.操作'), key: 'operation', width: 170, fixed: 'right' },
  ];
</script>
