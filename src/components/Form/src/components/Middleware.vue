<template>
  <div :id="formItemId" class="j-form-item-middleware">
    <slot></slot>
  </div>
</template>

<script setup>
  import { ref } from 'vue';

  const formItemId = ref(null);
  const props = defineProps(['formName', 'fieldName']);
  if (props.formName && props.fieldName) {
    formItemId.value = `${props.formName}_${props.fieldName}`;
  }

</script>

<style lang="less" scoped>

  div > :deep(.ant-picker) {
    width: 100%;
  }

</style>
