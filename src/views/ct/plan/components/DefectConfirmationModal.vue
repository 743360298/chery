<template>
  <a-modal v-model:open="modalVisible" :title="title" :mask-closable="false" @ok="handleOk" @cancel="handleClose" width="1180px">
    <a-spin tip="Loading..." :spinning="loading">
      <a-form
        ref="ruleFormRef"
        :model="formState"
        name="basic"
        layout="vertical"
        autocomplete="off"
        :disabled="disabled"
        style="padding-top: 10px"
        class="defect-confirmation-modal"
      >
        <a-row :gutter="32">
          <CsFormItem
            :span="1"
            :label="t('main.ct.根因分析')"
            v-model="formState.rootCauseAnalysis"
            prop="rootCauseAnalysis"
            required
            form-type="textarea"
          />
          <CsFormItem :span="3" :label="t('main.ct.缺陷编号')" :model-value="formState.coding || t('main.ct.系统自动生成')" disabled-item />
          <CsFormItem :span="3" :label="t('main.ct.缺陷名称')" v-model="formState.name" prop="name" required />
          <CsFormItem
            :span="3"
            :label="t('main.ct.缺陷类型')"
            v-model="formState.flawType"
            code="ct_defect_type"
            form-type="select"
            required
            prop="flawType"
          />
          <CsFormItem
            :span="3"
            :label="t('main.ct.缺陷等级')"
            v-model="formState.flawLevel"
            form-type="select"
            code="defect_level"
            required
            prop="flawLevel"
          />
          <CsFormItem
            :span="3"
            :label="t('main.ct.控制点编码')"
            v-model="formState.kcpInfoId"
            disabled-item
            required
            form-type="select"
            prop="kcpInfoId"
            :options="controlPointOptions"
          />
          <CsFormItem :span="3" :label="t('main.ct.控制点名称')" v-model="formState.controlPointName" disabled-item />
          <CsFormItem :span="3" :label="t('main.ct.内控矩阵分类')" v-model="formState.controlMatrix" disabled-item />
          <CsFormItem
            :span="3"
            :label="t('main.ct.业务领域')"
            v-model="formState.businessDomain"
            disabled-item
            form-type="select"
            code="business_domain"
          />
          <CsFormItem :span="3" :label="t('main.ct.流程名称')" v-model="formState.processName" disabled-item />
          <!--<CsFormItem :span="3" :label="t('main.ct.期望关闭日期')" v-model="formState.expectCloseTime" format="YYYY-MM-DD" value-format="YYYY-MM-DD" required prop="expectCloseTime" form-type="datePicker" :disabled-date="disabledDate" />-->
          <a-col :span="8">
            <a-form-item
              :label="t('main.ct.期望关闭日期')"
              name="expectCloseTime"
              :rules="[{ required: true, message: t('main.index.请选择'), trigger: 'change' }]"
            >
              <a-date-picker
                v-model:value="formState.expectCloseTime"
                value-format="YYYY-MM-DD"
                format="YYYY-MM-DD"
                style="width: 100%"
                :disabled-date="disabledDate"
              />
            </a-form-item>
          </a-col>
          <CsFormItem :span="3" :label="t('main.ct.币种')" v-model="formState.currency" form-type="select" code="currency" prop="currency" />
          <CsFormItem
            :span="3"
            v-if="formState.currency"
            :label="t('main.ct.风险涉及金额万元')"
            v-model="formState.flawMoneyInvolved"
            :rules="priceRules"
            required
            prop="flawMoneyInvolved"
          />
          <CsFormItem :span="3" :label="t('main.ct.是否影响财报内控')" v-model="formState.affectFinancialReport" form-type="radio" />
          <CsFormItem
            :span="3"
            v-if="formState.affectFinancialReport == '1'"
            :label="t('main.ct.财报科目')"
            v-model="formState.financialSubject"
            prop="financialSubject"
          />
          <CsFormItem :span="1" :label="t('main.ct.缺陷描述')" v-model="formState.flawDescribe" form-type="textarea" required prop="flawDescribe" />
        </a-row>
      </a-form>
    </a-spin>
  </a-modal>
