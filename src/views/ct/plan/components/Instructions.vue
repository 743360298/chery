<template>
  <cs-card :title="t('main.ct.解释说明')">
    <CsFormItem
      :span="1"
      :label="t('main.ct.异常解释')"
      v-model="modelValue.abnormalExplanation"
      required
      prop="abnormalExplanation"
      form-type="textarea"
      @change="clearValidate('abnormalExplanation')"
    />
  </cs-card>
</template>

<script lang="ts" setup>
  import { computed, provide, ref, nextTick, onMounted } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import { useRoute } from 'vue-router';
  import CsCard from '@/components/CsCard/index.vue';

  interface Props {
    modelValue?: object;
    disabled?: boolean;
  }
  const props = withDefaults(defineProps<Props>(), {
    disabled: false,
  });

  const route = useRoute();
  const { t } = useI18n();
  const modalVisible = ref<boolean>(false);

  // 查看详情 禁用表单
  const isDetail = computed(() => {
    return route.params.type === 'detail';
  });
  provide(
    'disabled',
    computed(() => props.disabled || isDetail.value)
  );

  const emit = defineEmits(['update:modelValue', 'upload', 'clearValidate']);

  const clearValidate = async (fieldName: string | string[]) => {
    await nextTick();
    emit('clearValidate', fieldName);
  };
  //
  // onMounted(() => {
  //   props.modelValue.abnormalExplanation = ''
  // })
</script>
