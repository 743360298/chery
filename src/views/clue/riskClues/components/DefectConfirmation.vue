<template>
  <cs-card :title="t('main.ct.缺陷确认')">
    <a-row :gutter="32" v-if="hyperlinkFn">
      <a-col :span="8">
        <a-button type="link" style="padding: 0; margin-bottom: 10px" @click="hyperlinkFn()">{{ t('main.clue.风险信息查看') }}</a-button>
      </a-col>
    </a-row>
    <a-row :gutter="32">
      <!--<CsFormItem :span="1" :label="t('main.ct.是否有缺陷')" v-model="hasDefect" form-type="radio" />-->
      <a-col :span="24">
        <a-form-item name="rtMasterFromOtherAddParams" class="mb0">
          <template #label> <span v-if="!disabled" style="color: #f56c6c; margin-right: 5px">*</span>{{ t('main.saca.是否需要整改') }} </template>
          <a-radio-group v-model:value="hasDefect" name="radioGroup" @change="changeHasDefect(hasDefect)">
            <a-radio value="1">{{ t('main.ct.是') }}</a-radio>
            <a-radio value="2">{{ t('main.ct.否') }}</a-radio>
          </a-radio-group>
        </a-form-item>
        <a-form-item
          v-if="!disabled && hasDefect === '1'"
          name="rtMasterFromOtherAddParams"
          :rules="[{ required: true, message: hasDefect === '1' ? t('main.ct.请添加缺陷') : t('main.index.请选择'), trigger: 'change' }]"
          class="form-item-h0"
        />
      </a-col>
    </a-row>
    <template v-if="hasDefect === '2'">
      <CsFormItem :span="1" :label="t('main.clue.说明描述')" v-model="modelValue.noNeedReason" form-type="textarea" />
    </template>
    <a-row :gutter="32" style="margin-bottom: 16px" v-if="!disabled && hasDefect === '1'">
      <a-col :span="12" :offset="6">
        <a-button type="dashed" style="width: 100%" @click="add"><PlusOutlined />{{ t('main.ct.添加缺陷') }}</a-button>
      </a-col>
    </a-row>

    <template v-if="hasDefect === '1'">
      <template v-for="(item, index) in modelValue.rtMasterFromOtherAddParams">
        <cs-card :title="`${t('main.ct.缺陷')} ${modelValue.rtMasterFromOtherAddParams.length - index}`" show-extra>
          <template #extra>
            <a-button v-if="!disabled" size="small" type="primary" danger @click.stop="del(item, index)">{{ t('sys.btn.删除') }}</a-button>
          </template>

          <a-row :gutter="32" style="margin-top: 16px">
            <!--<CsFormItem-->
            <!--  :span="1"-->
            <!--  :label="t('main.ct.根因分析')"-->
            <!--  v-model="item.rootCauseAnalysis"-->
            <!--  form-type="textarea"-->
            <!--  required-->
            <!--  :prop="['rtMasterFromOtherAddParams', index, 'rootCauseAnalysis']"-->
            <!--/>-->
            <CsFormItem :span="3" :label="t('main.ct.缺陷编号')" :model-value="item.coding || t('main.ct.系统自动生成')" disabled-item />
            <CsFormItem :span="3" :label="t('main.ct.缺陷名称')" v-model="item.name" required :prop="['rtMasterFromOtherAddParams', index, 'name']" />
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
            <!--<CsFormItem-->
            <!--  :span="3"-->
            <!--  :label="t('main.ct.控制点名称')"-->
            <!--  v-model="item.kcpInfoId"-->
            <!--  form-type="select"-->
            <!--  :prop="['rtMasterFromOtherAddParams', index, 'kcpInfoId']"-->
            <!--  required-->
            <!--  :options="controlPointOptions"-->
            <!--  @update:modelValue="getKcpInfo(item.kcpInfoId, index)"-->
            <!--/>-->
            <a-col :span="8">
              <a-form-item
                :label="t('main.ct.控制点名称')"
                :name="['rtMasterFromOtherAddParams', index, 'kcpInfoId']"
                :rules="[{ required: true, message: t('main.index.请选择'), trigger: 'change' }]"
              >
                <a-select v-model:value="item.kcpInfoId" :options="controlPointOptions" @change="getKcpInfo(item.kcpInfoId, index)" />
              </a-form-item>
            </a-col>
            <CsFormItem
              :span="3"
              :label="t('main.ct.缺陷等级')"
              v-model="item.flawLevel"
              form-type="select"
              :prop="['rtMasterFromOtherAddParams', index, 'flawLevel']"
              required
              :options="flawLevelOptions"
            />
            <CsFormItem
              :span="3"
              :label="t('main.ct.缺陷类型')"
              v-model="item.flawType"
              form-type="select"
              :prop="['rtMasterFromOtherAddParams', index, 'flawType']"
              required
              :options="flawTypeOptions"
            />
            <CsFormItem
              :span="3"
              :label="t('main.ct.期望关闭日期')"
              v-model="item.expectCloseTime"
              form-type="datePicker"
              current-time
              :prop="['rtMasterFromOtherAddParams', index, 'expectCloseTime']"
              required
            />
            <CsFormItem
              :span="3"
              :label="t('main.ct.币种')"
              v-model="item.currency"
              form-type="select"
              :prop="['rtMasterFromOtherAddParams', index, 'currency']"
              :options="currencyOptions"
              @change="item.flawMoneyInvolved = ''"
            />
            <CsFormItem
              :span="3"
              :label="t('main.ct.风险涉及金额万元')"
              v-if="item.currency"
              v-model="item.flawMoneyInvolved"
              :prop="['rtMasterFromOtherAddParams', index, 'flawMoneyInvolved']"
              required
              :rules="priceRules"
            />
            <CsFormItem
              :span="3"
              :label="t('main.index.流程OWNER')"
              :model-value="item.processOwner_dictText"
              :prop="['rtMasterFromOtherAddParams', index, 'processOwner_dictText']"
              required
              disabled-item
              readonly
            />
            <CsFormItem
              :span="1"
              :label="t('main.ct.缺陷描述')"
              v-model="item.flawDescribe"
              form-type="textarea"
              required
              :prop="['rtMasterFromOtherAddParams', index, 'flawDescribe']"
            />
          </a-row>
        </cs-card>
      </template>
    </template>
  </cs-card>