</template>

<script lang="ts" setup>
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import { ref, computed, provide, reactive, watch, nextTick } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { RtMasterFromOtherAddParams } from '@/views/ct/plan/type.d';
  import { Form } from 'ant-design-vue';
  import dayjs, { Dayjs } from 'dayjs';
  import { checkNumberFixed6 } from '@/utils/form-validate';
  import { kcpRelate } from '@/views/ct/plan/api';
  import { cloneDeep } from 'lodash-es';
  import { useUserStoreWithOut } from '@/store/modules/user';

  provide(
    'disabled',
    computed(() => props.disabled)
  );
  const { t } = useI18n();

  interface Props {
    disabled?: boolean;
    kcpInfoItem?: object;
    modelValue: boolean;
    detail?: object;
    title: string;
    controlPointOptions?: ControlPointOption[];
  }
  const props = withDefaults(defineProps<Props>(), {
    disabled: false,
    modelValue: false,
    title: '',
    controlPointOptions: () => [],
  });

  type ControlPointOption = {
    text: string;
    label: string;
    value: string;
    options?: Array<{ label: string; value: any }>;
  } & Record<string, any>;

  const loading = ref(false);
  const formSchema = ref({});
  const ruleFormRef = ref<typeof Form>();
  const userStore = useUserStoreWithOut();

  const formState = reactive(new RtMasterFromOtherAddParams());

  provide('ruleFormRef', ruleFormRef);

  const emit = defineEmits(['update:modelValue', 'confirm']);

  const modalVisible = computed({
    get: () => props.modelValue,
    set: async (value) => {
      emit('update:modelValue', value);
    },
  });

  const disabledDate = (current: Dayjs) => {
    // if (props.detail.ctMaster.planStartTime) {
    //   // 将计划开始时间加一天后再进行比较
    //   const startTimePlusOneDay = dayjs(props.detail.ctMaster.planStartTime).add(1, 'day').valueOf();
    //   return current && current < startTimePlusOneDay;
    // }
    const today = dayjs().startOf('day');
    return current && current < today;
  };

  const priceRules = computed(() => [
    {
      validator: checkNumberFixed6,
      message: t('sys.validator.请输入正确金额，最多保留六位小数'),
      trigger: 'blur',
    },
  ]);

  watch(
    () => props.modelValue,
    async () => {
      const kcpInfoItem = props.kcpInfoItem;
      await nextTick();
      await getKcpInfo(kcpInfoItem?.ctKcpInfoId);
    },
    { immediate: true, deep: true }
  );

  const getKcpInfo = async (kcpId) => {
    if (!kcpId) return;
    const res = await kcpRelate({ id: kcpId });
    formState.kcpInfoId = res.kcpInfoId;
    formState.controlPointName = res.controlPointName;
    formState.businessDomain = res.businessDomain;
    formState.processName = res.processName;
    formState.processMatrixId = res.controlMatrixId;
    formState.controlMatrix = res.controlMatrix;
    (formState.sourceId = props.detail.id),
      (formState.flawSource = '2'),
      (formState.unitCode = props.detail.ctTestPersonnelResult.unitCode),
      (formState.testPerson = userStore.getUserInfo.username);
    formState.createBy = props.modelValue.ctMaster.createBy;
  };

  // 表单提交事件
  const handleOk = async () => {
    const valid = await validateForm();
    if (!valid) return;
    emit('confirm', cloneDeep(formState));
    await handleClose();
  };

  const handleClose = async () => {
    await ruleFormRef.value?.resetFields();
    modalVisible.value = false;
  };

  const validateForm = async () => {
    try {
      await ruleFormRef.value?.validate();
      return true;
    } catch (error) {
      return false;
    }
  };

  const clearValidate = async (key) => {
    await nextTick();
    ruleFormRef.value?.clearValidate([key]);
  };
</script>

<style lang="less">
  .defect-confirmation-modal {
    padding: 20px;
  }
</style>
