<!-- Matrix Category 基本信息 -->
<template>
  <a-layout class="company-cancellation-form">
    <a-spin :spinning="false">
      <a-layout-content>
        <CsCard :title="t('main.index.基本信息')">
          <div class="product-release-base-info-form">
            <a-form :model="props.formState" layout="vertical" :wrapper-col="{ span: 24 }">
              <a-row :gutter="32">
                <a-col class="gutter-row" :span="8">
                  <a-form-item :label="t('main.index.矩阵分类名称')" :validate-status="fieldErrors.categoryName ? 'error' : ''" required>
                    <a-input
                      v-model:value="props.formState.categoryName"
                      :placeholder="t('main.index.请输入')"
                      :disabled="props.disabled"
                      maxlength="50"
                      @input="clearFieldError('categoryName')"
                      @blur="validateField('categoryName')"
                    />
                    <!-- :disabled="props.disabled || !!props.formState.flag" -->
                    <div v-if="fieldErrors.categoryName" class="error-text">{{ fieldErrors.categoryName }}</div>
                  </a-form-item>
                </a-col>

                <a-col class="gutter-row" :span="8">
                  <a-form-item :label="t('main.index.矩阵分类编码')" :validate-status="fieldErrors.categoryCode ? 'error' : ''" required>
                    <a-input
                      v-model:value="props.formState.categoryCode"
                      :placeholder="t('main.index.请输入')"
                      :disabled="props.disabled || !!props.formState.flag"
                      maxlength="50"
                      @input="clearFieldError('categoryCode')"
                      @blur="validateField('categoryCode')"
                    />
                    <div v-if="fieldErrors.categoryCode" class="error-text">{{ fieldErrors.categoryCode }}</div>
                  </a-form-item>
                </a-col>

                <a-col class="gutter-row" :span="8">
                  <a-form-item :label="t('main.index.规则')">
                    <a-input
                      v-model:value="ruleDisplay"
                      :placeholder="t('main.index.请选择')"
                      :disabled="props.disabled"
                      readonly
                      :allow-clear="!props.disabled && !!props.formState.ruleId"
                      class="selector-input"
                      @click="handleOpenRuleModal"
                      @change="handleRuleInputChange"
                    >
                      <template #suffix>
                        <Icon v-if="!props.disabled" icon="ant-design:search-outlined" />
                      </template>
                    </a-input>
                  </a-form-item>
                </a-col>

                <a-col class="gutter-row" :span="8">
                  <a-form-item :label="t('main.index.SOD名称')" :validate-status="fieldErrors.sodName ? 'error' : ''" required>
                    <a-input
                      v-model:value="sodDisplay"
                      :placeholder="t('main.index.请选择')"
                      :disabled="props.disabled"
                      readonly
                      :allow-clear="!props.disabled && !!props.formState.sodId"
                      class="selector-input"
                      @click="handleOpenSodModal"
                      @change="handleSodInputChange"
                    >
                      <template #suffix>
                        <Icon v-if="!props.disabled" icon="ant-design:search-outlined" />
                      </template>
                    </a-input>
                    <div v-if="fieldErrors.sodName" class="error-text">{{ fieldErrors.sodName }}</div>
                  </a-form-item>
                </a-col>

                <a-col class="gutter-row" :span="8">
                  <a-form-item :label="t('main.index.创建人')">
                    <a-input v-model:value="props.formState.createBy_dictText" disabled />
                  </a-form-item>
                </a-col>

                <a-col class="gutter-row" :span="8">
                  <a-form-item :label="t('main.index.创建人部门')">
                    <a-input v-model:value="props.formState.sysOrgCode_dictText" disabled />
                  </a-form-item>
                </a-col>
              </a-row>
            </a-form>
          </div>
        </CsCard>
      </a-layout-content>
    </a-spin>
    <RuleSelectModal @register="registerRuleModal" @on-select="handleRuleSelected" />
    <SodSelectModal @register="registerSodModal" @on-select="handleSodSelected" />
  </a-layout>
</template>

