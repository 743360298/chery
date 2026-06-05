<template>
  <cs-card :title="title || t('main.saca.舞弊合规')">
    <a-table :columns="columns" :data-source="modelValue" :pagination="false" class="fraud" bordered>
      <template #bodyCell="{ column, text, record, index }">
        <template v-if="column.dataIndex === 'title'">
          {{ record.type_dictText }}
        </template>
        <template v-if="column.dataIndex === 'checkbox'">
          <a-radio-group v-model:value="record.isSuccess" name="checkboxgroup" :options="yesNoSelectOptions" disabled />
        </template>
        <template v-if="column.dataIndex === 'remarks'">
          <div class="remark-txt">
            <div class="dark">
              {{ t('main.saca.数量') }}
            </div>
            <a-divider />
            <div class="dark">
              {{ t('main.saca.涉及金额') }}
            </div>
          </div>
        </template>
        <template v-if="column.dataIndex === 'input'">
          <div class="dark">
            {{ record.num }}
          </div>
          <a-divider />
          <div class="dark">
            {{ record.money }}
          </div>
        </template>
      </template>
    </a-table>
  </cs-card>
</template>

<script lang="ts" setup>
  import { defineProps, withDefaults, computed, provide } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';

  import { useRoute } from 'vue-router';
  import CsCard from '@/components/CsCard/index.vue';

  interface Props {
    modelValue?: Record<string, any>;
    disabled?: boolean;
    showRemarks?: boolean;
    title?: string;
  }
  const props = withDefaults(defineProps<Props>(), {
    disabled: false,
    showRemarks: true,
    title: '',
  });

  const route = useRoute();
  const { t } = useI18n();

  const yesNoSelectOptions = [
    { label: '是', value: 1 },
    { label: '否', value: 2 },
  ];

  const sharedOnCell = (index: number) => {
    if (index === 3) {
      return { colSpan: 0 };
    }

    return {};
  };

  const columns = [
    {
      title: t('main.saca.调查事项'),
      dataIndex: 'title',
      align: 'center',
      width: 350,
    },
    {
      title: t('main.saca.调查结果'),
      dataIndex: 'checkbox',
      align: 'center',
      colSpan: 3,
      onCell: sharedOnCell,
    },
    {
      title: '',
      dataIndex: 'remarks',
      align: 'center',
      colSpan: 0,
      width: 350,
      onCell: sharedOnCell,
    },
    {
      title: '',
      dataIndex: 'input',
      align: 'center',
      width: 350,
      colSpan: 0,
      onCell: sharedOnCell,
    },
  ];

  const emit = defineEmits(['update:modelValue']);

  // 查看详情 禁用表单
  const isDetail = computed(() => {
    return route.params.type === 'detail';
  });
  provide(
    'disabled',
    computed(() => props.disabled || isDetail.value)
  );
</script>

<style lang="less">
  .fraud {
    .ant-table-cell:nth-child(3),
    .ant-table-cell:nth-child(4) {
      padding: 0 !important;

      .ant-divider-horizontal {
        margin: 0;
      }
    }
    .remark-txt {
      height: 100%;

      p {
        margin-bottom: 0;
      }
    }
    .dark {
      padding: 8px;
    }
  }
</style>
