<template>
  <cs-card :title="t('main.ct.执行结果')">
    <a-row :gutter="32">
      <CsFormItem
        :span="1"
        is-txt
        :label="t('main.ct.内控测试程序')"
        v-model="modelValue.rtKcpInfo.internalTestProcedure"
        form-type="textarea"
        disabled-item
      />
      <CsFormItem
        :span="1"
        is-txt
        :label="t('main.ct.内控测试文档说明')"
        v-model="modelValue.rtKcpInfo.internalControlDesc"
        form-type="textarea"
        disabled-item
      />
    </a-row>
    <a-row :gutter="32">
      <CsFormItem
        :span="3"
        :label="t('main.ct.是否遵从')"
        v-model="modelValue.obey"
        required
        prop="obey"
        form-type="select"
        @change="clearValidate('obey')"
      />
      <CsFormItem
        :span="3"
        :label="t('main.ct.是否有内控测试文档')"
        v-model="modelValue.testDoc"
        required
        prop="testDoc"
        form-type="select"
        @change="clearValidate('testDoc')"
      />
    </a-row>
  </cs-card>
</template>

<script lang="ts" setup>
  import { computed, provide, ref, nextTick } from 'vue';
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
</script>
