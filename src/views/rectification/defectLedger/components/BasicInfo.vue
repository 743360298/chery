<template>
  <CsCard :title="t('main.index.基本信息')" :collapsed="!expanded" @toggle="$emit('update:expanded', $event)">
    <a-row v-if="modelValue.type === '5' || sourceType === '5'" :gutter="32">
      <!--人工-->
      <CsFormItem :span="3" :label="t('main.rectification.整改编码')" :model-value="modelValue?.coding || t('main.pr.系统自动生成')" disabled-item />
      <CsFormItem :span="3" :label="t('main.rectification.整改名称')" v-model="modelValue.name" prop="name" required />
      <CsFormItem
        :span="3"
        :label="t('main.rectification.期望关闭日期')"
        v-model="modelValue.expectCloseTime"
        form-type="datePicker"
        prop="expectCloseTime"
        current-time
        required
      />

      <CsFormItem :span="3" :label="t('main.rectification.督办人')" :model-value="modelValue.supervisoryPersonName" disabled-item />
      <CsFormItem :span="3" :label="t('main.rectification.督办人工号')" :model-value="modelValue.supervisoryPersonWorkNo" disabled-item />
      <CsFormItem :span="3" :label="t('main.rectification.督办人部门')" :model-value="modelValue.supervisoryPersonCode" disabled-item />

      <CsFormItem :span="3" :label="t('main.rectification.整改责任人')" :model-value="modelValue.principalPersonChargeName" disabled-item />
      <CsFormItem :span="3" :label="t('main.rectification.整改责任人工号')" :model-value="modelValue.principalPersonWorkNo" disabled-item />
      <CsFormItem :span="3" :label="t('main.rectification.整改责任人部门')" :model-value="modelValue.principalPersonCode" disabled-item />

      <CsFormItem :span="3" :label="t('main.rectification.业务方领导')" :model-value="modelValue.admPersonChargeName" disabled-item />
      <CsFormItem :span="3" :label="t('main.rectification.业务方领导工号')" :model-value="modelValue.admPersonChargeWorkNo" disabled-item />
      <CsFormItem :span="3" :label="t('main.rectification.业务方领导部门')" :model-value="modelValue.admPersonChargeCode" disabled-item />

      <CsFormItem
        :span="1"
        :label="t('main.rectification.整改描述')"
        v-model="modelValue.rectifyMsg"
        form-type="textarea"
        prop="rectifyMsg"
        required
      />
    </a-row>

    <a-row v-else :gutter="32">
      <CsFormItem :span="3" :label="t('main.rectification.整改编码')" :model-value="modelValue?.coding || t('main.pr.系统自动生成')" disabled-item />
      <CsFormItem :span="3" :label="t('main.rectification.整改名称')" v-model="modelValue.name" prop="name" required />
      <CsFormItem :span="3" :label="t('main.rectification.整改负责人')" :model-value="modelValue.principalPersonChargeName" disabled-item />
      <CsFormItem :span="3" :label="t('main.rectification.整改负责人部门')" :model-value="modelValue.principalPersonCode" disabled-item />
      <CsFormItem
        :span="3"
        :label="t('main.rectification.期望关闭日期')"
        v-model="modelValue.expectCloseTime"
        form-type="datePicker"
        prop="expectCloseTime"
        current-time
        required
      />
      <CsFormItem
        :span="1"
        :label="t('main.rectification.整改描述')"
        v-model="modelValue.rectifyMsg"
        form-type="textarea"
        prop="rectifyMsg"
        required
      />
    </a-row>
  </CsCard>
</template>

<script lang="ts" setup>
  import { provide } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import CsCard from '@/components/CsCard/index.vue';
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import type { FormData } from '../type';
  import { useRoute } from 'vue-router';

  interface Props {
    modelValue?: FormData;
    disabled?: boolean;
    expanded?: boolean;
  }
  const props = withDefaults(defineProps<Props>(), {
    modelValue: Object.create(null),
    disabled: false,
    expanded: true,
  });

  const { t } = useI18n();
  const route = useRoute();
  const sourceType = route.query?.sourceType || '';

  provide('disabled', props.disabled);
</script>
