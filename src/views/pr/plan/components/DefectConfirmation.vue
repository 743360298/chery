<template>
  <cs-card :title="t('main.ct.缺陷确认')">
    <a-form ref="formRef" :model="modelValue" name="defectForm" layout="vertical" :disabled="disabled">
      <a-row :gutter="32" style="margin-top: 16px">
        <a-col :span="24">
          <a-form-item name="defectList" class="mb0">
            <template #label> <span v-if="!disabled" style="color: #f56c6c; margin-right: 5px">*</span>{{ t('main.ct.是否有缺陷') }} </template>
            <a-radio-group v-model:value="hasDefect" name="radioGroup" @change="changeHasDefect(hasDefect)">
              <a-radio value="1">{{ t('main.ct.是') }}</a-radio>
              <a-radio value="0">{{ t('main.ct.否') }}</a-radio>
            </a-radio-group>
          </a-form-item>
          <a-form-item
            v-if="!disabled && hasDefect === '1'"
            name="defectList"
            :rules="[{ required: true, message: t('main.ct.请添加缺陷'), trigger: 'change' }]"
            class="form-item-h0"
          />
        </a-col>
      </a-row>
      <a-row :gutter="32" style="margin-bottom: 16px" v-if="!disabled && hasDefect === '1'">
        <a-col :span="12" :offset="6">
          <a-button type="dashed" style="width: 100%" @click="add"> <PlusOutlined />{{ t('main.ct.添加缺陷') }} </a-button>
        </a-col>
      </a-row>

      <template v-if="hasDefect === '1'">
        <template v-for="(item, index) in modelValue?.defectList || []" :key="index">
          <cs-card :title="`${t('main.ct.缺陷')}${(modelValue?.defectList || []).length - index}`" show-extra>
            <template #extra>
              <a-button v-if="!disabled" size="small" type="primary" danger @click.stop="del(item, index)">{{ t('sys.btn.删除') }}</a-button>
            </template>

            <a-row :gutter="32" style="margin-top: 16px">
              <CsFormItem
                :span="1"
                :label="t('main.ct.根因分析')"
                :prop="['defectList', index, 'rootCauseAnalysis']"
                :model-value="String(item.rootCauseAnalysis || '')"
                @update:modelValue="(val) => handleTextChange(index, 'rootCauseAnalysis', String(val || ''))"
                form-type="textarea"
                :rows="3"
                :maxlength="2000"
                :required="!disabled"
                :disabled-item="disabled"
                :rules="rootCauseAnalysisRules"
              />
              <CsFormItem :span="3" :label="t('main.ct.缺陷编号')" :model-value="item.coding || t('main.ct.系统自动生成')" disabled-item />
              <CsFormItem
                :span="3"
                :label="t('main.ct.缺陷名称')"
                :prop="['defectList', index, 'name']"
                :model-value="String(item.name || '')"
                @update:modelValue="(val) => handleTextChange(index, 'name', String(val || ''))"
                :required="!disabled"
                :disabled-item="disabled"
                :maxlength="255"
                :rules="nameRules"
              />
              <CsFormItem
                :span="3"
                :label="t('main.ct.缺陷类型')"
                :prop="['defectList', index, 'flawType']"
                :model-value="String(item.flawType || '')"
                @update:modelValue="(val) => handleSelectChange(index, 'flawType', String(val || ''))"
                form-type="select"
                :options="flawTypeOptions"
                is-option
                :required="!disabled"
                :disabled-item="disabled"
                :rules="flawTypeRules"
              />
              <CsFormItem
                :span="3"
                :label="t('main.ct.缺陷等级')"
                :prop="['defectList', index, 'flawLevel']"
                :model-value="String(item.flawLevel || '')"
                @update:modelValue="(val) => handleSelectChange(index, 'flawLevel', String(val || ''))"
                form-type="select"
                :options="flawLevelOptions"
                is-option
                :required="!disabled"
                :disabled-item="disabled"
                :rules="flawLevelRules"
              />
              <CsFormItem
                :span="3"
                :label="t('main.ct.控制点编码')"
                :prop="['defectList', index, 'kcpInfoId']"
                :model-value="item.kcpInfoId ? String(item.kcpInfoId) : undefined"
                @update:modelValue="(val) => handleKcpInfoChange(val, index)"
                form-type="select"
                :options="controlPointOptions"
                is-option
                :required="!disabled"
                :disabled-item="disabled"
                :rules="kcpInfoIdRules"
              />
              <CsFormItem :span="3" :label="t('main.ct.控制点名称')" :model-value="item.controlPointName" disabled-item readonly />
              <CsFormItem :span="3" :label="t('main.ct.内控矩阵分类')" :model-value="item.controlMatrix" disabled-item readonly />
              <CsFormItem
                :span="3"
                :label="t('main.ct.业务领域')"
                :model-value="item.businessDomain"
                disabled-item
                readonly
                form-type="select"
                code="business_domain"
              />
              <CsFormItem :span="3" :label="t('main.ct.流程名称')" :model-value="item.processName" disabled-item readonly />
              <CsFormItem
                :span="3"
                :label="t('main.ct.期望关闭日期')"
                :prop="['defectList', index, 'expectCloseTime']"
                :model-value="item.expectCloseTime ? String(item.expectCloseTime) : undefined"
                @update:modelValue="(val) => handleExpectCloseTimeChange(index, val)"
                form-type="datePicker"
                value-format="YYYY-MM-DD"
                format="YYYY-MM-DD"
                :required="!disabled"
                :disabled-item="disabled"
                :rules="expectCloseTimeRules"
                :current-time="true"
              />
              <CsFormItem
                :span="3"
                :label="t('main.ct.币种')"
                :prop="['defectList', index, 'currency']"
                :model-value="item.currency"
                @update:modelValue="(val) => handleCurrencyChange(val, index)"
                form-type="select"
                :options="currencyOptions"
                is-option
                :disabled-item="disabled"
              />
              <CsFormItem
                v-if="item.currency"
                :span="3"
                :label="t('main.ct.风险涉及金额万元')"
                :prop="['defectList', index, 'flawMoneyInvolved']"
                :model-value="String(item.flawMoneyInvolved || '')"
                @update:modelValue="(val) => handleFlawMoneyInvolvedChange(index, String(val || ''))"
                :required="!disabled && !!item.currency"
                :disabled-item="disabled"
                :rules="getFlawMoneyInvolvedRules(item)"
              />
              <CsFormItem
                :span="3"
                :label="t('main.ct.是否影响财报内控')"
                :prop="['defectList', index, 'affectFinancialReport']"
                :model-value="getAffectFinancialReportValue(item)"
                @update:modelValue="(val) => setAffectFinancialReportValue(item, val ? String(val) : '')"
                form-type="radio"
                :options="affectFinancialReportOptions"
                is-option
                :required="!disabled"
                :disabled-item="disabled"
                :rules="affectFinancialReportRules"
              />
              <CsFormItem
                v-if="item.affectFinancialReport == '1'"
                :span="3"
                :label="t('main.ct.财报科目')"
                :prop="['defectList', index, 'financialSubject']"
                :model-value="String(item.financialSubject || '')"
                @update:modelValue="(val) => handleTextChange(index, 'financialSubject', String(val || ''))"
                :disabled-item="disabled"
                :maxlength="255"
              />
              <CsFormItem
                :span="1"
                :label="t('main.ct.缺陷描述')"
                :prop="['defectList', index, 'flawDescribe']"
                :model-value="String(item.flawDescribe || '')"
                @update:modelValue="(val) => handleTextChange(index, 'flawDescribe', String(val || ''))"
                form-type="textarea"
                :rows="3"
                :maxlength="2000"
                :required="!disabled"
                :disabled-item="disabled"
                :rules="flawDescribeRules"
              />
            </a-row>
          </cs-card>
        </template>
      </template>
    </a-form>
  </cs-card>
