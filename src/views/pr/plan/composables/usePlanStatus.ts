import { computed, type Ref } from 'vue';

/**
 * PR计划状态管理 composable
 */
export const usePlanStatus = (formState: Ref<any>, type: string, id: string) => {
  // 是否为新建模式（没有id，数据库没有数据）
  const isNewMode = computed(() => type === 'add' || (!id && !formState.value.planStatus));

  // 是否为草稿状态
  const isDraftStatus = computed(() => formState.value.planStatus === '草稿');

  // 是否为进行中状态
  const isInProgressStatus = computed(() => formState.value.planStatus === '进行中');

  // 是否为待复核状态
  const isPendingReviewStatus = computed(() => formState.value.planStatus === '待复核');

  // 是否为已完成状态
  const isCompletedStatus = computed(() => formState.value.planStatus === '已完成');

  // 是否为待发布状态
  const isPendingPublishStatus = computed(() => formState.value.planStatus === '待发布');

  // 是否为审批中状态
  const isApprovingStatus = computed(() => formState.value.planStatus === '审批中');

  // 是否为已发布状态
  const isPublishedStatus = computed(() => formState.value.planStatus === '已发布');

  // 是否为只读状态（待开始、已完成、待发布、审批中、已发布）
  const isReadOnlyStatus = computed(
    () =>
      formState.value.planStatus === '待开始' ||
      isCompletedStatus.value ||
      isPendingPublishStatus.value ||
      isApprovingStatus.value ||
      isPublishedStatus.value
  );

  // BC复核是否有记录
  // BC复核是否有记录：严格依赖 rejectCount 大于 0 表示有历史驳回记录（避免基于未保存的 reviewResult 判定）
  const hasBCReviewRecord = computed(() => {
    const reviewResult = formState.value.reviewResult || [];
    const status = formState.value.planStatus;
    if (status === '待复核') {
      return Number(formState.value.rejectCount || 0) > 0;
    }
    return Array.isArray(reviewResult) && reviewResult.length > 0;
  });

  // 根据 planStatus 计算当前实际步骤
  const currentStep = computed(() => {
    const status = formState.value.planStatus;

    // 新增模式，或者状态为空、草稿、待开始，显示第一步
    if (type === 'add' || !status || status === '草稿' || status === '待开始') {
      return 0;
    }

    // 进行中 -> 第二步
    if (status === '进行中') {
      return 1;
    }

    // 待复核 -> 第三步
    if (status === '待复核') {
      return 2;
    }

    // 已完成、待发布、审批中、已发布 -> 第四步
    if (status === '已完成' || status === '待发布' || status === '审批中' || status === '已发布') {
      return 3;
    }

    // 默认第一步
    return 0;
  });

  return {
    isNewMode,
    isDraftStatus,
    isInProgressStatus,
    isPendingReviewStatus,
    isCompletedStatus,
    isPendingPublishStatus,
    isApprovingStatus,
    isPublishedStatus,
    isReadOnlyStatus,
    hasBCReviewRecord,
    currentStep,
  };
};