<script lang="ts" name="MatrixCategoryBaseInfo" setup>
  import { computed, reactive, withDefaults } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import CsCard from '@/components/CsCard/index.vue';
  import type { MatrixCategoryFormData } from '../type';
  import { useModal } from '@/components/Modal';
  import RuleSelectModal from './RuleSelectModal.vue';
  import SodSelectModal from './SodSelectModal.vue';
  import Icon from '@/components/Icon';

  const { t } = useI18n();

  const props = withDefaults(
    defineProps<{
      disabled: boolean;
      formState: MatrixCategoryFormData;
      isAdd?: boolean;
    }>(),
    {
      isAdd: true,
    }
  );

  const fieldErrors = reactive<Record<string, string>>({
    categoryName: '',
    categoryCode: '',
    sodName: '',
  });

  const validationRules = {
    categoryName: {
      required: true,
      message: t('main.index.矩阵分类名称') + t('sys.form.不能为空'),
      validator: (value: string) => !!value && value.trim() !== '',
    },
    categoryCode: {
      required: true,
      message: t('main.index.矩阵分类编码') + t('sys.form.不能为空'),
      validator: (value: string) => !!value && value.trim() !== '',
    },
    sodName: {
      required: true,
      message: t('main.index.SOD名称') + t('sys.form.不能为空'),
      validator: (value: string) => !!value && value.trim() !== '',
    },
  };

  const validateField = (field: keyof typeof fieldErrors) => {
    const rule = validationRules[field];
    if (!rule) return true;
    const value = props.formState[field];
    if (rule.required && !rule.validator(String(value ?? ''))) {
      fieldErrors[field] = rule.message;
      return false;
    }
    fieldErrors[field] = '';
    return true;
  };

  const clearFieldError = (field: keyof typeof fieldErrors) => {
    fieldErrors[field] = '';
  };

  const [registerRuleModal, { openModal: openRuleModal }] = useModal();
  const [registerSodModal, { openModal: openSodModal }] = useModal();

  const ruleDisplay = computed({
    get: () => props.formState.ruleName || '',
    set: (val: string) => {
      if (!val) {
        props.formState.ruleId = '';
        props.formState.ruleName = '';
      }
    },
  });

  const sodDisplay = computed({
    get: () => props.formState.sodName || '',
    set: (val: string) => {
      if (!val) {
        props.formState.sodId = '';
        props.formState.sodName = '';
      }
    },
  });

  const handleRuleSelected = (record: { id: string | number; ruleName?: string; ruleCode?: string }) => {
    if (!record) return;
    props.formState.ruleId = record.id !== undefined && record.id !== null ? String(record.id) : '';
    props.formState.ruleName = record.ruleName || '';
  };

  const handleSodSelected = (record: { id: string | number; name?: string; coding?: string }) => {
    if (!record) return;
    props.formState.sodId = record.id !== undefined && record.id !== null ? String(record.id) : '';
    props.formState.sodName = record.name || '';
  };

  const handleOpenRuleModal = (event: MouseEvent) => {
    if (props.disabled) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest('.ant-input-clear-icon')) {
      return;
    }
    openRuleModal(true);
  };

  const handleOpenSodModal = (event: MouseEvent) => {
    if (props.disabled) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest('.ant-input-clear-icon')) {
      return;
    }
    openSodModal(true);
  };

  const handleRuleInputChange = (event: Event) => {
    const target = event.target as HTMLInputElement;
    if (!target?.value) {
      props.formState.ruleId = '';
      props.formState.ruleName = '';
    }
  };

  const handleSodInputChange = (event: Event) => {
    const target = event.target as HTMLInputElement;
    if (!target?.value) {
      props.formState.sodId = '';
      props.formState.sodName = '';
    }
  };

  const validateAll = () => {
    let valid = true;
    (Object.keys(fieldErrors) as Array<keyof typeof fieldErrors>).forEach((key) => {
      valid = validateField(key) && valid;
    });
    return valid;
  };

  defineExpose({
    validate: async () => {
      const ok = validateAll();
      if (!ok) {
        return Promise.reject(new Error(t('main.index.请填写所有必填项')));
      }
      return Promise.resolve();
    },
  });
</script>

<style scoped>
  .error-text {
    color: #ff4d4f;
    font-size: 12px;
    margin-top: 4px;
    line-height: 1.5;
  }

  .selector-input {
    cursor: pointer;
  }

  .selector-input[disabled] {
    cursor: not-allowed;
  }

  :deep(.ant-form-item-has-error .ant-input) {
    border-color: #ff4d4f !important;
  }

  :deep(.ant-form-item-has-error .ant-input:focus) {
    border-color: #ff4d4f !important;
    box-shadow: 0 0 0 2px rgba(255, 77, 79, 0.2) !important;
  }
</style>
