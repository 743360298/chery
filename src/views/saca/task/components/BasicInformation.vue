<!-- 基本信息 -->
<template>
  <CsCard :title="title">
    <div>
      <a-row :gutter="24">
        <a-col :span="8">
          <a-form-item :label="t('main.saca.SACA计划编码')" :name="getFieldName('coding')">
            <a-input v-if="pageType === 'add'" v-model:value="tishi" :disabled="true" />
            <a-input v-else v-model:value="modelValue.coding" :disabled="true" />
          </a-form-item>
        </a-col>
        <a-col :span="8">
          <a-form-item :label="t('main.saca.SACA名称')" :name="getFieldName('name')" :rules="[{ required: true, message: t('main.index.请输入') }]">
            <a-input v-model:value="modelValue.name" :disabled="disabled" :maxlength="200" />
          </a-form-item>
        </a-col>
        <a-col :span="8">
          <a-form-item
            :label="t('main.saca.事业部')"
            :name="getFieldName('businessDivision')"
            :rules="[{ required: true, message: t('main.index.请选择') }]"
          >
            <!-- <a-input v-model:value="modelValue.businessDivision" :disabled="disabled" /> -->
            <a-select v-model:value="modelValue.businessDivision" :options="businessDivisionOptions" :disabled="disabled" />
          </a-form-item>
        </a-col>
        <a-col :span="8">
          <a-form-item
            :label="t('main.saca.项目经理')"
            :name="getFieldName('projectManager')"
            :rules="[{ required: true, message: t('main.index.请选择') }]"
          >
            <!-- <a-input v-model:value="modelValue.projectManager" :disabled="disabled" /> -->
            <PersonSelect
              v-if="!disabled"
              :modelValue="modelValue.projectManager"
              :name="modelValue.projectManagerName"
              @update:user="handleProjectManagerUpdate"
            />
            <a-input v-else v-model:value="modelValue.projectManagerName" :disabled="true" />
          </a-form-item>
        </a-col>
        <a-col :span="8">
          <a-form-item
            :label="t('main.saca.部门主管')"
            :name="getFieldName('departmentManager')"
            :rules="[{ required: true, message: t('main.index.请选择') }]"
          >
            <PersonSelect
              v-if="!disabled"
              :modelValue="modelValue.departmentManager"
              :name="modelValue.departmentManagerName"
              @update:user="handleDepartmentManagerUpdate"
            />
            <a-input v-else v-model:value="modelValue.departmentManagerName" :disabled="true" />
          </a-form-item>
        </a-col>
        <a-col :span="8">
          <a-form-item
            :label="t('main.saca.评估期间')"
            :name="getFieldName('assessStartTime')"
            :rules="[{ required: true, message: t('main.index.请选择') }]"
          >
            <a-range-picker v-if="!disabled" v-model:value="dateRange" :disabled="disabled" value-format="YYYY-MM-DD" style="width: 100%" />
            <a-input v-else v-model:value="pgqjFormat" :disabled="true" />
          </a-form-item>
        </a-col>
        <a-col :span="8">
          <a-form-item
            :label="t('main.saca.计划启动时间')"
            :name="getFieldName('planStartTime')"
            :rules="[{ required: true, message: t('main.index.请选择') }]"
          >
            <a-date-picker
              v-model:value="modelValue.planStartTime"
              :disabled="disabled"
              value-format="YYYY-MM-DD"
              style="width: 100%"
              :disabled-date="disabledPlanStartDate"
            />
          </a-form-item>
        </a-col>
        <a-col :span="8">
          <a-form-item
            :label="t('main.saca.截止日期')"
            :name="getFieldName('expirationDate')"
            :rules="[{ required: true, message: t('main.index.请选择') }]"
          >
            <a-date-picker
              v-model:value="modelValue.expirationDate"
              :disabled="disabled"
              value-format="YYYY-MM-DD"
              style="width: 100%"
              :disabled-date="disabledExpirationDate"
            />
          </a-form-item>
        </a-col>
        <a-col :span="8">
          <a-form-item :label="t('main.saca.计划状态')" :name="getFieldName('state')" :rules="[{ required: true, message: t('main.index.请选择') }]">
            <a-select v-model:value="modelValue.state" :options="sacaPlanStatusOptions" :disabled="true" />
            <!--<a-input :value="d(sacaPlanStatusOptions.find(item => item.value === modelValue.state)?.label)" :disabled="true" />-->
          </a-form-item>
        </a-col>
        <a-col :span="24">
          <a-form-item :label="t('main.saca.说明')" :name="getFieldName('sacaDescription')">
            <a-textarea v-model:value="modelValue.msg" :disabled="disabled" :auto-size="{ minRows: 3, maxRows: 5 }" show-count :maxlength="2000" />
          </a-form-item>
        </a-col>
      </a-row>
    </div>
  </CsCard>
