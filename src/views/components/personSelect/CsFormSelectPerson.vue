<template>
  <a-col :class="[{ 'disable-item': disabled }, $attrs.class]" :span="24 / span">
    <a-form-item :label="label" :name="prop" :rules="[{ required: required, message: t('sys.form.请选择'), trigger: 'change' }]">
      <PersonSelect
        :model-value="modelValue"
        :name="name"
        :disabled="disabled"
        @update:user="
          (user) => {
            emit('update:user', user);
          }
        "
      />
    </a-form-item>
  </a-col>
</template>

<script lang="ts" setup>
  import PersonSelect from '@/views/components/personSelect/index.vue';
  import { useI18n } from '@/hooks/web/useI18n';

  interface Props {
    modelValue?: string;
    name?: string;
    /** 是否多选 */
    multiple?: boolean;
    label?: string;
    prop?: string;
    disabled?: boolean;
    required?: boolean;
    /** 列数 规则：24/n **/
    span?: number;
  }
  const props = withDefaults(defineProps<Props>(), {
    modelValue: '',
    name: '',
    multiple: false,
    disabled: false,
    required: false,
    span: 24,
    label: '',
    prop: '',
  });

  const { t } = useI18n();

  const emit = defineEmits(['update:modelValue', 'change', 'update:user', 'update:name']);
</script>

<style scoped></style>
