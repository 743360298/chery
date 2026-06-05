<template>
  <cs-card :title="t('main.ct.样本')">
    <CsTable bordered :columns="columns" :data-source="tableData">
      <template #bodyCell="{ column, index, record }">
        <template v-if="column.key === 'index'">
          {{ index + 1 }}
        </template>
      </template>
    </CsTable>
    <!--<div class="sample-table-total">{{ t('main.ct.样本总数') }}：{{ tableData.length || 0 }}</div>-->
  </cs-card>
</template>

<script lang="ts" setup>
  import { computed } from 'vue';
  import CsCard from '@/components/CsCard/index.vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { SampleDataItem } from '@/views/ct/plan/type';
  import { render } from '@/utils/common/renderUtils';
  import { getDictItemsFromCache } from '@/utils/dict';
  import CsTable from '@/components/CsTable/index.vue';

  interface Props {
    tableData?: SampleDataItem[];
    modelValue?: Record<string, any>;
    testPersonnelList?: Record<string, any>;
    disabled?: boolean;
    samplingType?: boolean;
  }
  const props = withDefaults(defineProps<Props>(), {
    tableData: () => [],
    modelValue: () => [],
    testPersonnelList: () => [],
    disabled: false,
    samplingType: false, // 是否是手动
  });

  const { t } = useI18n();

  const columns = computed(() => [
    // { title: t('main.ct.序号'), width: 80, dataIndex: 'index', key: 'index', fixed: 'left', align: 'center' },
    { title: t('main.ct.样本所属组织'), dataIndex: 'theirUnit', key: 'theirUnit', width: 300 },
    { title: t('main.ct.样本名称'), dataIndex: 'name', key: 'name', width: 150 },
    {
      title: t('main.ct.币种'),
      dataIndex: 'currency',
      key: 'currency',
      width: 210,
      customRender: ({ text }) => {
        return render.renderSwitch(text, getDictItemsFromCache('currency'));
      },
    },
    { title: t('main.ct.最大金额'), dataIndex: 'maxAmount', key: 'maxAmount', width: 150 },
    { title: t('main.ct.最小金额'), dataIndex: 'minAmount', key: 'minAmount', width: 150 },
    { title: t('main.ct.样本索引号'), dataIndex: 'referenceNumber', key: 'referenceNumber', width: 190, ellipsis: true },
    { title: t('main.ct.说明'), dataIndex: 'explanation', key: 'explanation', ellipsis: true },
  ]);
</script>

<style lang="less" scoped>
  .sample-table-total {
    border: 1px solid #f0f0f0;
    border-top: 0;
    padding: 8px;
  }
</style>
