<template>
  <CsCard :title="t('main.rt.操作记录')" class="mt-[16px]">
    <BasicTable
      :columns="operationColumns"
      :data-source="paginatedOperationRecords"
      :show-index-column="false"
      :pagination="operationPagination"
      bordered
      row-key="id"
    />
  </CsCard>
</template>

<script lang="ts" setup>
  import { computed } from 'vue';
  import CsCard from '@/components/CsCard/index.vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { useOperationRecords, type OperationRecord } from '../steps/useOperationRecords';
  import { BasicTable } from '@/components/Table';

  const { t } = useI18n();

  interface Props {
    operationRecords: OperationRecord[];
    module?: string; // 添加为可选属性
  }

  const props = withDefaults(defineProps<Props>(), {
    module: 'rt',
  });

  const operationRecordsComputed = computed(() => props.operationRecords ?? []);

  // 使用操作记录 composable
  const { operationColumns, paginatedOperationRecords, operationPagination } = useOperationRecords(operationRecordsComputed, props.module);
</script>