</template>

<script lang="ts" setup>
  /*eslint-disable max-lines*/
  import { computed, provide, ref, watch, inject, nextTick } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { getDictItemsFromCache } from '@/utils/dict';
  // @ts-ignore
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import { useRoute } from 'vue-router';
  import { useUserStoreWithOut } from '@/store/modules/user';
  // @ts-ignore
  import CsCard from '@/components/CsCard/index.vue';
  import { Form } from 'ant-design-vue';
  import { PlusOutlined } from '@ant-design/icons-vue';
  import type { FormInstance } from 'ant-design-vue';
  import { getKcpList, getKcpDetail } from '@/views/basic/kcp/api';
  import { checkNumberFixed6 } from '@/utils/form-validate';
  //import dayjs from 'dayjs';
  import { useMessage } from '@/hooks/web/useMessage';
  import microConfirm from '@/utils/microConfirm';
  import type { Rule } from 'ant-design-vue/es/form';

  const { createConfirm } = useMessage();

  interface DefectItem {
    id?: string | number;
    coding?: string;
    name?: string;
    flawType?: string;
    flawLevel?: string;
    expectCloseTime?: string;
    controlMatrixId?: string | number;
    processMatrixId?: string | number;
    kcpInfoId?: string | number;
    processName?: string;
    controlMatrix?: string;
    businessDomain?: string;
    controlPointName?: string;
    controlPointCode?: string;
    affectFinancialReport?: string | number;
    flawDescribe?: string;
    currency?: string;
    flawMoneyInvolved?: string;
    rootCauseAnalysis?: string;
    sourceId?: string | number;
    flawSource?: string | number;
    unitCode?: string;
    testPerson?: string;
    createBy?: string;
    financialSubject?: string;
  }

  interface FormModelValue {
    defectList?: DefectItem[];
    planStartTime?: string;
    processId?: string | number;
    processName?: string;
    unitId?: string;
    createBy?: string;
    isDefect?: string;
  }

  interface Props {
    modelValue?: FormModelValue;
    disabled?: boolean;
    controlPoint?: any[];
  }
  const props = defineProps<Props>();

  const modelValue = computed(() => props.modelValue || ({} as FormModelValue));

  const route = useRoute();
  const parentFormRef = inject<typeof Form | null>('ruleFormRef', null);
  const { t } = useI18n();
  const id = route.params.id as string;
  const formRef = ref<FormInstance>();
  provide('ruleFormRef', formRef || parentFormRef);

  const userStore = useUserStoreWithOut();

  // 优先使用 isDefect 字段，如果没有则根据 defectList 长度判断
  // 后端返回：0 无缺陷，1 有缺陷
  const getInitialHasDefect = () => {
    if (modelValue.value.isDefect !== undefined && modelValue.value.isDefect !== null && modelValue.value.isDefect !== '') {
      // 后端返回的是 0 或 1，直接转换为字符串
      return String(modelValue.value.isDefect);
    }
    // 如果没有 isDefect 字段，根据 defectList 长度判断
    return modelValue.value.defectList && modelValue.value.defectList.length > 0 ? '1' : '0';
  };
  const hasDefect = ref(getInitialHasDefect());

  // 控制点下拉数据（基于选中的流程获取）
  const controlPointList = ref<any[]>([]);
  const controlPointOptions = computed(() =>
    controlPointList.value.map((item) => ({
      text: item.controlPointCode || item.controlPointName || item.name || '',
      label: item.controlPointCode || item.controlPointName || item.name || '',
      value: item.id || '',
    }))
  );

  const flawLevelOptions = computed(() => {
    const items = getDictItemsFromCache('defect_level') || [];
    return items.map((item: any) => ({
      text: item.text || item.label || item.itemText || '',
      label: item.text || item.label || item.itemText || '',
      value: item.value || item.itemValue || '',
    }));
  });

  const flawTypeOptions = computed(() => {
    const items = getDictItemsFromCache('ct_defect_type') || [];
    return items.map((item: any) => ({
      text: item.text || item.label || item.itemText || '',
      label: item.text || item.label || item.itemText || '',
      value: item.value || item.itemValue || '',
    }));
  });

  const currencyOptions = computed(() => {
    const items = getDictItemsFromCache('currency') || [];
    return items.map((item: any) => ({
      text: item.text || item.label || item.itemText || '',
      label: item.text || item.label || item.itemText || '',
      value: item.value || item.itemValue || '',
    }));
  });

  // 查看详情 禁用表单
  const isDetail = computed(() => {
    return route.params.type === 'detail';
  });
  provide(
    'disabled',
    computed(() => props.disabled || isDetail.value)
  );

  const emit = defineEmits(['update:modelValue', 'clearValidate']);

  // 监听 isDefect 字段变化（后端返回：0 无缺陷，1 有缺陷）
  watch(
    () => modelValue.value.isDefect,
    (newVal) => {
      if (newVal !== undefined && newVal !== null && newVal !== '') {
        // 后端返回的是 0 或 1，直接转换为字符串
        hasDefect.value = String(newVal);
      }
    },
    { immediate: true }
  );

  // 处理 kcpInfoId 回显的辅助函数
  const handleKcpInfoIdEcho = async () => {
    if (!modelValue.value.defectList || !Array.isArray(modelValue.value.defectList)) return;

    await nextTick();
    modelValue.value.defectList.forEach((item, index) => {
      if (
        item &&
        item.kcpInfoId &&
        (!item.controlPointName || !item.controlPointCode || !item.controlMatrix || !item.businessDomain || !item.processName)
      ) {
        getKcpInfo(item.kcpInfoId, index);
      }
    });
  };

  // 监听 defectList 变化，自动同步 hasDefect 状态
  watch(
    () => modelValue.value.defectList,
    (newVal) => {
      // defectList 有数据则强制视为"有缺陷"，为空则视为"无缺陷"
      // 注意：只有在 isDefect 字段不存在时才自动同步，避免覆盖后端返回的值
      if (modelValue.value.isDefect === undefined || modelValue.value.isDefect === null || modelValue.value.isDefect === '') {
        if (newVal && newVal.length > 0) {
          hasDefect.value = '1';
        } else {
          hasDefect.value = '0';
        }
      }

      // 回显：如果控制点列表已加载，处理已有的 kcpInfoId 回显
      // 否则等待流程名称变化触发控制点列表加载后再处理（在 processName watch 中处理）
      if (newVal && Array.isArray(newVal) && controlPointList.value.length > 0) {
        handleKcpInfoIdEcho();
      }
    },
    { immediate: true, deep: true }
  );

  // 监听 hasDefect 变化，同步更新到 formState.isDefect
  watch(
    () => hasDefect.value,
    (newVal) => {
      if (modelValue.value && newVal) {
        modelValue.value.isDefect = String(newVal);
        emit('update:modelValue', modelValue.value);
      }
    }
  );

  const getAffectFinancialReportValue = (item: DefectItem) => {
    return String(item.affectFinancialReport || '');
  };

  const setAffectFinancialReportValue = (item: DefectItem, value: string | number) => {
    item.affectFinancialReport = value;
    const idx = modelValue.value.defectList?.indexOf(item) ?? -1;
    if (idx >= 0) clearFieldValidate(idx, 'affectFinancialReport');
  };

  // 校验规则
  const rootCauseAnalysisRules = computed<Rule[]>(() => [{ required: !props.disabled, message: t('main.index.请输入'), trigger: 'blur' }]);

  const nameRules = computed<Rule[]>(() => [{ required: !props.disabled, message: t('main.index.请输入'), trigger: 'blur' }]);

  const flawTypeRules = computed<Rule[]>(() => [{ required: !props.disabled, message: t('main.index.请选择'), trigger: 'change' }]);

  const flawLevelRules = computed<Rule[]>(() => [{ required: !props.disabled, message: t('main.index.请选择'), trigger: 'change' }]);

  const kcpInfoIdRules = computed<Rule[]>(() => [{ required: !props.disabled, message: t('main.index.请选择'), trigger: 'change' }]);

  const expectCloseTimeRules = computed<Rule[]>(() => [{ required: !props.disabled, message: t('main.index.请选择'), trigger: 'change' }]);

  const flawDescribeRules = computed<Rule[]>(() => [{ required: !props.disabled, message: t('main.index.请输入'), trigger: 'blur' }]);

  const affectFinancialReportRules = computed<Rule[]>(() => [{ required: !props.disabled, message: t('main.index.请选择'), trigger: 'change' }]);

  const financialSubjectRules = computed<Rule[]>(() => [{ required: !props.disabled, message: t('main.index.请输入'), trigger: 'blur' }]);

  // 风险涉及金额校验规则（根据是否选择币种动态调整）
  const getFlawMoneyInvolvedRules = (item: DefectItem): Rule[] => {
    const rules: Rule[] = [];
    if (!props.disabled && item.currency) {
      rules.push({ required: true, message: t('main.index.请输入'), trigger: 'blur' });
      rules.push({
        validator: checkNumberFixed6,
        message: t('sys.validator.请输入正确金额，最多保留六位小数'),
        trigger: 'blur',
      } as Rule);
    }
    return rules;
  };

  // 是否影响财报内控选项
  const affectFinancialReportOptions = computed(() => [
    { label: t('main.ct.是'), text: t('main.ct.是'), value: '1' },
    { label: t('main.ct.否'), text: t('main.ct.否'), value: '2' },
  ]);

  // 处理控制点编码变化
  const handleKcpInfoChange = (value: any, index: number) => {
    const item = modelValue.value.defectList?.[index];
    if (item && value !== undefined && value !== null) {
      const val = Array.isArray(value) ? value[0] : value;
      item.kcpInfoId = typeof val === 'string' || typeof val === 'number' ? val : String(val);
      getKcpInfo(item.kcpInfoId, index);
      clearFieldValidate(index, 'kcpInfoId');
    }
  };

  // 处理币种变化
  const handleCurrencyChange = (value: any, index: number) => {
    const item = modelValue.value.defectList?.[index];
    if (item) {
      const val = Array.isArray(value) ? value[0] : value;
      item.currency = val ? String(val) : undefined;
      // 清空风险涉及金额
      item.flawMoneyInvolved = '';
      clearFieldValidate(index, 'currency');
      clearFieldValidate(index, 'flawMoneyInvolved');
    }
  };

  const clearFieldValidate = async (index: number, field: string) => {
    await nextTick();
    if (formRef.value) {
      formRef.value.clearValidate([['defectList', index, field]] as any);
    }
    emit('clearValidate', [['defectList', index, field]] as any);
  };

  const handleTextChange = async (index: number, field: string, val: string) => {
    const item = modelValue.value.defectList?.[index];
    if (!item) return;
    (item as any)[field] = val;
    await clearFieldValidate(index, field);
  };

  const handleSelectChange = async (index: number, field: string, val: string) => {
    const item = modelValue.value.defectList?.[index];
    if (!item) return;
    (item as any)[field] = val;
    await clearFieldValidate(index, field);
  };

  const handleExpectCloseTimeChange = async (index: number, val: any) => {
    const item = modelValue.value.defectList?.[index];
    if (!item) return;
    item.expectCloseTime = val ? String(val) : undefined;
    await clearFieldValidate(index, 'expectCloseTime');
  };

  const handleFlawMoneyInvolvedChange = async (index: number, val: string) => {
    const item = modelValue.value.defectList?.[index];
    if (!item) return;
    item.flawMoneyInvolved = val;
    await clearFieldValidate(index, 'flawMoneyInvolved');
  };

  // 根据流程获取控制点列表（使用 KCP 列表接口，按流程名称查询）
  const fetchControlPoints = async () => {
    const categoryName = modelValue.value.processName;
    if (!categoryName) {
      controlPointList.value = [];
      return;
    }
    try {
      const res = await getKcpList({
        pageNo: 1,
        pageSize: 200,
        name: categoryName,
      });
      const records = Array.isArray(res) ? res : res?.records || [];
      controlPointList.value = records || [];
    } catch (error) {
      controlPointList.value = [];
    }
  };

  // 关联
  const add = async () => {
    if (!modelValue.value.defectList) {
      modelValue.value.defectList = [];
    }
    const newItem: DefectItem = {
      coding: '',
      name: '',
      flawType: '',
      flawLevel: '',
      expectCloseTime: '',
      controlMatrixId: '',
      kcpInfoId: '',
      processName: '',
      controlMatrix: '',
      businessDomain: '',
      controlPointName: '',
      controlPointCode: '',
      affectFinancialReport: '',
      flawDescribe: '',
      currency: '',
      flawMoneyInvolved: '',
      rootCauseAnalysis: '',
      sourceId: id,
      flawSource: '3', // PR来源
      unitCode: modelValue.value.unitId || '',
      testPerson: userStore.getUserInfo.username,
      createBy: modelValue.value.createBy || userStore.getUserInfo.username,
    };
    modelValue.value.defectList.unshift(newItem);
    await clearValidate();
  };

  // 删除
  const del = async (_record: any, index: number) => {
    const isDel = await microConfirm.confirmDelete();
    if (!isDel) return;
    if (modelValue.value.defectList) {
      modelValue.value.defectList.splice(index, 1);
      hasDefect.value = modelValue.value.defectList && modelValue.value.defectList.length > 0 ? '1' : '0';
    }
    await clearValidate();
  };

  //
  const getKcpInfo = async (val: string | number | undefined, index: number) => {
    if (!val || !modelValue.value.defectList || !modelValue.value.defectList[index]) return;

    const item = modelValue.value.defectList[index];

    // 先尝试本地下拉数据带出
    const local = controlPointList.value.find((cp) => String(cp.id) === String(val));
    if (local) {
      item.kcpInfoId = local.id || val;
      item.controlPointCode = local.controlPointCode || local.controlPointName || local.name || '';
      item.controlPointName = local.controlPointName || local.controlPointCode || local.name || '';
      item.businessDomain = local.businessDomain || item.businessDomain;
      item.processName = local.processName || item.processName;
      item.controlMatrixId = local.controlMatrixId || local.matrixId || item.controlMatrixId;
      item.controlMatrix = local.controlMatrix || local.categoryName || item.controlMatrix;
      // 将 matrixId 赋值给 processMatrixId，用于保存时传递给 addRtFromOther
      item.processMatrixId = local.controlMatrixId || local.matrixId || item.processMatrixId;
    }

    // 调用详情接口补全信息
    try {
      const res = await getKcpDetail({ id: val });
      const detail = res?.data || res?.result || res || {};
      item.kcpInfoId = detail.id || item.kcpInfoId || val;
      item.controlPointCode = detail.controlPointCode || item.controlPointCode;
      item.controlPointName = detail.controlPointName || item.controlPointName;
      item.businessDomain = detail.businessDomain || item.businessDomain;
      item.processName = detail.processName || item.processName;
      item.controlMatrixId = detail.controlMatrixId || detail.matrixId || item.controlMatrixId;
      item.controlMatrix = detail.controlMatrix || detail.categoryName || item.controlMatrix;
      // 将 matrixId 赋值给 processMatrixId，用于保存时传递给 addRtFromOther
      item.processMatrixId = detail.matrixId || detail.controlMatrixId || item.processMatrixId;
    } catch (error) {
      // 保留本地回显
    }
  };

  const clearValidate = async () => {
    try {
      await nextTick();

      // 边界检查
      if (!modelValue.value?.defectList?.length) {
        return;
      }

      modelValue.value.defectList.forEach((_item, index) => {
        // 定义需要清除验证的字段列表
        const fields = [
          'rootCauseAnalysis',
          'name',
          'flawType',
          'flawLevel',
          'kcpInfoId',
          'expectCloseTime',
          'currency',
          'flawMoneyInvolved',
          'affectFinancialReport',
          'financialSubject',
          'flawDescribe',
        ];

        // 遍历字段并清除验证状态
        fields.forEach((field) => {
          if (formRef.value) {
            formRef.value.clearValidate([['defectList', index, field]] as any);
          }
          emit('clearValidate', [['defectList', index, field]] as any);
        });
      });
    } catch (error) {
      // console.warn('Failed to clear validation:', error);
    }
  };

  const changeHasDefect = (val: string) => {
    // 如果从"有缺陷"切换到"无缺陷"，且已有缺陷数据，需要确认
    if (val === '0' && modelValue.value.defectList && modelValue.value.defectList.length > 0) {
      hasDefect.value = '1';
      createConfirm({
        iconType: 'warning',
        content: t('main.ct.将清空所有已添加的缺陷但同时保留缺陷信息'),
        onOk: () => {
          hasDefect.value = '0';
        },
        onCancel: () => {
          hasDefect.value = '1';
        },
      });
    }
  };

  const validateForm = async () => {
    if (props.disabled) return true;
    if (hasDefect.value !== '1') return true;
    try {
      await (formRef.value?.validate?.() ?? Promise.resolve());
      return true;
    } catch {
      return false;
    }
  };

  defineExpose({
    hasDefect,
    validateForm,
  });

  // 监听流程名称变化，刷新控制点下拉
  watch(
    () => modelValue.value.processName,
    async () => {
      await fetchControlPoints();
      // 控制点列表加载完成后，处理已有的 kcpInfoId 回显
      await handleKcpInfoIdEcho();
    },
    { immediate: true }
  );
</script>

<style lang="less">
  .mb0 {
    .ant-form-item {
      margin-bottom: 0 !important;
    }
  }

  .form-item-h0 {
    margin-bottom: 0;

    .ant-form-item-control-input {
      min-height: 0 !important;
    }
  }
</style>