</template>

<script lang="ts" setup>
  import { computed, ref, watch } from 'vue';
  import type { PropType } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import CsCard from '@/components/CsCard/index.vue';
  import { useRoute } from 'vue-router';
  import PersonSelect from '@/views/components/personSelect/index.vue';
  import dayjs from 'dayjs'; // 使用 dayjs

  const { d } = useI18n();
  const { t } = useI18n();
  const route = useRoute();
  const id = route.params.id;
  const pageType = route.params.type;

  const tishi = ref(t('main.index.系统自动生成'));

  // 定义 Props
  const props = defineProps({
    title: {
      type: String,
      default: '',
    },
    modelValue: {
      type: [String, Number, Object, Array] as PropType<any>,
      default: undefined,
    },
    sacaPlanStatusOptions: {
      type: Array as PropType<{ label: string; value: string }[]>,
      default: () => [],
    },
    businessDivisionOptions: {
      type: Array as PropType<{ label: string; value: string }[]>,
      default: () => [],
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    namePrefix: {
      type: [String, Array] as PropType<string | (string | number)[]>,
      default: '',
    },
  });

  // 定义 Emits
  const emit = defineEmits(['update:modelValue', 'update:financialReport', 'update:baseFiles', 'validate']);

  // 使用计算属性进行双向绑定代理
  const modelValue = computed({
    get: () => props.modelValue,
    set: (val) => emit('update:modelValue', val),
  });

  const handleProjectManagerUpdate = (user) => {
    modelValue.value.projectManager = user.username;
    modelValue.value.projectManagerName = user.realname;
    emit('validate', getFieldName('projectManager'));
  };

  const handleDepartmentManagerUpdate = (user) => {
    modelValue.value.departmentManager = user.username;
    modelValue.value.departmentManagerName = user.realname;
    emit('validate', getFieldName('departmentManager'));
  };

  const sacaPlanStatusOptions = computed(() => props.sacaPlanStatusOptions);
  const businessDivisionOptions = computed(() => props.businessDivisionOptions);

  const getFieldName = (field: string) => {
    if (!props.namePrefix || (Array.isArray(props.namePrefix) && props.namePrefix.length === 0)) {
      return field;
    }
    if (Array.isArray(props.namePrefix)) {
      return [...props.namePrefix, field];
    }
    return [props.namePrefix, field];
  };

  const dateRange = computed({
    get: () => {
      if (modelValue.value?.assessStartTime && modelValue.value?.assessEndTime) {
        return [modelValue.value.assessStartTime, modelValue.value.assessEndTime];
      }
      return [];
    },
    set: (val) => {
      if (val && val.length === 2) {
        modelValue.value.assessStartTime = val[0];
        modelValue.value.assessEndTime = val[1];
      } else {
        modelValue.value.assessStartTime = null;
        modelValue.value.assessEndTime = null;
      }
    },
  });

  const disabledDate = (current) => {
    return current && current < dayjs().startOf('day');
  };

  const disabledPlanStartDate = (current) => {
    if (disabledDate(current)) {
      return true;
    }
    const expiration = modelValue.value?.expirationDate;
    if (expiration) {
      const expirationDay = dayjs(expiration).endOf('day');
      return current > expirationDay;
    }
    return false;
  };

  const disabledExpirationDate = (current) => {
    if (disabledDate(current)) {
      return true;
    }
    const planStart = modelValue.value?.planStartTime;
    if (planStart) {
      const planStartDay = dayjs(planStart).startOf('day');
      return current < planStartDay;
    }
    return false;
  };

  const pgqjFormat = computed(() => {
    if (modelValue.value?.assessStartTime && modelValue.value?.assessEndTime) {
      return `${modelValue.value.assessStartTime} 至 ${modelValue.value.assessEndTime}`;
    }
    return '';
  });

  watch(
    () => props.modelValue,
    (val) => {
      if (val && (val.businessDivision === undefined || val.businessDivision === null || val.businessDivision === '')) {
        val.businessDivision = 'guojiyewushiyebu';
      }
      if (val && (val.state === undefined || val.state === null || val.state === '')) {
        val.state = '1';
      }
    },
    { immediate: true }
  );
</script>

<style scoped></style>
