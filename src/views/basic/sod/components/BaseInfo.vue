<!-- SOD基础信息 -->
<template>
  <a-layout class="company-cancellation-form">
    <a-spin tip="Loading..." :spinning="false">
      <a-layout-content>
        <CsCard :title="props.itemTitle">
          <div class="product-release-base-info-form">
            <a-form ref="formRef" :model="props.formState" layout="vertical" :wrapper-col="{ span: 24 }">
              <a-row :gutter="32">
                <!-- SOD编号 -->
                <a-col class="gutter-row" :span="8">
                  <a-form-item :label="t('main.index.SOD编号')">
                    <a-input v-if="props.formState.coding" v-model:value="props.formState.coding" :placeholder="t('main.index.请输入')" disabled />
                    <a-input v-else v-model:value="tiShiText" :placeholder="t('main.index.请输入')" disabled />
                  </a-form-item>
                </a-col>

                <!-- SOD名称 -->
                <a-col class="gutter-row" :span="8">
                  <a-form-item :label="t('main.index.SOD名称')" :validate-status="fieldErrors.name ? 'error' : ''" required>
                    <a-input
                      v-model:value="props.formState.name"
                      :placeholder="t('main.index.请输入')"
                      :disabled="props.disabled"
                      maxlength="50"
                      @blur="validateField('name')"
                      @input="clearFieldError('name')"
                    />
                    <div v-if="fieldErrors.name" class="error-text">{{ fieldErrors.name }}</div>
                  </a-form-item>
                </a-col>

                <!-- 创建人 -->
                <a-col class="gutter-row" :span="8">
                  <a-form-item :label="t('main.index.创建人')">
                    <a-input v-model:value="props.formState.createBy_dictText" :placeholder="t('main.index.请输入')" disabled />
                  </a-form-item>
                </a-col>

                <!-- 创建人部门 -->
                <a-col class="gutter-row" :span="8">
                  <a-form-item :label="t('main.index.创建人部门')">
                    <a-input v-model:value="props.formState.sysOrgCode_dictText" :placeholder="t('main.index.请输入')" disabled />
                  </a-form-item>
                </a-col>

                <!-- 状态 -->
                <a-col class="gutter-row" :span="8">
                  <a-form-item :label="t('main.index.状态')">
                    <a-input v-model:value="stateText" :placeholder="t('main.index.请输入')" disabled />
                  </a-form-item>
                </a-col>
              </a-row>
            </a-form>
          </div>
        </CsCard>
      </a-layout-content>
    </a-spin>
  </a-layout>
</template>

<script lang="ts" name="SODBaseInfo" setup>
  import { useI18n } from '@/hooks/web/useI18n';
  import { SodFormData } from '../type';
  import { computed, ref, reactive } from 'vue';
  import { getTextFromDict } from '@/utils/dict';
  import CsCard from '@/components/CsCard/index.vue';

  const { t } = useI18n();
  const props = defineProps<{
    disabled: boolean;
    itemTitle: string;
    formState: SodFormData;
  }>();

  // 表单引用
  const formRef = ref();

  const tiShiText = ref(t('main.index.系统自动生成'));

  // 字段错误信息
  const fieldErrors = reactive<Record<string, string>>({
    name: '',
  });

  // 状态文本显示（从字典获取）
  const stateText = computed({
    get: () => getTextFromDict(String(props.formState.status), 'sod_status'),
    set: () => {},
  });

  // 验证规则配置
  const validationRules = {
    name: {
      required: true,
      message: t('main.index.SOD名称') + t('sys.form.不能为空'),
      validator: (value: string) => {
        return value && value.trim() !== '';
      },
    },
    businessDomain: {
      required: false,
      message: '',
      validator: () => true,
    },
  };

  // 验证单个字段
  const validateField = (field: keyof typeof fieldErrors) => {
    const rule = validationRules[field];
    if (!rule) return true;

    const value = props.formState[field];
    if (rule.required && !rule.validator(value as any)) {
      fieldErrors[field] = rule.message;
      return false;
    }

    fieldErrors[field] = '';
    return true;
  };

  // 清除字段错误
  const clearFieldError = (field: keyof typeof fieldErrors) => {
    fieldErrors[field] = '';
  };

  // 验证所有字段
  const validateAllFields = (): boolean => {
    let isValid = true;

    // 验证所有必填字段
    Object.keys(fieldErrors).forEach((field) => {
      const valid = validateField(field as keyof typeof fieldErrors);
      if (!valid) {
        isValid = false;
      }
    });

    return isValid;
  };

  // 暴露验证方法
  defineExpose({
    validate: async () => {
      const isValid = validateAllFields();
      if (!isValid) {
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

  :deep(.ant-form-item-has-error .ant-input),
  :deep(.ant-form-item-has-error .ant-select-selector) {
    border-color: #ff4d4f !important;
  }

  :deep(.ant-form-item-has-error .ant-input:focus),
  :deep(.ant-form-item-has-error .ant-select-selector:focus) {
    border-color: #ff4d4f !important;
    box-shadow: 0 0 0 2px rgba(255, 77, 79, 0.2) !important;
  }
</style>
