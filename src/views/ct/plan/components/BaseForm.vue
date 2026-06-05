<template>
  <cs-card :title="t('main.ct.基本信息')">
    <template v-if="isClue">
      <a-row :gutter="32" v-if="hyperlinkFn">
        <a-col :span="8">
          <a-button type="link" style="padding: 0; margin-bottom: 10px" @click="hyperlinkFn()">{{ t('main.clue.风险信息查看') }}</a-button>
        </a-col>
      </a-row>
      <a-row :gutter="32">
        <a-col :span="8">
          <a-form-item
            :label="t('main.clue.是否需要发起CT')"
            name="needRectify"
            :rules="[{ required: !disabled, message: t('sys.form.请选择'), trigger: 'change' }]"
          >
            <a-radio-group v-model:value="modelValue.needRectify" name="name">
              <a-radio value="1">{{ t('main.ct.是') }}</a-radio>
              <a-radio value="2">{{ t('main.ct.否') }}</a-radio>
            </a-radio-group>
          </a-form-item>
        </a-col>
      </a-row>
    </template>

    <a-row :gutter="32" v-if="isClue ? modelValue.needRectify === '1' : true">
      <CsFormItem :span="3" :label="codingLabel" :model-value="coding || t('main.ct.系统自动生成')" disabled-item />
      <CsFormItem :span="3" :label="t('main.ct.CT计划名称')" v-model="modelValue.name" prop="name" :required="!disabled" />
      <a-col :span="8">
        <a-form-item
          :label="t('main.ct.样本测试区间')"
          name="testStartTime"
          :rules="[{ required: !disabled, message: `${t('main.ct.样本测试区间')}${t('sys.form.不能为空')}`, trigger: 'change' }]"
        >
          <a-input v-if="disabled" :value="testTime.length > 0 ? `${modelValue.testStartTime} ~ ${modelValue.testEndTime}` : ''" disabled />
          <a-range-picker v-else v-model:value="testTime" :disabled="disabled" format="YYYY-MM-DD" value-format="YYYY-MM-DD" style="width: 100%" />
        </a-form-item>
      </a-col>

      <CsFormItem
        :span="3"
        :label="t('main.ct.计划启动时间')"
        v-model="modelValue.planStartTime"
        :end-date="modelValue.planEndTime"
        prop="planStartTime"
        current-time
        :required="!disabled"
        @change="getplanStartTime"
        form-type="datePicker"
        format="YYYY-MM-DD"
        value-format="YYYY-MM-DD"
      />
      <CsFormItem
        :span="3"
        :label="t('main.ct.截止时间')"
        v-model="modelValue.planEndTime"
        :start-date="modelValue.planStartTime"
        prop="planEndTime"
        :required="!disabled"
        form-type="datePicker"
        format="YYYY-MM-DD"
        value-format="YYYY-MM-DD"
      />
    </a-row>

    <template v-if="modelValue.needRectify === '2' && isClue">
      <CsFormItem :span="1" :label="t('main.clue.说明描述')" v-model="modelValue.noNeedReason" form-type="textarea" />
    </template>

    <!--<SampleTable v-if="showSampleInfo" :table-data="ctSampleResults" />-->
  </cs-card>
</template>

<script lang="ts" setup>
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import { computed, provide } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import dayjs from 'dayjs';

  import { useRoute } from 'vue-router';
  import { useUserStore } from '@/store/modules/user';
  import CsCard from '@/components/CsCard/index.vue';
  // import SampleTable from '@/views/ct/components/SampleTable.vue';
  import { SampleDataItem } from '@/views/ct/plan/type';
  import { message } from 'ant-design-vue';

  interface Props {
    modelValue?: Record<string, any>; // 更明确的类型定义
    disabled?: boolean;
    showSampleInfo?: boolean;
    isClue?: boolean;
    current?: string;
    coding?: string;
    hyperlinkFn?: () => void;
    ctSampleResults: SampleDataItem[];
  }
  const props = withDefaults(defineProps<Props>(), {
    disabled: false,
    showSampleInfo: false,
    isClue: false,
    current: '',
    coding: '',
    ctSampleResults: () => [],
  });

  const route = useRoute();
  const { t } = useI18n();

  const userStore = useUserStore();
  const step = route.params.step;
  const emit = defineEmits(['update:modelValue']);

  const pageType = route.params.type as string;

  const codingLabel = computed(() => {
    return props.current ? t('main.ct.CT任务编码') : t('main.ct.CT计划编码');
  });

  const planStartTime = computed(() => {
    if (props.modelValue.planStartTime) {
      return dayjs(props.modelValue.planStartTime).add(1, 'day').format('YYYY-MM-DD');
    }
  });

  // 查看详情 禁用表单
  const isDetail = computed(() => {
    return route.params.type === 'detail';
  });
  const testTime = computed({
    get: () => {
      if (!props.modelValue) return [];
      if (props.modelValue.testStartTime && props.modelValue.testEndTime) {
        return [props.modelValue.testStartTime, props.modelValue.testEndTime];
      }
      return [];
    },
    set: (value) => {
      if (value && value.length === 2) {
        props.modelValue.testStartTime = value[0];
        props.modelValue.testEndTime = value[1];
      } else {
        props.modelValue.testStartTime = '';
        props.modelValue.testEndTime = '';
      }
    },
  });
  provide(
    'disabled',
    computed(() => props.disabled || isDetail.value)
  );

  const getplanStartTime = (value: string) => {
    if (value && props.modelValue.planEndTime) {
      const startTime = dayjs(value);
      const endTime = dayjs(props.modelValue.planEndTime);

      if (startTime >= endTime) {
        props.modelValue.planEndTime = '';
        message.warning(t('main.ct.截止时间需要大于计划启动时间'));
      }
    }
  };
</script>
