<template>
  <CsCard :title="t('main.rt.操作记录')" :collapsed="!expanded" @toggle="$emit('update:expanded', $event)">
    <CsTable :columns="operationColumns" :data-source="modelValue" :pagination="true" />
  </CsCard>
</template>

<script lang="ts" setup>
  import { computed } from 'vue';
  import CsCard from '@/components/CsCard/index.vue';
  import CsTable from '@/components/CsTable/index.vue';
  import { BasicColumn } from '@/components/Table';
  import { useI18n } from '@/hooks/web/useI18n';

  const { t } = useI18n();

  interface Props {
    modelValue?: Array<Record<string, any>>;
    expanded?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    modelValue: () => [],
    expanded: true,
  });

  const operationColumns = computed<BasicColumn[]>(() => [
    { title: t('main.rt.阶段'), dataIndex: 'stage', key: 'stage', align: 'center', ellipsis: { showTitle: true } },
    { title: t('main.rt.操作人'), dataIndex: 'createName', key: 'operator', align: 'center', ellipsis: { showTitle: true } },
    { title: t('main.rt.部门'), dataIndex: 'sysOrgCodeName', key: 'department', align: 'center', ellipsis: { showTitle: true } },
    { title: t('main.rt.操作'), dataIndex: 'operationType', key: 'action', align: 'center', ellipsis: { showTitle: true } },
    { title: t('main.rt.时间'), dataIndex: 'createTime', key: 'time', align: 'center', ellipsis: { showTitle: true } },
  ]);
</script>

<style scoped></style>
