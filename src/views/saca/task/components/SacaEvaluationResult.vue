<!-- SACA评估结果 -->
<template>
  <CsCard :title="title">
    <a-row :gutter="32" style="padding: 0 16px">
      <a-col :span="8">
        <a-form-item :label="t('main.saca.是否以审计为准')" name="basedAudit" :rules="[{ required: true, message: t('sys.form.请输入') }]">
          <a-select v-model:value="modelValue.basedAudit" :disabled="disabled">
            <a-select-option value="1">{{ t('main.saca.是') }}</a-select-option>
            <a-select-option value="2">{{ t('main.saca.否') }}</a-select-option>
          </a-select>
        </a-form-item>
      </a-col>
    </a-row>
    <a-row :gutter="32" style="padding: 0 16px">
      <a-col :span="8">
        <a-form-item :label="t('main.saca.内控成熟度')" name="synthesizeMaturity" :rules="[{ required: true, message: t('sys.form.请输入') }]">
          <a-select v-if="ListC.length > 1 || !disabled" v-model:value="modelValue.synthesizeMaturity" @change="handleChange">
            <a-select-option v-for="item in ListC" :key="item.value" :value="item.value">
              {{ item.label || '0%' }}
            </a-select-option>
          </a-select>
          <a-input v-else :value="synthesizeMaturityDisplay" style="color: #9a9a9a" disabled />
        </a-form-item>
      </a-col>
      <a-col :span="8">
        <a-form-item :label="t('main.saca.SACA综合得分')" name="synthesizeScore" :rules="[{ required: true, message: t('sys.form.请输入') }]">
          <a-input v-model:value="modelValue.synthesizeScore" disabled />
        </a-form-item>
      </a-col>
      <a-col :span="8">
        <a-form-item :label="t('main.saca.SACA等级评价')" name="synthesizeGrade" :rules="[{ required: true, message: t('sys.form.请输入') }]">
          <a-input v-model:value="modelValue.synthesizeGrade" disabled />
        </a-form-item>
      </a-col>
    </a-row>
  </CsCard>
</template>

