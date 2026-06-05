import { ref, type Ref } from 'vue';
import { useI18n } from 'vue-i18n';
//import { message } from 'ant-design-vue';

interface UseValidationOptions {
  formState: Ref<any>;
  selectedPRCheckLibraries: Ref<any[]>;
  baseFormRef: Ref<any>;
  pendingReviewCardRef: Ref<any>;
  isPendingReviewStatus: Ref<boolean>;
}

/**
 * 表单校验 composable
 */
export const useValidation = (options: UseValidationOptions) => {
  // 在组合函数内部获取国际化函数（必须在 setup/组合函数上下文中调用）
  const { t } = useI18n();
  const { selectedPRCheckLibraries, baseFormRef, pendingReviewCardRef, isPendingReviewStatus } = options;
  // 校验提示状态
  const validateErrors = ref({
    baseForm: '',
    checkList: '',
    execution: '',
  });

  /**
   * 触发 BaseForm 内部校验（除国家/子公司/作战单元外）
   */
  const validateBaseForm = async () => {
    validateErrors.value.baseForm = '';
    try {
      await (baseFormRef.value?.validate?.() ?? Promise.resolve());
      return true;
    } catch {
      validateErrors.value.baseForm = t('main.pr.请至少关联一条PR检查库');
      return false;
    }
  };

  /**
   * 触发校验：检查库至少一条
   * @param currentStep 当前步骤
   */
  const validateExtra = (_currentStep?: number) => {
    validateErrors.value.checkList = '';

    // 验证PR检查库至少有一条
    const checkList = (selectedPRCheckLibraries.value || []).filter((item: any) => item?.id);
    if (checkList.length === 0) {
      validateErrors.value.checkList = t('main.pr.请至少关联一条PR检查库');
      return false;
    }

    return true;
  };

  /**
   * 待复核场景：复核结果校验
   */
  const validatePendingReview = async () => {
    if (!isPendingReviewStatus.value) return true;
    const validator = pendingReviewCardRef.value?.validateReviewForm;
    if (validator) {
      return await validator();
    }
    return true;
  };

  return {
    validateErrors,
    validateBaseForm,
    validateExtra,
    validatePendingReview,
  };
};
