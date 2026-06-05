<!-- 缺陷判断 -->
<template>
  <!-- <a-button type="primary" @click="handleSubmit">临时测试提交</a-button> -->

  <cs-card :title="title" :showExtra="true">
    <!-- <template #extra>
      cs-card 标题行的插槽
    </template> -->
    <a-row :gutter="32">
      <a-col :span="8">
        <a-form-item
          :label="t('main.saca.是否需要整改')"
          name="hasDefect"
          :rules="[{ required: true, message: t('main.saca.请选择是否需要整改'), trigger: 'change' }]"
        >
          <a-radio-group v-model:value="data.hasDefect" :disabled="disabled" @change="changeHasDefect">
            <a-radio value="1">{{ t('main.saca.是') }}</a-radio>
            <a-radio value="2">{{ t('main.saca.否') }}</a-radio>
          </a-radio-group>
        </a-form-item>
      </a-col>
    </a-row>
    <a-row :gutter="32" style="margin-bottom: 16px" v-if="data.hasDefect === '1' && !disabled">
      <a-col :span="12" :offset="6">
        <a-button type="dashed" style="width: 100%" @click="add"> <PlusOutlined />{{ t('main.saca.添加缺陷') }} </a-button>
      </a-col>
    </a-row>

    <template v-if="data.hasDefect === '1'">
      <cs-card
        v-for="(item, index) in data.defectList"
        :key="index"
        :title="`${t('main.saca.缺陷')}${data.defectList.length - index}`"
        :showExtra="true"
        style="margin-top: 24px"
      >
        <template #extra>
          <a-button v-if="!disabled" size="small" type="primary" danger @click="removeDefect(Number(index))"> {{ t('sys.btn.删除') }}</a-button>
        </template>
        <a-row :gutter="32">
          <a-col :span="24">
            <a-form-item
              :label="t('main.saca.根因分析')"
              :name="['defectList', index, 'rootCauseAnalysis']"
              :rules="[{ required: true, message: t('main.index.请输入') }]"
            >
              <a-textarea :rows="3" v-model:value="item.rootCauseAnalysis" :disabled="disabled" show-count :maxlength="2000" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item :label="t('main.saca.缺陷编号')" :name="['defectList', index, 'coding']">
              <a-input v-if="item.coding" v-model:value="item.coding" :disabled="true" />
              <a-input v-else v-model:value="temporaryNumber" :disabled="true" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item
              :label="t('main.saca.缺陷名称')"
              :name="['defectList', index, 'name']"
              :rules="[{ required: true, message: t('main.index.请输入') }]"
            >
              <a-input v-model:value="item.name" :disabled="disabled" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item
              :label="t('main.saca.缺陷类型')"
              :name="['defectList', index, 'flawType']"
              :rules="[{ required: true, message: t('main.index.请输入') }]"
            >
              <a-select v-model:value="item.flawType" :options="flawTypeOptions" :disabled="disabled" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item
              :label="t('main.saca.缺陷等级')"
              :name="['defectList', index, 'flawLevel']"
              :rules="[{ required: true, message: t('main.index.请输入') }]"
            >
              <a-select v-model:value="item.flawLevel" :options="flawLevelOptions" :disabled="disabled" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item
              :label="t('main.saca.控制点编码')"
              :name="['defectList', index, 'controlPointCode']"
              :rules="[{ required: true, message: t('main.index.请输入') }]"
            >
              <a-input
                v-model:value="item.controlPointCode"
                :readonly="!disabled"
                :disabled="disabled"
                @click="handleClick(Number(index))"
                :placeholder="t('main.saca.请点击选择')"
              />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item
              :label="t('main.saca.控制点名称')"
              :name="['defectList', index, 'controlPointName']"
              :rules="[{ required: true, message: t('main.index.请输入') }]"
            >
              <a-input v-model:value="item.controlPointName" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item
              :label="t('main.saca.内控分类矩阵')"
              :name="['defectList', index, 'controlMatrix']"
              :rules="[{ required: true, message: t('main.index.请输入') }]"
            >
              <a-input v-model:value="item.controlMatrix" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item
              :label="t('main.saca.流程名称')"
              :name="['defectList', index, 'processName']"
              :rules="[{ required: true, message: t('main.index.请输入') }]"
            >
              <a-input v-model:value="item.processName" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item
              :label="t('main.saca.流程Owner')"
              :name="['defectList', index, 'processOwner_dictText']"
              :rules="[{ required: true, message: item.controlPointCode ? t('main.saca.该流程没有Owner') : t('main.index.请输入') }]"
            >
              <a-input v-model:value="item.processOwner_dictText" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item
              :label="t('main.saca.业务领域')"
              :name="['defectList', index, 'businessDomain']"
              :rules="[{ required: true, message: t('main.index.请输入') }]"
            >
              <a-select v-model:value="item.businessDomain" :options="businessDomainOptions" allowClear disabled />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item
              :label="t('main.saca.期望关闭日期')"
              :name="['defectList', index, 'expectCloseTime']"
              :rules="[{ required: true, message: t('main.index.请输入') }]"
            >
              <a-date-picker
                style="width: 100%"
                v-model:value="item.expectCloseTime"
                :disabled="disabled"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
              />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item :label="t('main.saca.币种')" :name="['defectList', index, 'currency']">
              <a-select v-model:value="item.currency" :options="currencyOptions" :disabled="disabled" allowClear />
            </a-form-item>
          </a-col>
          <a-col :span="8" v-if="item.currency">
            <a-form-item
              :label="t('main.saca.风险涉及金额(万元)')"
              :name="['defectList', index, 'flawMoneyInvolved']"
              :rules="[{ required: true, message: t('main.index.请输入') }]"
            >
              <a-input v-model:value="item.flawMoneyInvolved" :disabled="disabled" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item :label="t('main.saca.是否影响财报内控')" :name="['defectList', index, 'affectFinancialReport']">
              <a-radio-group v-model:value="item.affectFinancialReport" :disabled="disabled" name="radioGroup">
                <a-radio :value="1">{{ t('main.saca.是') }}</a-radio>
                <a-radio :value="2">{{ t('main.saca.否') }}</a-radio>
              </a-radio-group>
            </a-form-item>
          </a-col>
          <a-col :span="8" v-if="item.affectFinancialReport === 1">
            <a-form-item :label="t('main.saca.财报科目')">
              <a-input v-model:value="item.financialSubject" :disabled="disabled" />
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item
              :label="t('main.saca.缺陷描述')"
              :name="['defectList', index, 'flawDescribe']"
              :rules="[{ required: true, message: t('main.index.请输入') }]"
            >
              <a-textarea :rows="3" v-model:value="item.flawDescribe" :disabled="disabled" show-count :maxlength="2000" />
            </a-form-item>
          </a-col>
        </a-row>
      </cs-card>
    </template>
  </cs-card>

  <!-- <a-modal v-model:open="open" :title="t('main.saca.KCP维护')" @ok="handleOk" width="100%" wrap-class-name="full-modal"> //全屏  -->
  <a-modal v-model:open="open" :title="t('main.saca.KCP维护')" @ok="handleOk" width="100%">
    <KcpIndex v-model="selectData" :cited="true" />
  </a-modal>
