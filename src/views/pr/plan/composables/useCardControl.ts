import { computed, type Ref } from 'vue';

interface UseCardControlOptions {
  viewingStep: Ref<number>;
  currentStep: Ref<number>;
  isInProgressStatus: Ref<boolean>;
  isPendingReviewStatus: Ref<boolean>;
  isReadOnlyStatus: Ref<boolean>;
  hasBCReviewRecord: Ref<boolean>;
  isNewMode: Ref<boolean>;
  isDraftStatus: Ref<boolean>;
  disabled: Ref<boolean>;
}

/**
 * 卡片显示和禁用控制 composable
 */
export const useCardControl = (options: UseCardControlOptions) => {
  const {
    viewingStep,
    currentStep,
    isInProgressStatus,
    isPendingReviewStatus,
    isReadOnlyStatus,
    hasBCReviewRecord,
    isNewMode,
    isDraftStatus,
    disabled,
  } = options;
  // ========== 卡片显示控制 ==========
  const showBaseForm = computed(() => {
    if (viewingStep.value === 0) return true;
    if (viewingStep.value === 1) {
      return isInProgressStatus.value || isPendingReviewStatus.value;
    }
    if (viewingStep.value === 2) {
      return isPendingReviewStatus.value;
    }
    if (viewingStep.value === 3) {
      return false;
    }
    return false;
  });

  const showPRCheckLibrary = computed(() => {
    return viewingStep.value === 0;
  });

  const showSampleInfo = computed(() => {
    return viewingStep.value === 0 || viewingStep.value === 1;
  });

  const showPRExecute = computed(() => {
    return viewingStep.value === 1;
  });

  const showDefectConfirmation = computed(() => {
    return viewingStep.value === 1;
  });

  const showExecutionFiles = computed(() => {
    return viewingStep.value === 1 || (viewingStep.value === 3 && isReadOnlyStatus.value);
  });

  const showBCReview = computed(() => {
    return viewingStep.value === 1 && hasBCReviewRecord.value;
  });

  const showExceptionExplain = computed(() => {
    if (!hasBCReviewRecord.value) return false;
    return viewingStep.value === 1 && isInProgressStatus.value;
  });

  const showReadOnlyReview = computed(() => {
    return isReadOnlyStatus.value && viewingStep.value === 2;
  });

  // ========== 卡片禁用控制 ==========
  const baseFormDisabled = computed(() => {
    if (isReadOnlyStatus.value) return true;
    if (viewingStep.value !== currentStep.value) return true;
    if (viewingStep.value === 0) {
      return disabled.value || (!isNewMode.value && !isDraftStatus.value);
    }
    return true;
  });

  const sampleInfoDisabled = computed(() => {
    if (isReadOnlyStatus.value) return true;
    if (viewingStep.value !== currentStep.value) return true;
    if (viewingStep.value === 0) {
      return disabled.value || (!isNewMode.value && !isDraftStatus.value);
    }
    if (viewingStep.value === 1 && isInProgressStatus.value) {
      return disabled.value;
    }
    return true;
  });

  const prExecuteDisabled = computed(() => {
    if (disabled.value) return true;
    if (isReadOnlyStatus.value) return true;
    if (viewingStep.value !== currentStep.value) return true;
    if (viewingStep.value === 1 && isInProgressStatus.value) {
      return disabled.value;
    }
    return true;
  });

  const pendingReviewCardDisabled = computed(() => {
    if (disabled.value) return true;
    if (viewingStep.value !== currentStep.value) return true;
    return !(isPendingReviewStatus.value && viewingStep.value === 2);
  });

  return {
    // 显示控制
    showBaseForm,
    showPRCheckLibrary,
    showSampleInfo,
    showPRExecute,
    showDefectConfirmation,
    showExecutionFiles,
    showBCReview,
    showExceptionExplain,
    showReadOnlyReview,
    // 禁用控制
    baseFormDisabled,
    sampleInfoDisabled,
    prExecuteDisabled,
    pendingReviewCardDisabled,
  };
};
