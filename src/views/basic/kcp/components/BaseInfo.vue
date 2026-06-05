<!-- KCP基础信息 -->
<template>
  <a-layout class="company-cancellation-form">
    <a-spin tip="Loading..." :spinning="false">
      <a-layout-content>
        <CsCard :title="t(`main.index.${props.itemTitle}`)">
          <div class="product-release-base-info-form">
            <a-form ref="formRef" :model="props.formState" layout="vertical" :wrapper-col="{ span: 24 }">
              <a-row :gutter="32">
                <!-- 控制点编号 -->
                <a-col class="gutter-row" :span="8">
                  <a-form-item :label="t('main.index.控制点编号')">
                    <a-input
                      v-if="!!props.formState.controlPointCode"
                      v-model:value="props.formState.controlPointCode"
                      :placeholder="t('main.index.请输入')"
                      disabled
                    />
                    <a-input v-else v-model:value="tiShiText" disabled />
                  </a-form-item>
                </a-col>

                <!-- 控制点名称 -->
                <a-col class="gutter-row" :span="8">
                  <a-form-item :label="t('main.index.控制点名称')" :validate-status="fieldErrors.controlPointName ? 'error' : ''" required>
                    <a-input
                      v-model:value="props.formState.controlPointName"
                      :placeholder="t('main.index.请输入')"
                      :disabled="props.disabled"
                      @blur="validateField('controlPointName')"
                      @input="clearFieldError('controlPointName')"
                    />
                    <div v-if="fieldErrors.controlPointName" class="error-text">{{ fieldErrors.controlPointName }}</div>
                  </a-form-item>
                </a-col>

                <!-- 是否关键控制点 -->
                <a-col class="gutter-row" :span="8">
                  <a-form-item :label="t('main.index.是否关键控制点')" :validate-status="fieldErrors.isKeyControlPoint ? 'error' : ''" required>
                    <a-radio-group
                      v-model:value="props.formState.isKeyControlPoint"
                      :disabled="props.disabled"
                      @change="clearFieldError('isKeyControlPoint')"
                      @blur="validateField('isKeyControlPoint')"
                    >
                      <a-radio :value="1">{{ t('main.index.是') }}</a-radio>
                      <a-radio :value="2">{{ t('main.index.否') }}</a-radio>
                    </a-radio-group>
                    <div v-if="fieldErrors.isKeyControlPoint" class="error-text">{{ fieldErrors.isKeyControlPoint }}</div>
                  </a-form-item>
                </a-col>

                <!-- 测试场景 -->
                <a-col class="gutter-row" :span="8">
                  <a-form-item :label="t('main.index.测试场景')" :validate-status="fieldErrors.testScenario ? 'error' : ''">
                    <a-select
                      v-model:value="props.formState.testScenario"
                      :placeholder="t('main.index.请选择')"
                      :disabled="props.disabled"
                      :options="testScenarioOptions"
                      @change="clearFieldError('testScenario')"
                      @blur="validateField('testScenario')"
                    />
                    <div v-if="fieldErrors.testScenario" class="error-text">{{ fieldErrors.testScenario }}</div>
                  </a-form-item>
                </a-col>

                <!-- 内控矩阵分类 -->
                <a-col class="gutter-row" :span="8">
                  <a-form-item :label="t('main.index.内控矩阵分类')" :validate-status="fieldErrors.matrixId ? 'error' : ''" required>
                    <a-select
                      v-model:value="props.formState.matrixId"
                      :placeholder="t('main.index.请选择')"
                      :disabled="props.disabled"
                      :options="matrixSelectOptions"
                      @change="clearFieldError('matrixId')"
                      @blur="validateField('matrixId')"
                    />
                    <div v-if="fieldErrors.matrixId" class="error-text">{{ fieldErrors.matrixId }}</div>
                  </a-form-item>
                </a-col>

                <!-- 责任部门 -->
                <a-col class="gutter-row" :span="8">
                  <a-form-item :label="t('main.index.责任部门')" :validate-status="fieldErrors.responsibleDepartment ? 'error' : ''" required>
                    <JSelectDept
                      v-if="!props.disabled"
                      :rowKey="'orgCode'"
                      :labelKey="'departName'"
                      v-model:value="props.formState.responsibleDepartment"
                      :placeholder="t('main.index.请选择')"
                      :multiple="true"
                      :showButton="false"
                      :checkStrictly="true"
                      @select="handleDeptSelect"
                    />
                    <a-input v-else v-model:value="props.formState.responsibleDepartment_dictText" disabled />
                    <div v-if="fieldErrors.responsibleDepartment" class="error-text">{{ fieldErrors.responsibleDepartment }}</div>
                  </a-form-item>
                </a-col>

                <!-- 生效日期 -->
                <a-col class="gutter-row" :span="8">
                  <a-form-item :label="t('main.index.生效日期')" :validate-status="fieldErrors.effectiveDate ? 'error' : ''" required>
                    <a-date-picker
                      v-model:value="effectiveDateValue"
                      :placeholder="t('main.index.请选择')"
                      :disabled="props.disabled"
                      style="width: 100%"
                      value-format="YYYY-MM-DD"
                      @change="handleEffectiveDateChange"
                      @blur="validateField('effectiveDate')"
                    />
                    <div v-if="fieldErrors.effectiveDate" class="error-text">{{ fieldErrors.effectiveDate }}</div>
                  </a-form-item>
                </a-col>

                <!-- 控制类型 -->
                <a-col class="gutter-row" :span="8">
                  <a-form-item :label="t('main.index.控制类型')">
                    <a-select
                      v-model:value="props.formState.controlType"
                      :placeholder="t('main.index.请选择')"
                      :disabled="props.disabled"
                      :options="controlTypeOptions"
                    />
                  </a-form-item>
                </a-col>

                <!-- 控制频率 -->
                <a-col class="gutter-row" :span="8">
                  <a-form-item :label="t('main.index.控制频率')" :validate-status="fieldErrors.controlFrequency ? 'error' : ''" required>
                    <a-select
                      v-model:value="props.formState.controlFrequency"
                      :placeholder="t('main.index.请选择')"
                      :disabled="props.disabled"
                      :options="controlFrequencyOptions"
                      @change="clearFieldError('controlFrequency')"
                      @blur="validateField('controlFrequency')"
                    />
                    <div v-if="fieldErrors.controlFrequency" class="error-text">{{ fieldErrors.controlFrequency }}</div>
                  </a-form-item>
                </a-col>

                <!-- 是否影响财报内控 -->
                <a-col class="gutter-row" :span="8">
                  <a-form-item :label="t('main.index.是否影响财报内控')">
                    <a-radio-group v-model:value="props.formState.isImpactFinancialReport" :disabled="props.disabled">
                      <a-radio :value="1">{{ t('main.index.是') }}</a-radio>
                      <a-radio :value="2">{{ t('main.index.否') }}</a-radio>
                    </a-radio-group>
                  </a-form-item>
                </a-col>

                <!-- 财报科目 (条件显示) -->
                <a-col v-if="financialSubjectDisabled" class="gutter-row" :span="8">
                  <a-form-item :label="t('main.index.财报科目')">
                    <a-input
                      v-model:value="props.formState.financialSubject"
                      :placeholder="t('main.index.请输入')"
                      :disabled="props.disabled"
                      @blur="validateField('financialSubject')"
                      @input="clearFieldError('financialSubject')"
                    />
                    <div v-if="fieldErrors.financialSubject" class="error-text">{{ fieldErrors.financialSubject }}</div>
                  </a-form-item>
                </a-col>

                <!-- 相关系统 -->
                <a-col class="gutter-row" :span="8">
                  <a-form-item :label="t('main.index.相关系统')">
                    <a-select
                      v-model:value="props.formState.relatedSystem"
                      :placeholder="t('main.index.请选择')"
                      :disabled="props.disabled"
                      :options="relatedSystemOptions"
                    />
                  </a-form-item>
                </a-col>

                <!--抽样方式-->
                <a-col class="gutter-row" :span="8">
                  <a-form-item :label="t('main.index.抽样方式')">
                    <a-select
                      v-model:value="props.formState.samplingType"
                      :placeholder="t('main.index.请选择')"
                      :disabled="props.disabled"
                      :options="samplingSourceOptions"
                      allow-clear
                    />
                  </a-form-item>
                </a-col>

                <!--抽样方案-->
                <a-col class="gutter-row" :span="8">
                  <a-form-item :label="t('main.ct.抽样方案')">
                    <SamplingSelect
                      v-model="props.formState.samplingId"
                      :name="props.formState.samplingName || props.formState?.sampling?.schemeName"
                      :default-selected-keys="[props.formState.samplingId]"
                      :disabled="props.disabled"
                      @update:name="
                        (name) => {
                          props.formState.samplingName = name;
                        }
                      "
                    />
                  </a-form-item>
                </a-col>

                <!-- 创建人 -->
                <!--<a-col class="gutter-row" :span="8">-->
                <!--  <a-form-item :label="t('main.index.创建人')">-->
                <!--    <a-input v-model:value="props.formState.createBy_dictText" :placeholder="t('main.index.请输入')" disabled />-->
                <!--  </a-form-item>-->
                <!--</a-col>-->

                <!-- 创建人部门 -->
                <!--<a-col class="gutter-row" :span="8">-->
                <!--  <a-form-item :label="t('main.index.创建人部门')">-->
                <!--    <a-input v-model:value="props.formState.sysOrgCode_dictText" :placeholder="t('main.index.请输入')" disabled />-->
                <!--  </a-form-item>-->
                <!--</a-col>-->

                <!-- 状态 -->
                <a-col class="gutter-row" :span="8">
                  <a-form-item :label="t('main.index.状态')">
                    <a-input v-model:value="statusText" :placeholder="t('main.index.请输入')" disabled />
                  </a-form-item>
                </a-col>

                <!-- 内控测试程序 -->
                <a-col class="gutter-row" :span="24">
                  <a-form-item :label="t('main.index.内控测试程序')" :validate-status="fieldErrors.internalTestProcedure ? 'error' : ''" required>
                    <a-textarea
                      v-model:value="props.formState.internalTestProcedure"
                      :placeholder="t('main.index.请输入')"
                      :disabled="props.disabled"
                      :maxlength="2000"
                      :rows="4"
                      show-count
                      @blur="validateField('internalTestProcedure')"
                      @input="clearFieldError('internalTestProcedure')"
                    />
                    <div v-if="fieldErrors.internalTestProcedure" class="error-text">{{ fieldErrors.internalTestProcedure }}</div>
                  </a-form-item>
                </a-col>

                <!-- 控制活动 -->
                <a-col class="gutter-row" :span="24">
                  <a-form-item :label="t('main.index.控制活动')" :validate-status="fieldErrors.controlActivities ? 'error' : ''" required>
                    <a-textarea
                      v-model:value="props.formState.controlActivities"
                      :placeholder="t('main.index.请输入')"
                      :disabled="props.disabled"
                      :maxlength="2000"
                      :rows="4"
                      show-count
                      @blur="validateField('controlActivities')"
                      @input="clearFieldError('controlActivities')"
                    />
                    <div v-if="fieldErrors.controlActivities" class="error-text">{{ fieldErrors.controlActivities }}</div>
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

