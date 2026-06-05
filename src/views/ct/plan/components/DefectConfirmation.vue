<template>
  <cs-card :title="t('main.ct.缺陷确认')">
    <a-row :gutter="32" style="margin-top: 16px">
      <!--<CsFormItem :span="1" :label="t('main.ct.是否有缺陷')" v-model="hasDefect" form-type="radio" />-->
      <a-col :span="24">
        <a-form-item name="rtMasterFromOtherAddParams" class="mb0">
          <template #label> <span v-if="!disabled" style="color: #f56c6c; margin-right: 5px">*</span>{{ t('main.ct.是否有缺陷') }} </template>
          <a-radio-group v-model:value="hasDefect" name="radioGroup" @change="changeHasDefect(hasDefect)">
            <a-radio value="1">{{ t('main.ct.是') }}</a-radio>
            <a-radio value="2">{{ t('main.ct.否') }}</a-radio>
          </a-radio-group>
        </a-form-item>
        <a-form-item
          v-if="!disabled && hasDefect !== '2'"
          name="rtMasterFromOtherAddParams"
          :rules="[{ required: true, message: hasDefect === '1' ? t('main.ct.请添加缺陷') : t('main.index.请选择'), trigger: 'change' }]"
          class="form-item-h0"
        />
      </a-col>
    </a-row>
    <a-row :gutter="32" style="margin-bottom: 16px" v-if="!disabled && hasDefect === '1'">
      <a-col :span="12" :offset="6">
        <a-button type="dashed" style="width: 100%" @click="add"><PlusOutlined />{{ t('main.ct.添加缺陷') }}</a-button>
      </a-col>
    </a-row>

    <template v-if="hasDefect === '1'">
      <template v-for="(item, index) in modelValue.rtMasterFromOtherAddParams">
        <cs-card :title="`${t('main.ct.缺陷')}${modelValue.rtMasterFromOtherAddParams.length - index}`" show-extra>
          <template #extra>
            <a-button v-if="!disabled" size="small" type="primary" danger @click.stop="del(item, index)">{{ t('sys.btn.删除') }}</a-button>
          </template>

          <a-row :gutter="32" style="margin-top: 16px">
            <!--<CsFormItem :span="1" :label="t('main.ct.根本分析')" v-model="item.rootCauseAnalysis" form-type="textarea" />-->
            <!--<CsFormItem :span="3" :label="t('main.ct.缺陷编号')" v-model="item.coding" disabled-item />-->
            <!--<CsFormItem :span="3" :label="t('main.ct.缺陷名称')" v-model="item.name" required :prop="['rtMasterFromOtherAddParams', index, 'name']" @update:modelValue="clearValidate(`rtMasterFromOtherAddParams[${index}].name`)" />-->
            <!--<CsFormItem :span="3" :label="t('main.ct.缺陷类型')" v-model="item.flawType" code="ct_defect_type" form-type="select" required :prop="`rtMasterFromOtherAddParams[${index}].flawType`" @update:modelValue="clearValidate(`rtMasterFromOtherAddParams[${index}].flawType`)" />-->
            <!--<CsFormItem :span="3" :label="t('main.ct.缺陷等级')" v-model="item.flawLevel" form-type="select" code="defect_level" required prop="flawLevel" />-->
            <!--<CsFormItem :span="3" :label="t('main.ct.控制点编码')" v-model="item.kcpInfoId" :options="controlPointOptions" form-type="select" required @change="getKcpInfo(item.kcpInfoId, index)" />-->
            <!--<CsFormItem :span="3" :label="t('main.ct.控制点名称')" v-model="item.controlPointName" disabled-item readonly />-->
            <!--<CsFormItem :span="3" :label="t('main.ct.内控矩阵分类')" v-model="item.name" disabled-item readonly />-->
            <!--<CsFormItem :span="3" :label="t('main.ct.业务领域')" v-model="item.businessDomain" disabled-item readonly />-->
            <!--<CsFormItem :span="3" :label="t('main.ct.流程名称')" v-model="item.processName" disabled-item readonly />-->
            <!--<CsFormItem :span="3" :label="t('main.ct.期望关闭日期')" v-model="item.expectCloseTime" required prop="expectCloseTime" form-type="datePicker" />-->
            <!--<CsFormItem :span="3" :label="t('main.ct.币种')" v-model="item.currency" form-type="select" code="currency" prop="currency" />-->
            <!--<CsFormItem :span="3" :label="t('main.ct.风险涉及金额（万元）')" v-model="item.flawMoneyInvolved" :rules="priceRules" :prop="['rtMasterFromOtherAddParams', index, 'flawMoneyInvolved']" />-->
            <!--<CsFormItem :span="3" :label="t('main.ct.是否影响财报内控')" v-model="item.affectFinancialReport" form-type="radio" required />-->
            <!--<CsFormItem :span="1" :label="t('main.ct.缺陷描述')" v-model="item.flawDescribe" form-type="textarea" required prop="flawDescribe" />-->
            <a-col :span="24">
              <a-form-item
                :label="t('main.ct.根因分析')"
                :name="['rtMasterFromOtherAddParams', index, 'rootCauseAnalysis']"
                :rules="[{ required: true, message: t('main.index.请输入'), trigger: 'change' }]"
              >
                <a-textarea :rows="3" v-model:value="item.rootCauseAnalysis" maxlength="2000" show-count />
              </a-form-item>
            </a-col>
            <CsFormItem :span="3" :label="t('main.ct.缺陷编号')" :model-value="item.coding || t('main.ct.系统自动生成')" disabled-item />
            <a-col :span="8">
              <a-form-item
                :label="t('main.ct.缺陷名称')"
                :name="['rtMasterFromOtherAddParams', index, 'name']"
                :rules="[{ required: true, message: t('main.index.请输入'), trigger: 'change' }]"
              >
                <a-input :rows="3" v-model:value="item.name" maxlength="255" />
              </a-form-item>
            </a-col>
            <a-col :span="8">
              <a-form-item
                :label="t('main.ct.缺陷类型')"
                :name="['rtMasterFromOtherAddParams', index, 'flawType']"
                :rules="[{ required: true, message: t('main.index.请输入'), trigger: 'change' }]"
              >
                <a-select v-model:value="item.flawType" :options="flawTypeOptions" />
              </a-form-item>
            </a-col>
            <a-col :span="8">
              <a-form-item
                :label="t('main.ct.缺陷等级')"
                :name="['rtMasterFromOtherAddParams', index, 'flawLevel']"
                :rules="[{ required: true, message: t('main.index.请选择'), trigger: 'change' }]"
              >
                <a-select v-model:value="item.flawLevel" :options="flawLevelOptions" />
              </a-form-item>
            </a-col>
            <!--<a-col :span="8">-->
            <!--  <a-form-item-->
            <!--    :label="t('main.ct.控制点编码')"-->
            <!--    :name="['rtMasterFromOtherAddParams', index, 'kcpInfoId']"-->
            <!--    :rules="[{ required: true, message: t('main.index.请选择'), trigger: 'change' }]"-->
            <!--  >-->
            <!--    <a-select v-model:value="item.kcpInfoId" :options="controlPointOptions" @change="getKcpInfo(item.kcpInfoId, index)" />-->
            <!--  </a-form-item>-->
            <!--</a-col>-->
            <CsFormItem
              :span="3"
              :label="t('main.ct.控制点编码')"
              :model-value="item.controlPointCode || modelValue.ctKcpInfo.controlPointCode"
              disabled-item
              readonly
            />
            <CsFormItem
              :span="3"
              :label="t('main.ct.控制点名称')"
              :model-value="item.controlPointName || modelValue.ctKcpInfo.controlPointName"
              disabled-item
              readonly
            />
            <CsFormItem
              :span="3"
              :label="t('main.ct.内控矩阵分类')"
              :model-value="item.controlMatrix || modelValue.ctKcpInfo.controlMatrix"
              disabled-item
              readonly
            />
            <CsFormItem
              :span="3"
              :label="t('main.ct.业务领域')"
              :model-value="item.businessDomain || modelValue.ctKcpInfo.businessDomain"
              disabled-item
              readonly
              form-type="select"
              code="business_domain"
            />
            <CsFormItem
              :span="3"
              :label="t('main.ct.流程名称')"
              :model-value="item.processName || modelValue.ctKcpInfo.processName"
              disabled-item
              readonly
            />
            <a-col :span="8">
              <a-form-item
                :label="t('main.ct.期望关闭日期')"
                :name="['rtMasterFromOtherAddParams', index, 'expectCloseTime']"
                :rules="[{ required: true, message: t('main.index.请选择'), trigger: 'change' }]"
              >
                <a-date-picker
                  v-model:value="item.expectCloseTime"
                  value-format="YYYY-MM-DD"
                  format="YYYY-MM-DD"
                  style="width: 100%"
                  :disabled-date="disabledDate"
                />
              </a-form-item>
            </a-col>
            <a-col :span="8">
              <a-form-item :label="t('main.ct.币种')">
                <a-select v-model:value="item.currency" :options="currencyOptions" allow-clear @change="item.flawMoneyInvolved = ''" />
              </a-form-item>
            </a-col>
            <a-col :span="8" v-if="item.currency">
              <a-form-item
                :label="t('main.ct.风险涉及金额万元')"
                :name="['rtMasterFromOtherAddParams', index, 'flawMoneyInvolved']"
                :rules="[{ required: true, message: t('main.index.请选择'), trigger: 'change' }, ...priceRules]"
              >
                <a-input :rows="3" v-model:value="item.flawMoneyInvolved" maxlength="255" />
              </a-form-item>
            </a-col>
            <a-col :span="8">
              <a-form-item
                :label="t('main.ct.是否影响财报内控')"
                :name="['rtMasterFromOtherAddParams', index, 'affectFinancialReport']"
                :rules="[{ required: false, message: t('main.index.请选择'), trigger: 'change' }, ...priceRules]"
              >
                <a-radio-group
                  :value="getAffectFinancialReportValue(item)"
                  @update:value="setAffectFinancialReportValue(item, $event)"
                  name="radioGroup"
                >
                  <a-radio value="1">{{ t('main.ct.是') }}</a-radio>
                  <a-radio value="2">{{ t('main.ct.否') }}</a-radio>
                </a-radio-group>
              </a-form-item>
            </a-col>
            <a-col :span="8" v-if="item.affectFinancialReport == '1'">
              <a-form-item :label="t('main.ct.财报科目')">
                <a-input v-model:value="item.financialSubject" maxlength="255" />
              </a-form-item>
            </a-col>
            <CsFormItem
              :span="3"
              :label="t('main.index.流程OWNER')"
              :model-value="item.processOwner_dictText || modelValue.ctKcpInfo.processOwner_dictText"
              :name="['rtMasterFromOtherAddParams', index, 'processOwner_dictText']"
              :rules="[{ required: true, message: t('main.index.请选择'), trigger: 'change' }]"
              disabled-item
              readonly
            />
            <a-col :span="24">
              <a-form-item
                :label="t('main.ct.缺陷描述')"
                :name="['rtMasterFromOtherAddParams', index, 'flawDescribe']"
                :rules="[{ required: true, message: t('main.index.请输入'), trigger: 'change' }]"
              >
                <a-textarea :rows="3" v-model:value="item.flawDescribe" maxlength="2000" show-count />
              </a-form-item>
            </a-col>
          </a-row>
        </cs-card>
      </template>
    </template>
  </cs-card>