<script lang="ts" setup>
  import CsCard from '@/components/CsCard/index.vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { computed, type PropType, ref, watch } from 'vue';
  import { getDictItemsFromCache } from '@/utils/dict';

  const { t } = useI18n();

  // 定义 Props
  const props = defineProps({
    title: {
      type: String,
      default: '',
    },
    modelValue: {
      type: [String, Number, Object, Array] as PropType<any>,
      default: () => ({}),
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  });

  // 定义 Emits
  const emit = defineEmits(['update:modelValue']);

  const modelValue = computed({
    get: () => props.modelValue || {},
    set: (val) => emit('update:modelValue', val),
  });

  const sacaGradeList = [
    { detailLevel: t('main.saca.满意'), value: 1, label: '80%' },
    { detailLevel: t('main.saca.基本满意'), value: 2, label: '70%' },
    { detailLevel: t('main.saca.基本满意'), value: 2, label: '60%' },
    { detailLevel: t('main.saca.略不满意'), value: 3, label: '50%' },
    { detailLevel: t('main.saca.略不满意'), value: 3, label: '40%' },
    { detailLevel: t('main.saca.不满意'), value: 4, label: '30%' },
    { detailLevel: t('main.saca.不满意'), value: 4, label: '20%' },
    { detailLevel: t('main.saca.很不满意'), value: 5, label: '10%' },
    { detailLevel: t('main.saca.很不满意'), value: 5, label: '0%' },
  ];

  const lcDfScore = computed(() => modelValue.value.relatedCtList.satisfactionScore);
  const cbDfScore = computed(() => modelValue.value.financialCtList.satisfactionScore);
  const zwDfScore = computed(() => modelValue.value.saSynthesizeScore);
  const ssessmentWeight = computed(() => (getDictItemsFromCache('saca_ssessment_weight') || []) as any[]);

  const lcDfScoreWeight = computed(() => {
    const item = ssessmentWeight.value.find((item) => item.value === '流程内控评估综合得分权重');
    const lcDfScoreWeightStr = String(item?.label ?? '0');
    if (lcDfScoreWeightStr.endsWith('%')) {
      return parseFloat(lcDfScoreWeightStr) / 100 || 0;
    }
    return parseFloat(lcDfScoreWeightStr) || 0;
  });

  const cbDfScoreWeight = computed(() => {
    const item = ssessmentWeight.value.find((item) => item.value === '财报内控评估综合得分权重');
    const cbDfScoreWeightStr = String(item?.label ?? '0');
    if (cbDfScoreWeightStr.endsWith('%')) {
      return parseFloat(cbDfScoreWeightStr) / 100 || 0;
    }
    return parseFloat(cbDfScoreWeightStr) || 0;
  });

  const zwDfScoreWeight = computed(() => {
    const item = ssessmentWeight.value.find((item) => item.value === '自我管理机制综合得分权重');
    const zwDfScoreWeightStr = String(item?.label ?? '0');
    if (zwDfScoreWeightStr.endsWith('%')) {
      return parseFloat(zwDfScoreWeightStr) / 100 || 0;
    }
    return parseFloat(zwDfScoreWeightStr) || 0;
  });

  //对应saca评估得分
  const sacaScore = computed(() =>
    Math.round(
      Number(lcDfScore.value) * lcDfScoreWeight.value +
        Number(cbDfScore.value) * cbDfScoreWeight.value +
        Number(zwDfScore.value) * zwDfScoreWeight.value
    )
  );

  const List = computed(() => sacaGradeList.filter((item) => item.value === sacaScore.value));

  const wbhgList = (newVal: any[] = []) => {
    try {
      const wbhgList1 = newVal.find((item) => item.type === 1);
      const wbhgList2 = newVal.find((item) => item.type === 2);
      const wbhgList3 = newVal.find((item) => item.type === 3);
      // 单发舞弊
      if (wbhgList1.isSuccess === 1) {
        const money = Number(wbhgList1.money);
        if (money > 0 && money <= 10) {
          wbhgList1.bfb = 5;
        } else if (money > 10 && money <= 50) {
          wbhgList1.bfb = 10;
        } else if (money > 50 && money <= 100) {
          wbhgList1.bfb = 15;
        } else if (money > 100) {
          wbhgList1.bfb = 20;
        }
      } else {
        wbhgList1.bfb = 0;
      }

      //群发舞弊
      if (wbhgList2.isSuccess === 1) {
        const num = Number(wbhgList2.num);
        const money = Number(wbhgList2.money);
        const all = num * money;
        if (all > 0 && all <= 10) {
          wbhgList2.bfb = 10;
        } else if (all > 10 && all <= 50) {
          wbhgList2.bfb = 15;
        } else if (all > 50 && all <= 100) {
          wbhgList2.bfb = 20;
        } else if (all > 100) {
          wbhgList2.bfb = 25;
        }
      } else {
        wbhgList2.bfb = 0;
      }

      //群体舞弊
      if (wbhgList3.isSuccess === 1) {
        wbhgList3.bfb = 100;
      } else {
        wbhgList3.bfb = 0;
      }
      return [wbhgList1, wbhgList2, wbhgList3];
    } catch (error) {
      return [];
    }
  };

  const wbhgListAll = ref<any[]>([]);

  watch(
    () => modelValue.value.fraudInfoList,
    (newVal) => {
      wbhgListAll.value = wbhgList(newVal);
    },
    { immediate: true }
  );
  watch(
    () => modelValue.value.saScore,
    (newVal, oldVal) => {
      if (newVal !== oldVal && oldVal) {
        modelValue.value.synthesizeScore = '';
        modelValue.value.synthesizeGrade = '';
        modelValue.value.synthesizeMaturity = '';
      }
    }
  );

  const ListB = computed(() => {
    const totalBfb = (wbhgListAll.value || []).reduce((sum, item: any) => {
      const bfb = Number(item?.bfb || 0);
      return sum + bfb;
    }, 0);

    return List.value.map((item) => {
      const baseLabelNum = parseFloat(String(item.label)) || 0;
      let newLabelNum = Math.round((baseLabelNum - totalBfb) / 10) * 10;
      if (newLabelNum < 0) newLabelNum = 0;
      if (newLabelNum > 100) newLabelNum = 100;

      return {
        ...item,
        label: `${newLabelNum}%`,
        value: String(newLabelNum), // 关键：改成字符串
      };
    });
  });

  const ListC = computed(() => {
    if (ListB.value.length < 1) {
      ListB.value.push({ detailLevel: '很不满意', value: '0', label: '0%' });
    }
    const map = new Map();
    ListB.value.forEach((item) => {
      if (!map.has(item.value)) {
        map.set(item.value, item);
      }
    });
    const res = Array.from(map.values());

    if (res.length < 2) {
      modelValue.value.synthesizeMaturity = res[0].value;
      handleChange(modelValue.value.synthesizeMaturity);
    }
    return res;
  });

  const handleChange = (val: number | string) => {
    const num = Number(val);
    if (Number.isNaN(num)) {
      return;
    }

    let closest = sacaGradeList[0];
    let minDiff = Math.abs(parseFloat(String(closest.label)) - num);

    for (const item of sacaGradeList) {
      const labelNum = parseFloat(String(item.label));
      const diff = Math.abs(labelNum - num);
      if (diff < minDiff) {
        closest = item;
        minDiff = diff;
      }
    }

    modelValue.value.synthesizeGrade = closest.detailLevel;
    modelValue.value.synthesizeScore = closest.value;
  };

  const synthesizeMaturityDisplay = computed(() => {
    const value = modelValue.value.synthesizeMaturity;
    if (value === null || value === undefined || value === '') {
      return '';
    }
    const num = Number(value);
    if (Number.isNaN(num)) {
      return String(value);
    }
    return `${num}%`;
  });

  watch(
    () => modelValue.value.synthesizeMaturity,
    () => {}
  );
</script>

<style scoped></style>