<script lang="ts" name="KCPBaseInfo" setup>
  import CsCard from '@/components/CsCard/index.vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { KcpFormData } from '../type';
  import { computed, ref, watch, reactive } from 'vue';
  import { getTextFromDict, getDictItemsFromCache } from '@/utils/dict';
  import { JSelectDept } from '@/components/Form';
  import dayjs from 'dayjs';
  import SamplingSelect from '@/views/components/sampling/index.vue';

  const { t } = useI18n();
  interface MatrixOption {
    label: string;
    value: string | number;
  }

  const props = defineProps<{
    disabled: boolean;
    itemTitle: string;
    formState: KcpFormData;
    matrixOptions?: MatrixOption[];
  }>();

  const formRef = ref();

  // 字段错误信息
  const fieldErrors = reactive<Record<string, string>>({
    controlPointName: '',
    matrixId: '',
    isKeyControlPoint: '',
    testScenario: '',
    responsibleDepartment: '',
    effectiveDate: '',
    financialSubject: '',
    controlFrequency: '',
    internalTestProcedure: '',
    controlActivities: '',
  });

  const tiShiText = ref(t('main.index.系统自动生成'));

  const samplingSourceOptions = [
    { label: t('main.ct.自动'), value: 1 },
    { label: t('main.ct.手动'), value: 2 },
  ];

  // 下拉选项
  const testScenarioOptions = computed(() => getDictItemsFromCache('kcp_test_scenario'));
  const relatedSystemOptions = computed(() => getDictItemsFromCache('related_sys'));
  const controlFrequencyOptions = computed(() => getDictItemsFromCache('kcp_control_frequency'));
  const controlTypeOptions = computed(() => getDictItemsFromCache('control_type'));
  const matrixSelectOptions = computed<MatrixOption[]>(() => props.matrixOptions ?? []);

  // 状态文本显示
  const statusText = computed({
    get: () => getTextFromDict(String(props.formState.status), 'kcp_status'),
    set: () => {},
  });

  // 生效日期处理（字符串 ↔ dayjs 对象转换）
  const effectiveDateValue = computed({
    get: () => {
      if (!props.formState.effectiveDate) return null;
      // 如果已经是 dayjs 对象，直接返回
      if (dayjs.isDayjs(props.formState.effectiveDate)) {
        return props.formState.effectiveDate;
      }
      // 如果是字符串，转换为 dayjs 对象
      return dayjs(props.formState.effectiveDate);
    },
    set: (val: any) => {
      // 处理不同类型的值
      if (!val) {
        props.formState.effectiveDate = '';
      } else if (typeof val === 'string') {
        // 如果是字符串（来自 value-format），直接存储
        props.formState.effectiveDate = val;
      } else if (dayjs.isDayjs(val)) {
        // 如果是 dayjs 对象，转换为字符串
        props.formState.effectiveDate = val.format('YYYY-MM-DD');
      } else {
        props.formState.effectiveDate = '';
      }
    },
  });

  // 处理生效日期变化
  const handleEffectiveDateChange = () => {
    clearFieldError('effectiveDate');
  };

  // 验证规则配置
  const validationRules = {
    controlPointName: {
      required: true,
      message: t('main.index.控制点名称') + t('sys.form.不能为空'),
      validator: (value: any) => value && typeof value === 'string' && value.trim() !== '',
    },
    matrixId: {
      required: true,
      message: t('main.index.内控矩阵分类') + t('sys.form.不能为空'),
      validator: (value: any) => value !== undefined && value !== null && String(value).trim() !== '',
    },
    isKeyControlPoint: {
      required: true,
      message: t('main.index.是否关键控制点') + t('sys.form.不能为空'),
      validator: (value: any) => value === 1 || value === 2,
    },
    testScenario: {
      required: false,
      message: t('main.index.测试场景') + t('sys.form.不能为空'),
      validator: (value: any) => true,
    },
    responsibleDepartment: {
      required: true,
      message: t('main.index.责任部门') + t('sys.form.不能为空'),
      validator: (value: any) => {
        // 处理数组或字符串类型
        if (Array.isArray(value)) {
          return value.length > 0 && value[0];
        }
        return value && (typeof value === 'string' ? value.trim() !== '' : true);
      },
    },
    effectiveDate: {
      required: true,
      message: t('main.index.生效日期') + t('sys.form.不能为空'),
      validator: (value: any) => !!value,
    },
    // financialSubject: {
    //   required: true,
    //   message: t('main.index.财报科目') + t('sys.form.不能为空'),
    //   validator: (value: any) => {
    //     // 只有当财报科目显示时才需要验证
    //     if (!financialSubjectDisabled.value) {
    //       return true; // 如果字段隐藏，验证通过
    //     }
    //     return value && typeof value === 'string' && value.trim() !== '';
    //   },
    // },
    controlFrequency: {
      required: true,
      message: t('main.index.控制频率') + t('sys.form.不能为空'),
      validator: (value: any) => value && typeof value === 'string' && value.trim() !== '',
    },
    internalTestProcedure: {
      required: true,
      message: t('main.index.内控测试程序') + t('sys.form.不能为空'),
      validator: (value: any) => value && typeof value === 'string' && value.trim() !== '',
    },
    controlActivities: {
      required: true,
      message: t('main.index.控制活动') + t('sys.form.不能为空'),
      validator: (value: any) => value && typeof value === 'string' && value.trim() !== '',
    },
  };

  // 验证单个字段
  const validateField = (field: keyof typeof fieldErrors) => {
    const rule = validationRules[field];
    if (!rule) return true;

    const value = props.formState[field];
    if (rule.required && !rule.validator(value)) {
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
  const validateAllFields = (): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];

    Object.keys(fieldErrors).forEach((field) => {
      const valid = validateField(field as keyof typeof fieldErrors);
      if (!valid) {
        const fieldName = field as keyof typeof fieldErrors;
        const errorMsg = fieldErrors[fieldName];
        if (errorMsg) {
          errors.push(errorMsg);
        }
      }
    });

    return { isValid: errors.length === 0, errors };
  };

  // 处理部门选择
  const handleDeptSelect = (options?: any[] | null) => {
    if (Array.isArray(options) && options.length > 0) {
      const selected = options[0];
      const dept = selected?.data ?? {};
      props.formState.responsibleDepartmentId = String(dept.id ?? dept.departId ?? '');
      props.formState.responsibleDepartment_dictText = dept.departName ?? dept.orgName ?? selected?.label ?? selected?.title ?? '';
    } else {
      props.formState.responsibleDepartmentId = '';
      props.formState.responsibleDepartment = '';
      props.formState.responsibleDepartment_dictText = '';
    }
    clearFieldError('responsibleDepartment');
  };

  // 财报科目显隐控制
  const financialSubjectDisabled = ref(false);

  // 监听"是否影响财报内控"字段变化
  watch(
    () => props.formState.isImpactFinancialReport,
    (newVal) => {
      if (String(newVal) === '1') {
        financialSubjectDisabled.value = true;
      } else {
        financialSubjectDisabled.value = false;
        // 当切换到"否"时，清空财报科目和错误信息
        props.formState.financialSubject = '';
        clearFieldError('financialSubject');
      }
    },
    { immediate: true }
  );

  // 暴露验证方法
  defineExpose({
    validate: async () => {
      const { isValid, errors } = validateAllFields();

      if (!isValid) {
        return Promise.reject(new Error(`${t('main.index.缺少必填项')}: ${errors.join(', ')}`));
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
  :deep(.ant-form-item-has-error .ant-select-selector),
  :deep(.ant-form-item-has-error .ant-picker) {
    border-color: #ff4d4f !important;
  }

  :deep(.ant-form-item-has-error .ant-input:focus),
  :deep(.ant-form-item-has-error .ant-select-selector:focus),
  :deep(.ant-form-item-has-error .ant-picker:focus) {
    border-color: #ff4d4f !important;
    box-shadow: 0 0 0 2px rgba(255, 77, 79, 0.2) !important;
  }
</style>
