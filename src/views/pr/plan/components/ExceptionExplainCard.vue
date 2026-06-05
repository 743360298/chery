<template>
  <CsCard :title="t('main.pr.异常解释')">
    <div class="exception-explain-card">
      <CsFormItem
        :span="1"
        :label="t('main.pr.异常解释')"
        v-model="innerExceptionExplain"
        form-type="textarea"
        :rows="4"
        :maxlength="500"
        :required="!disabled"
        :disabled-item="disabled"
        :placeholder="t('main.pr.请输入异常解释')"
        @update:modelValue="emitExceptionExplain"
      />
    </div>
  </CsCard>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  // @ts-ignore
  import CsCard from '@/components/CsCard/index.vue';
  // @ts-ignore
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';

  interface ReviewResult {
    id?: string | number;
    exceptionExplain?: string;
    [key: string]: any;
  }

  interface Props {
    reviewResult?: ReviewResult[];
    disabled?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    reviewResult: () => [],
    disabled: false,
  });

  const { t } = useI18n();

  const emit = defineEmits<{
    (e: 'update:reviewResult', val: ReviewResult[]): void;
  }>();

  // 从 reviewResult 列表中获取第一条记录的 exceptionExplain
  const currentReviewResult = computed(() => {
    return props.reviewResult && props.reviewResult.length > 0 ? props.reviewResult[0] : null;
  });

  const innerExceptionExplain = ref(currentReviewResult.value?.exceptionExplain || '');

  watch(
    () => currentReviewResult.value?.exceptionExplain,
    (val) => {
      innerExceptionExplain.value = val || '';
    },
    { immediate: true }
  );

  const emitExceptionExplain = () => {
    // 确保 reviewResult 至少有一条记录
    let updatedReviewResult = [...(props.reviewResult || [])];
    if (updatedReviewResult.length === 0) {
      // 如果没有记录，创建一条新记录
      updatedReviewResult = [{ exceptionExplain: innerExceptionExplain.value }];
    } else {
      // 更新第一条记录的 exceptionExplain
      updatedReviewResult[0] = {
        ...updatedReviewResult[0],
        exceptionExplain: innerExceptionExplain.value,
      };
    }
    emit('update:reviewResult', updatedReviewResult);
  };
</script>

<style scoped lang="less">
  .exception-explain-card {
    padding: 16px 0;

    :deep(.ant-form-item-label) {
      text-align: left;
    }
  }
</style>
