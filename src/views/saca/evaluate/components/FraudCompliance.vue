<template>
  <cs-card :title="title || t('main.saca.舞弊合规')">
    <a-table :columns="columns" :data-source="data" :pagination="false" bordered children-column-name="xx" class="fraud-compliance">
      <template #bodyCell="{ column, text, record, index }">
        <template v-if="column.dataIndex === 'checkbox'">
          <a-radio-group v-model:value="record.checkVal" name="checkboxgroup" :options="yesNoSelectOptions" />
        </template>
        <template v-if="column.dataIndex === 'remarks'">
          <div class="remark-txt">
            <template v-for="(item, index) in record.children">
              <div>{{ item.remarkTxt }}</div>
              <a-divider v-if="index === 0" />
            </template>
          </div>
        </template>
        <template v-if="column.dataIndex === 'input'">
          <template v-for="(item, index) in record.children">
            <div style="padding: 8px">
              <a-input v-model:value="item.input" maxlength="255" />
            </div>
            <a-divider v-if="index === 0" />
          </template>
        </template>
      </template>
    </a-table>
    <a-row :gutter="32" style="margin-top: 10px" v-if="showRemarks">
      <CsFormItem :span="1" :label="t('main.saca.说明')" v-model="modelValue.name" form-type="textarea" />
    </a-row>
  </cs-card>
</template>

<script lang="ts" setup>
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import { defineProps, withDefaults, computed, provide, onMounted, ref } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';

  import { useRoute } from 'vue-router';
  import { useUserStore } from '@/store/modules/user';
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
    { label: t('main.saca.是'), value: '1' },
    { label: t('main.saca.否'), value: '2' },
  ];

  const columns = [
    {
      title: t('main.saca.调查事项'),
      dataIndex: 'title',
      width: 150,
      // customCell: (_, index) => ({
      //   rowSpan: [1, 3].includes(index) ? 2 : [2, 4].includes(index) ? 0 : 1,
      // }),
    },
    {
      title: '',
      dataIndex: 'checkbox',
      // customCell: (_, index) => ({
      //   rowSpan: [1, 3].includes(index) ? 2 : [2, 4].includes(index) ? 0 : 1,
      // }),
    },
    {
      title: '',
      dataIndex: 'remarks',
      align: 'center',
    },
    {
      title: '',
      dataIndex: 'input',
    },
  ];

  const data = ref([
    {
      key: '1',
      title: t('main.saca.有无单发舞弊'),
      checkVal: '',
      children: [
        { remarkInput: '', remarkTxt: t('main.saca.数量') },
        { remarkInput: '', remarkTxt: t('main.saca.涉及金额') },
      ],
    },
    {
      key: '2',
      title: t('main.saca.有无群发舞弊'),
      checkVal: '',
      children: [
        { remarkInput: '', remarkTxt: t('main.saca.数量') },
        { remarkInput: '', remarkTxt: t('main.saca.涉及金额') },
      ],
    },
    {
      key: '3',
      title: t('main.saca.有无群体舞弊'),
      checkVal: '',
      children: [
        { remarkInput: '', remarkTxt: t('main.saca.数量') },
        { remarkInput: '', remarkTxt: t('main.saca.涉及金额') },
      ],
    },
  ]);

  const userStore = useUserStore();
  const step = route.params.step;
  const emit = defineEmits(['update:modelValue']);

  const pageType = route.params.type as string;

  // 查看详情 禁用表单
  const isDetail = computed(() => {
    return route.params.type === 'detail';
  });
  provide(
    'disabled',
    computed(() => props.disabled || isDetail.value)
  );

  const changeVal = (value: any, index: number) => {
    data.value[index].checkVal = value?.[value.length - 1] || '';
  };
</script>

<style lang="less">
  .fraud-compliance {
    .ant-table-cell:nth-child(3) {
      padding: 0;

      .ant-divider-horizontal {
        margin: 13px 0;
      }
    }
    .ant-table-cell:nth-child(4) {
      padding: 0;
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
  }
</style>