</template>

<script lang="ts" setup>
  import { computed, provide, ref, watch, inject, nextTick, onMounted } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { getDictItemsFromCache } from '@/utils/dict';
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  const { createMessage, createConfirm } = useMessage();

  import { useRoute } from 'vue-router';
  import { useUserStoreWithOut } from '@/store/modules/user';
  import CsCard from '@/components/CsCard/index.vue';
  import { Form } from 'ant-design-vue';
  import { PlusOutlined } from '@ant-design/icons-vue';
  import { CtKcpInfoGradeDetailResults } from '@/views/ct/plan/type';
  import microConfirm from '@/utils/microConfirm';
  import { checkNumberFixed6 } from '@/utils/form-validate';
  import { kcpRelate } from '@/views/ct/plan/api';
  import { useMessage } from '@/hooks/web/useMessage';
  import { riskClueDefectConfirmationForm, RtDetailItem } from '@/views/clue/riskClues/type';
  import { getKcpList } from '@/views/basic/kcp/api';
  import { getKcpInfoApi } from '@/views/saca/task/api';

  interface Props {
    modelValue?: any;
    disabled?: boolean;
    controlPoint?: CtKcpInfoGradeDetailResults[];
    hyperlinkFn?: () => void;
    rtMaster: RtDetailItem[];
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
  const controlPointOptions = ref([]);

  const priceRules = computed(() => [
    {
      validator: checkNumberFixed6,
      message: t('sys.validator.请输入正确金额，最多保留六位小数'),
      trigger: 'blur',
    },
  ]);

  const hasDefect = ref(props.modelValue.rtMasterFromOtherAddParams && props.modelValue.rtMasterFromOtherAddParams.length > 0 ? '1' : '2');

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

  watch(
    () => props.rtMaster.cluesInfo,
    async (newVal) => {
      if (newVal && newVal?.processNodeName) {
        await fetchControlPoints(newVal.processNodeName);
      }
    },
    { immediate: true, deep: true }
  );

  // 关联
  const add = async () => {
    if (!props.modelValue.rtMasterFromOtherAddParams) {
      props.modelValue.rtMasterFromOtherAddParams = [];
    }

    const ctKcpInfo = props.rtMaster?.cluesInfo;
    const rtMasterInfo = props.rtMaster?.rtMasterList[0];
    delete ctKcpInfo.id;

    const newItem: riskClueDefectConfirmationForm = {
      processName: ctKcpInfo.processNodeName,
      processId: ctKcpInfo.processNodeId,
      businessDomain: ctKcpInfo.businessDomain,
      createBy: ctKcpInfo.createBy,
      testPerson: userStore.getUserInfo.username,
      flawSource: '5',
      sourceId: id,

      coding: '',
      name: '',
      flawType: '',
      flawLevel: '',
      expectCloseTime: '',
      kcpInfoId: '',
      prCheckSubId: '',
      processMatrixId: '',
      unitCode: '',
      affectFinancialReport: '',
      financialSubject: '',
      flawDescribe: '',
      currency: '',
      flawMoneyInvolved: '',
      rootCauseAnalysis: '',
      processOwner: '',

      // ...ctKcpInfo,
      // // processId: ctKcpInfo.processNameId,
      //
      // processName: ctKcpInfo.processNodeName,
      // processId: ctKcpInfo.processNodeId,
      //
      // coding: '',
      // name: '',
      // flawType: '',
      // flawLevel: '',
      // expectCloseTime: '',
      // controlMatrixId: '',
      // // kcpInfoId: route.params.kcpId,
      // // processName: props.modelValue.ctKcpInfo.processName,
      // // businessDomain: props.modelValue.ctKcpInfo.businessDomain,
      // // controlPointCode: props.modelValue.ctKcpInfo.controlPointCode,
      // // controlPointName: props.modelValue.ctKcpInfo.controlPointName,
      // // controlMatrix: props.modelValue.ctKcpInfo.controlMatrix,
      // // processNameId: props.modelValue.ctKcpInfo.processNameId,
      // // processMatrixId: props.modelValue.ctKcpInfo.processMatrixId,
      // // processOwner: props.modelValue.ctKcpInfo.processOwner,
      // affectFinancialReport: '',
      // flawDescribe: '',
      // currency: '',
      // flawMoneyInvolved: '',
      // rootCauseAnalysis: '',
      // // sourceId: id,
      // flawSource: '2',
      // // unitCode: props.entity.unitCode,
      // testPerson: userStore.getUserInfo.username,
      // // createBy: props.entity.createBy,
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
  const getKcpInfo = async (val, index) => {
    const ctKcpInfo = controlPointOptions.value.find((item) => item.value === val);
    if (!ctKcpInfo) return;
    const params = {
      kcpInfoId: ctKcpInfo.kcpMaintenanceId,
      unitCode: props.rtMaster.cluesInfo.mainBody,
    };
    const res = await getKcpInfoApi(params);
    props.modelValue.rtMasterFromOtherAddParams[index].controlPointName = res.controlPointName;
    props.modelValue.rtMasterFromOtherAddParams[index].businessDomain = res.businessDomain;
    props.modelValue.rtMasterFromOtherAddParams[index].processName = res.processName;
    props.modelValue.rtMasterFromOtherAddParams[index].processMatrixId = res.processMatrixId;
    props.modelValue.rtMasterFromOtherAddParams[index].controlMatrix = res.controlMatrix;
    props.modelValue.rtMasterFromOtherAddParams[index].processOwner = res.processOwner;
    props.modelValue.rtMasterFromOtherAddParams[index].processOwner_dictText = res.processOwner_dictText;
    props.modelValue.rtMasterFromOtherAddParams[index].unitCode = props.rtMaster.cluesInfo.mainBody;
  };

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

  const fetchControlPoints = async (categoryName) => {
    if (!categoryName) {
      controlPointOptions.value = [];
      return;
    }
    try {
      const res = await getKcpList({
        pageNo: 1,
        pageSize: 200,
        name: categoryName,
        status: 1,
      });
      const records = Array.isArray(res) ? res : res?.records || [];
      controlPointOptions.value = records.map((item) => {
        return {
          text: item.controlPointName,
          label: item.controlPointName,
          kcpMaintenanceId: item.id,
          value: item.id,
        };
      });
    } catch (error) {
      controlPointOptions.value = [];
    }
  };

  // onMounted(async () => {
  //   await fetchControlPoints();
  // });

  defineExpose({
    hasDefect,
    fetchControlPoints,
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
