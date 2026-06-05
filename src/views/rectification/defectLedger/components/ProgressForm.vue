<template>
  <a-row :gutter="32" style="margin-bottom: 16px" v-if="!disabled">
    <a-col :span="12" :offset="6">
      <a-button type="dashed" style="width: 100%" @click="add"><PlusOutlined />{{ t('main.rectification.添加整改进度') }}</a-button>
    </a-col>
  </a-row>

  <template v-for="(item, index) in modelValue.evolveInfo">
    <CsCard :title="`${t('main.rectification.整改进度更新')} ${modelValue.evolveInfo.length - index}`" show-extra>
      <template #extra>
        <a-button v-if="!disabled && !item.id" size="small" type="primary" danger @click.stop="del(item, index)">{{ t('sys.btn.删除') }}</a-button>
      </template>

      <a-row :gutter="32">
        <CsFormItem :span="3" :label="t('main.rectification.更新进展时间')" v-if="item.id" v-model="item.evolveDate" disabled-item />
        <CsFormItem
          :span="1"
          :label="t('main.rectification.当前进展')"
          v-model="item.evolveExplain"
          form-type="textarea"
          :prop="['progressParams', activeKey, 'evolveInfo', index, 'evolveExplain']"
          :required="!item.id"
          :disabled-item="disabled || !!item.id"
        />
      </a-row>
    </CsCard>
  </template>
</template>

<script lang="ts" setup>
  import { PlusOutlined } from '@ant-design/icons-vue';
  import { FormData } from '@/views/rectification/defectLedger/type';
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import CsCard from '@/components/CsCard/index.vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import microConfirm from '@/utils/microConfirm';
  import dayjs from 'dayjs';

  interface Props {
    modelValue?: FormData;
    disabled?: boolean;
    expanded?: boolean;
    activeKey?: number;
    currentStep?: number;
  }
  const props = withDefaults(defineProps<Props>(), {
    modelValue: Object.create(null),
    disabled: false,
    expanded: true,
    activeKey: 0,
  });

  const { t } = useI18n();

  const add = async () => {
    props.modelValue?.evolveInfo.unshift({
      evolveExplain: '',
      evolveDate: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      baseFiles: [],
      issueId: props.modelValue.issueId,
    });
  };
  const del = async (record: any, index: number) => {
    const isDel = await microConfirm.confirmDelete();
    if (!isDel) return;
    props.modelValue.evolveInfo.splice(index, 1);
  };

  defineExpose({
    add,
  });
</script>

<style scoped></style>
