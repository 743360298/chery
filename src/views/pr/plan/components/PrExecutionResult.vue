<template>
  <cs-card :title="t('main.ct.执行结果')">
    <a-row :gutter="32">
      <CsFormItem :span="1" is-txt :label="t('main.pr.检查程序')" v-model="modelValue.checkDetail.checkProgram" form-type="textarea" disabled-item />
      <CsFormItem :span="1" is-txt :label="t('main.pr.备注')" v-model="modelValue.checkDetail.remark" form-type="textarea" disabled-item />
    </a-row>
    <a-row :gutter="32">
      <CsFormItem
        :span="3"
        :label="t('main.ct.缺陷样本数量')"
        v-model="modelValue.defectSampleCount"
        prop="defectSampleCount"
        :rules="defectSampleRules"
      />
      <CsFormItem
        :span="3"
        :label="t('main.pr.是否执行')"
        v-model="modelValue.isExecute"
        required
        prop="isExecute"
        form-type="select"
        :options="yesNoOptions"
        @change="clearValidate('isExecute')"
      />
      <CsFormItem
        :span="3"
        :label="t('main.pr.是否有对应文档')"
        v-model="modelValue.isHaveDoc"
        required
        prop="isHaveDoc"
        form-type="select"
        :options="yesNoOptions"
        @change="clearValidate('isHaveDoc')"
      />
    </a-row>
  </cs-card>
</template>

<script lang="ts" setup>
  import { computed, nextTick, provide } from 'vue';
  import { useRoute } from 'vue-router';
  import { useI18n } from '@/hooks/web/useI18n';
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import CsCard from '@/components/CsCard/index.vue';

  interface Props {
    modelValue?: any;
    disabled?: boolean;
  }
  const props = withDefaults(defineProps<Props>(), {
    disabled: false,
  });

  const route = useRoute();
  const { t } = useI18n();
  const emit = defineEmits(['update:modelValue', 'clearValidate']);

  const modelValue = computed({
    get: () => props.modelValue || {},
    set: (val) => emit('update:modelValue', val),
  });

  const isDetail = computed(() => route.params.type === 'detail');
  provide(
    'disabled',
    computed(() => props.disabled || isDetail.value)
  );

  const clearValidate = async (fieldName: string | string[]) => {
    await nextTick();
    emit('clearValidate', fieldName);
  };

  // 最大可选样本数量（来自 formState.sampleList）
  const sampleMax = computed(() => {
    return modelValue.value?.sampleList?.length || 0;
  });

  const defectSampleRules: any = computed(() => {
    return [
      {
        validator(_: any, value: any) {
          // allow empty (optional). If empty, skip other validations.
          if (value === undefined || value === null || String(value).trim() === '') {
            return Promise.resolve();
          }
          // number
          const num = Number(value);
          if (Number.isNaN(num) || !Number.isFinite(num)) {
            return Promise.reject(new Error(t('main.pr.请输入有效数字')));
          }
          if (!Number.isInteger(num) || num < 0) {
            return Promise.reject(new Error(t('main.pr.请输入非负整数')));
          }
          const max = sampleMax.value;
          if (max > 0 && num > max) {
            return Promise.reject(new Error(t('main.pr.缺陷样本数量不能超过已上传样本数量', { max })));
          }
          return Promise.resolve();
        },
        trigger: ['change', 'blur'],
      },
    ];
  });
  const yesNoOptions = computed(() => [
    { text: t('main.basic.是'), value: '1' },
    { text: t('main.basic.否'), value: '0' },
  ]);
</script>

<style scoped></style>
