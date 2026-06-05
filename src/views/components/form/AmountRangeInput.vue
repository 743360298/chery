<template>
  <div class="amount-range-input">
    <a-input-number v-model:value="entity.minVal" :maxlength="10" :controls="false" :placeholder="t('sys.form.请输入')" @blur="validateInputs" />
    <span style="padding: 0 5px;">-</span>
    <a-input-number v-model:value="entity.maxVal" :maxlength="10" :controls="false" :placeholder="t('sys.form.请输入')" @blur="validateInputs" />
  </div>
</template>

<script lang="ts" setup>
  import { ref, watch } from 'vue'
  import { useI18n } from '@/hooks/web/useI18n';
  import { message } from 'ant-design-vue';

  interface Props {
    modelValue: string;
  }
  const props = withDefaults(defineProps<Props>(), {
    modelValue: '',
  });

  const { t } = useI18n();

  const inputVal = ref(props.modelValue);
  const entity = ref({
    minVal: '',
    maxVal: '',
  })

  const emit = defineEmits(['update:modelValue']);

  watch(
    () => props.modelValue,
    () => {
      inputVal.value = props.modelValue;
    }
  );

  watch(
    () => entity.value,
    () => {
      // emit('update:modelValue', entity.value);
    }
  );

  // 验证数字范围
  const validateInputs = () => {
    // 数字格式校验
    if (!isValidNumber(entity.value.minVal) || !isValidNumber(entity.value.maxVal)) {
      message.info(t('main.index.请输入有效数字'))
      return false;
    }

    // 范围校验
    if (entity.value.minVal !== '' && entity.value.maxVal !== '') {
      const minNum = Number(entity.value.minVal);
      const maxNum = Number(entity.value.maxVal);

      if (minNum > maxNum) {
        message.info(t('main.index.最小值不能大于最大值，请重新输入'))
        entity.value.maxVal = ''
        return false;
      }
    }

    return true;
  };

  // 验证输入值是否为有效数字
  const isValidNumber = (val: string): boolean => {
    if (val === '') return true;
    const num = Number(val);
    return !isNaN(num) && isFinite(num);
  };
</script>

<style lang="less">
  .amount-range-input{
    display: flex;
    align-items: center;

    .ant-input-number{
      width: 100%;
    }
  }
</style>
