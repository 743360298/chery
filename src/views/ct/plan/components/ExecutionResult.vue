<template>
  <cs-card :title="t('main.ct.执行结果')">
    <a-row :gutter="32">
      <CsFormItem
        :span="1"
        is-txt
        :label="t('main.ct.内控测试程序')"
        v-model="modelValue.ctKcpInfo.internalTestProcedure"
        form-type="textarea"
        disabled-item
      />
      <CsFormItem
        :span="1"
        is-txt
        :label="t('main.ct.内控测试文档说明')"
        v-model="modelValue.ctKcpInfo.internalControlDesc"
        form-type="textarea"
        disabled-item
      />
    </a-row>
    <a-row :gutter="32">
      <CsFormItem
        :span="3"
        :label="t('main.ct.缺陷样本数量')"
        v-model="modelValue.flawNum"
        prop="flawNum"
        :rules="priceRules"
        @change="clearValidate('flawNum')"
      />
      <CsFormItem
        :span="3"
        :label="t('main.ct.是否遵从')"
        v-model="modelValue.obey"
        required
        prop="obey"
        code="ct_obey"
        form-type="select"
        @change="clearValidate('obey')"
      />
      <CsFormItem
        :span="3"
        :label="t('main.ct.是否有内控测试文档')"
        v-model="modelValue.testDoc"
        required
        prop="testDoc"
        code="ct_obey"
        form-type="select"
        @change="clearValidate('testDoc')"
      />
      <CsFormItem :span="1" :label="t('main.ct.内控测试描述')" v-model="modelValue.testDescription" form-type="textarea" />
    </a-row>
  </cs-card>
</template>

<script lang="ts" setup>
  import { computed, provide, ref, nextTick } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import { useRoute } from 'vue-router';
  import CsCard from '@/components/CsCard/index.vue';
  import { checkNumberInteger } from '@/utils/form-validate';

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

  const maxSampleLength = computed(() => {
    return props.modelValue?.sampleList?.length || 0;
  });

  const priceRules = computed(() => [
    {
      validator: checkNumberInteger,
      message: t('sys.validator.请输入整数'),
      trigger: 'blur',
    },
    {
      validator: (rule: any, value: number) => {
        if (maxSampleLength.value > 0 && value > maxSampleLength.value && +props.modelValue?.isSample === 1) {
          return Promise.reject(t('main.ct.输入值不能超过样本数量'));
        }
        return Promise.resolve();
      },
      trigger: 'blur',
    },
  ]);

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