</template>

<script name="DefectConfirmation" lang="ts" setup>
  import CsCard from '@/components/CsCard/index.vue';
  import { computed, onMounted, ref, watch } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { PlusOutlined } from '@ant-design/icons-vue';
  import KcpIndex from '@/views/basic/kcp/index.vue';
  import { getKcpInfoApi } from '@/views/saca/task/api';

  const { t } = useI18n();

  const props = defineProps({
    title: {
      type: String,
      default: '缺陷判断',
    },
    modelValue: {
      type: Object,
      default: () => ({
        hasDefect: '',
        defectList: [],
        baseFiles: [],
      }),
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    // 缺陷等级-下拉列表
    flawLevelOptions: {
      type: Array,
      default: () => [],
    },
    // 缺陷类型-下拉列表
    flawTypeOptions: {
      type: Array,
      default: () => [],
    },
    // 币种-下拉列表
    currencyOptions: {
      type: Array,
      default: () => [],
    },
    // 业务领域-下拉列表
    businessDomainOptions: {
      type: Array,
      default: () => [],
    },
  });

  const temporaryNumber = ref(t('main.saca.系统自动生成'));

  const emit = defineEmits(['update:modelValue', 'validate']);

  const data = computed({
    get: () => props.modelValue || {},
    set: (val) => emit('update:modelValue', val),
  });

  const add = () => {
    if (props.disabled) return;
    // 确保 defectList 存在
    if (!data.value.defectList) {
      data.value.defectList = [];
    }
    data.value.defectList.unshift({});
  };

  const removeDefect = (index: number) => {
    if (props.disabled) return;
    data.value.defectList?.splice(index, 1);
  };

  const matrixCategoryOptions = ref([]);

  const processNameOptions = ref([]);

  const controlPointNameOptions = ref([]);

  const selectData = ref({});
  const selectIndex = ref(0);

  const open = ref(false);
  const handleClick = (index: number) => {
    if (props.disabled) return;
    selectIndex.value = index;
    open.value = true;
  };

  const handleOk = async () => {
    if (props.disabled) {
      open.value = false;
      return;
    }
    const res = await getKcpInfoApi({ kcpInfoId: selectData.value[0].id, unitCode: data.value.sacaTestPersonnelList.unitCode });
    if (res) {
      data.value.defectList[selectIndex.value].kcpInfoId = res.kcpInfoId; //kcp主表id
      data.value.defectList[selectIndex.value].processName = res.processName; //流程名称
      data.value.defectList[selectIndex.value].processId = res.processId; //流程id
      data.value.defectList[selectIndex.value].controlMatrix = res.controlMatrix; //内控矩阵
      data.value.defectList[selectIndex.value].processMatrixId = res.processMatrixId; //内控矩阵id
      data.value.defectList[selectIndex.value].businessDomain = res.businessDomain; //业务领域
      data.value.defectList[selectIndex.value].controlPointName = res.controlPointName; //控制点名称
      data.value.defectList[selectIndex.value].controlPointCode = res.controlPointCode; //控制点编码
      data.value.defectList[selectIndex.value].processOwner = res.processOwner; //流程owner
      data.value.defectList[selectIndex.value].processOwner_dictText = res.processOwner_dictText; //流程owner
      data.value.defectList[selectIndex.value].unitCode = data.value.sacaTestPersonnelList.unitCode; //大区
      data.value.defectList[selectIndex.value].unitName = data.value.sacaTestPersonnelList.unitName; //大区名称
    }
    open.value = false;
    emit('validate');
  };

  const changeHasDefect = (newVal: { target: { value: string } }) => {
    const value = newVal.target.value;
    if (value === '2') {
      data.value.defectList = [];
    } else {
      data.value.defectList.push({});
    }
  };

  const initializeHasDefect = () => {
    const len = data.value.defectList?.length || 0;
    if (len > 0) {
      data.value.hasDefect = '1';
    } else {
      data.value.hasDefect = '2';
    }
  };

  watch(
    () => data.value.defectList,
    (val) => {
      initializeHasDefect();
    },
    { immediate: true, deep: true }
  );
</script>

<style lang="less">
  .full-modal {
    .ant-modal {
      max-width: 100%;
      top: 0;
      padding-bottom: 0;
      margin: 0;
    }
    .ant-modal-content {
      display: flex;
      flex-direction: column;
      height: calc(100vh);
    }
    .ant-modal-body {
      flex: 1;
    }
  }
</style>