</template>

<script lang="ts" setup>
  import { computed, provide, ref, watch, inject, nextTick } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { getDictItemsFromCache } from '@/utils/dict';
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  const { createMessage, createConfirm } = useMessage();

  import { useRoute } from 'vue-router';
  import { useUserStoreWithOut } from '@/store/modules/user';
  import CsCard from '@/components/CsCard/index.vue';
  import { Form } from 'ant-design-vue';
  import { PlusOutlined } from '@ant-design/icons-vue';
  import { kcpRelate } from '@/views/ct/plan/api';
  import { CtKcpInfoGradeDetailResults, RtMasterFromOtherAddParams } from '@/views/ct/plan/type';
  import microConfirm from '@/utils/microConfirm';
  import { checkNumberFixed6 } from '@/utils/form-validate';
  import dayjs, { Dayjs } from 'dayjs';
  import { useMessage } from '@/hooks/web/useMessage';

  interface Props {
    modelValue?: object;
    entity?: object;
    disabled?: boolean;
    controlPoint?: CtKcpInfoGradeDetailResults[];
  }
  const props = withDefaults(defineProps<Props>(), {
    disabled: false,
    controlPoint: () => [],
  });

  const route = useRoute();
  const parentFormRef = inject<typeof Form | null>('ruleFormRef', null);
  const { t } = useI18n();
  const modalVisible = ref<boolean>(false);
  const id = route.params.id;
  provide('ruleFormRef', parentFormRef);

  const userStore = useUserStoreWithOut();

  const priceRules = computed(() => [
    {
      validator: checkNumberFixed6,
      message: t('sys.validator.请输入正确金额，最多保留六位小数'),
      trigger: 'blur',
    },
  ]);

  const hasDefect = ref(props.modelValue.rtMasterFromOtherAddParams && props.modelValue.rtMasterFromOtherAddParams.length > 0 ? '1' : '2');

  const controlPointOptions = computed(() => {
    let options = [];
    if (props.controlPoint && props.controlPoint.length > 0) {
      options = props.controlPoint.map((item) => {
        return {
          text: item.ctKcpInfo.controlPointCode,
          label: item.ctKcpInfo.controlPointCode,
          kcpMaintenanceId: item.ctKcpInfoId,
          value: item.ctKcpInfo.kcpMaintenanceId,
        };
      });
    }
    return options;
  });

  const flawLevelOptions = computed(() => getDictItemsFromCache('defect_level'));
  const flawTypeOptions = computed(() => getDictItemsFromCache('ct_defect_type'));
  const currencyOptions = computed(() => getDictItemsFromCache('currency'));

  // 查看详情 禁用表单
  const isDetail = computed(() => {
    return route.params.type === 'detail';
  });
  provide(
    'disabled',
    computed(() => props.disabled || isDetail.value)
  );

  const disabledDate = (current: Dayjs) => {
    // if (props.modelValue.ctMaster.planStartTime) {
    //   // 将计划开始时间加一天后再进行比较
    //   const startTimePlusOneDay = dayjs(props.modelValue.ctMaster.planStartTime).add(1, 'day').valueOf();
    //   return current && current < startTimePlusOneDay;
    // }
    const today = dayjs().startOf('day');
    return current && current < today;
  };

  const emit = defineEmits(['update:modelValue', 'clearValidate']);

  watch(
    () => props.modelValue.rtMasterFromOtherAddParams,
    (newVal) => {
      if (newVal) {
        hasDefect.value = newVal && newVal.length > 0 ? '1' : '2';
      }
    },
    { immediate: true, deep: true }
  );

  const getAffectFinancialReportValue = (item) => {
    return String(item.affectFinancialReport || '');
  };

  const setAffectFinancialReportValue = (item, value) => {
    item.affectFinancialReport = value;
  };

  // 关联
  const add = async () => {
    if (!props.modelValue.rtMasterFromOtherAddParams) {
      props.modelValue.rtMasterFromOtherAddParams = [];
    }

    const ctKcpInfo = props.modelValue.ctKcpInfo;
    delete ctKcpInfo.id;

    const newItem: RtMasterFromOtherAddParams = {
      ...ctKcpInfo,
      processId: ctKcpInfo.processNameId,

      coding: '',
      name: '',
      flawType: '',
      flawLevel: '',
      expectCloseTime: '',
      controlMatrixId: '',
      kcpInfoId: route.params.kcpId,
      // processName: props.modelValue.ctKcpInfo.processName,
      // businessDomain: props.modelValue.ctKcpInfo.businessDomain,
      // controlPointCode: props.modelValue.ctKcpInfo.controlPointCode,
      // controlPointName: props.modelValue.ctKcpInfo.controlPointName,
      // controlMatrix: props.modelValue.ctKcpInfo.controlMatrix,
      // processNameId: props.modelValue.ctKcpInfo.processNameId,
      // processMatrixId: props.modelValue.ctKcpInfo.processMatrixId,
      // processOwner: props.modelValue.ctKcpInfo.processOwner,
      affectFinancialReport: '',
      flawDescribe: '',
      currency: '',
      flawMoneyInvolved: '',
      rootCauseAnalysis: '',
      sourceId: id,
      flawSource: '2',
      unitCode: props.entity.unitCode,
      testPerson: userStore.getUserInfo.username,
      createBy: props.entity.createBy,
    };
    props.modelValue.rtMasterFromOtherAddParams.unshift(newItem);
    await clearValidate();
  };

  // 删除
  const del = async (record: any, index: number) => {
    const isDel = await microConfirm.confirmDelete();
    if (!isDel) return;
    props.modelValue.rtMasterFromOtherAddParams.splice(index, 1);
    hasDefect.value = props.modelValue.rtMasterFromOtherAddParams && props.modelValue.rtMasterFromOtherAddParams.length > 0 ? '1' : '2';
    await clearValidate();
  };

  //
  // const getKcpInfo = async (val, index) => {
  //   const ctKcpInfo = controlPointOptions.value.find((item) => item.value === val);
  //   if (!ctKcpInfo) return;
  //   const res = await kcpRelate({ id: ctKcpInfo.kcpMaintenanceId });
  //   props.modelValue.rtMasterFromOtherAddParams[index].controlPointName = res.controlPointName;
  //   props.modelValue.rtMasterFromOtherAddParams[index].businessDomain = res.businessDomain;
  //   props.modelValue.rtMasterFromOtherAddParams[index].processName = res.processName;
  //   props.modelValue.rtMasterFromOtherAddParams[index].processMatrixId = res.controlMatrixId;
  //   props.modelValue.rtMasterFromOtherAddParams[index].controlMatrix = res.controlMatrix;
  // };

  const clearValidate = async () => {
    try {
      await nextTick();

      // 边界检查
      if (!props.modelValue?.rtMasterFromOtherAddParams?.length) {
        return;
      }

      props.modelValue.rtMasterFromOtherAddParams.forEach((item, index) => {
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
          emit('clearValidate', [['rtMasterFromOtherAddParams', index, field]]);
        });
      });
    } catch (error) {
      // console.warn('Failed to clear validation:', error);
    }
  };

  const changeHasDefect = (val) => {
    if (val === '2' && props.modelValue.rtMasterFromOtherAddParams && props.modelValue.rtMasterFromOtherAddParams.length > 0) {
      hasDefect.value = '1';
      createConfirm({
        content: t('main.ct.将清空所有已添加的缺陷但同时保留缺陷信息'),
        onOk: () => {
          hasDefect.value = '2';
        },
        onCancel: () => {
          hasDefect.value = '1';
        },
      });
    }
  };

  defineExpose({
    hasDefect,
  });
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
