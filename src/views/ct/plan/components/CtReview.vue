<template>
  <cs-card :title="t('main.ct.BC复核')">
    <div style="display: flex; justify-content: end; margin-bottom: 10px">
      <a-button type="primary" @click="reviewRecord" v-if="modelValue.latestReject?.kcpInfoGradeList?.length > 0">{{
        t('main.ct.复核记录')
      }}</a-button>
    </div>

    <CsTable
      bordered
      :columns="columns"
      :data-source="modelValue.ctKcpInfoGradeDetailResults"
      :show-index-column="false"
      :pagination="false"
      :scroll="{ x: 1500 }"
      :class="{ 'ct-results-form-table': !disabled }"
    >
      <template #bodyCell="{ column, index, record }">
        <template v-if="column.key === 'index'">
          {{ index + 1 }}
        </template>
        <template v-if="column.key === 'controlPointCode'">
          <a-button type="link" @click="toDetail(record.ctKcpInfo)" style="padding: 0">{{ record.ctKcpInfo.controlPointCode }}</a-button>
        </template>
        <template v-if="column.key === 'controlPointName'">
          {{ record.ctKcpInfo.controlPointName }}
        </template>
        <template v-if="column.key === 'businessDomain'">
          {{ getTextFromDict(record.ctKcpInfo.businessDomain, 'business_domain') }}
        </template>
        <template v-if="column.key === 'processName'">
          {{ record.ctKcpInfo.processName }}
        </template>
        <template v-if="column.key === 'internalTestProcedure'">
          {{ record.ctKcpInfo.internalTestProcedure }}
        </template>
        <template v-if="column.key === 'internalControlDesc'">
          {{ record.ctKcpInfo.internalControlDesc }}
        </template>
        <template v-if="column.key === 'obey'">
          {{ record && record?.obey ? getTextFromDict(record.obey.toString(), 'ct_obey') : '' }}
        </template>
        <template v-if="column.key === 'testDoc'">
          {{ record && record?.testDoc ? getTextFromDict(record.testDoc.toString(), 'ct_obey') : '' }}
        </template>
        <!--满意度评分-->
        <template v-if="column.key === 'satisfactionScore'">
          <div style="text-align: center">
            <span>
              {{ satisfactionScoreItem(record, index) }}
            </span>
          </div>
        </template>
        <template v-if="column.key === 'bcReCheck'">
          <span v-if="disabled">
            {{ record && record?.bcReCheck ? getTextFromDict(record.bcReCheck, 'bc_re_check') : '' }}
          </span>
          <a-form-item
            v-else
            :name="['ctKcpInfoGradeDetailResults', index, 'bcReCheck']"
            :rules="[{ required: true, message: t('main.index.请选择'), trigger: 'change' }]"
            style="width: 100%"
          >
            <a-select v-model:value="record.bcReCheck" :options="bcReCheckOptions" />
          </a-form-item>
        </template>
        <template v-if="column.key === 'bcReCheckMsg'">
          <a-form-item v-if="!disabled" style="width: 100%">
            <a-input v-model:value="record.bcReCheckMsg" maxlength="255" />
          </a-form-item>
        </template>
      </template>

      <template #summary>
        <a-table-summary fixed>
          <a-table-summary-row>
            <a-table-summary-cell align="center" :index="0">{{ t('main.ct.总分') }}</a-table-summary-cell>
            <a-table-summary-cell :colSpan="8" />
            <a-table-summary-cell align="center">
              <a-typography-text>{{ calculateScore(totals.total1, modelValue.ctKcpInfoGradeDetailResults || []) }}</a-typography-text>
            </a-table-summary-cell>
            <!--<a-table-summary-cell align="center">-->
            <!--  <a-typography-text>{{ totals.total2 }}</a-typography-text>-->
            <!--</a-table-summary-cell>-->
            <a-table-summary-cell :colSpan="2" />
          </a-table-summary-row>
        </a-table-summary>
      </template>
    </CsTable>

    <a-row :gutter="32" style="margin-top: 16px">
      <CsFormItem :span="3" :label="t('main.ct.内控成熟度评分')" :model-value="totalScore" disabled-item />
    </a-row>

    <a-row :gutter="32" style="margin-top: 16px">
      <a-col :span="8">
        <a-form-item
          :label="t('main.ct.复核结果')"
          :name="['latestReject', 'rejectType']"
          :rules="[{ required: true, message: t('main.index.请选择'), trigger: 'change' }]"
          style="width: 100%"
        >
          <a-select
            v-model:value="modelValue.latestReject.rejectType"
            allow-clear
            :options="bcReCheckOptions2"
            :value="modelValue.latestReject.rejectType || undefined"
            :placeholder="t('main.index.请选择')"
          />
          <!--<a-radio-group v-model:value="modelValue.latestReject.rejectType" :disabled="disabled">-->
          <!--  <a-radio :value="1">{{ t('main.ct.是') }}</a-radio>-->
          <!--  <a-radio :value="2" :disabled="checkCtKcpInfoGradeDetailResults">{{ t('main.ct.否') }}</a-radio>-->
          <!--</a-radio-group>-->
        </a-form-item>
      </a-col>
      <!--<CsFormItem :span="3" :label="t('main.ct.是否驳回')" v-model="modelValue.latestReject.rejectType" form-type="radio" required :prop="['latestReject', 'rejectType']" @update:modelValue="getRejectType" />-->
      <CsFormItem
        :span="3"
        :label="t('main.ct.复核人')"
        :model-value="modelValue.ctMaster?.createBy_dictText || t('main.ct.系统自动生成')"
        disabled-item
      />
      <CsFormItem
        :span="3"
        :label="t('main.ct.复核时间')"
        :model-value="modelValue.latestReject?.createTime || t('main.ct.系统自动生成')"
        disabled-item
      />
      <!--<CsFormItem :span="1" :label="modelValue.latestReject?.rejectType === '1' ? t('main.ct.驳回原因') : t('main.ct.审核意见')" v-model="modelValue.latestReject.rejectMsg" form-type="textarea" rows="3" required :prop="['latestReject', 'rejectMsg']" @update:modelValue="getRejectType" />-->
      <a-col :span="24">
        <a-form-item
          :label="modelValue.latestReject?.rejectType === 1 ? t('main.ct.驳回原因') : t('main.ct.审核意见')"
          :name="['latestReject', 'rejectMsg']"
          :rules="[{ required: true, message: t('main.index.请输入'), trigger: 'change' }]"
          style="width: 100%"
        >
          <a-textarea v-model:value="modelValue.latestReject.rejectMsg" maxlength="2000" :rows="4" :disabled="disabled" show-count />
        </a-form-item>
      </a-col>
      <CsFormItem
        v-if="modelValue.abnormalExplanation"
        :span="1"
        :label="t('main.ct.异常解释')"
        :model-value="modelValue.abnormalExplanation"
        form-type="textarea"
        rows="3"
        disabled-item
      />
    </a-row>
  </cs-card>
</template>

<script lang="ts" setup>
  import type { TableColumnsType } from 'ant-design-vue';
  import { computed, provide, ref, nextTick, inject, onMounted } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { getDictItemsFromCache, getTextFromDict } from '@/utils/dict';
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import { useRoute, useRouter } from 'vue-router';
  import { useUserStore } from '@/store/modules/user';
  import CsCard from '@/components/CsCard/index.vue';
  import { Form } from 'ant-design-vue';
  import { FormData } from '@/views/ct/plan/type';
  import microHelper from '@/utils/microHelper';
  import CsTable from '@/components/CsTable/index.vue';

  interface Props {
    modelValue?: FormData;
    disabled?: boolean;
    coding?: string;
  }
  const props = withDefaults(defineProps<Props>(), {
    disabled: false,
    coding: '',
  });

  const route = useRoute();
  const router = useRouter();
  const ruleFormRef = ref<typeof Form>();
  const { t } = useI18n();
  const modalVisible = ref<boolean>(false);
  const formRef = inject<any>('ruleFormRef', ref(null));

  provide('ruleFormRef', formRef);

  const userStore = useUserStore();

  const columns: TableColumnsType = [
    { title: t('main.ct.序号'), width: 80, dataIndex: 'index', key: 'index', fixed: 'left', align: 'center' },
    { title: t('main.ct.控制点编码'), dataIndex: 'controlPointCode', key: 'controlPointCode', width: 250 },
    { title: t('main.ct.控制点名称'), dataIndex: 'controlPointName', key: 'controlPointName', width: 190, ellipsis: true },
    { title: t('main.ct.业务领域'), dataIndex: 'businessDomain', key: 'businessDomain', width: 150, align: 'center' },
    { title: t('main.ct.流程名称'), dataIndex: 'processName', key: 'processName', width: 190, ellipsis: true },
    { title: t('main.ct.内控测试程序'), dataIndex: 'internalTestProcedure', key: 'internalTestProcedure', width: 200, ellipsis: true },
    { title: t('main.ct.内控测试文档说明'), dataIndex: 'internalControlDesc', key: 'internalControlDesc', width: 200, ellipsis: true },
    { title: t('main.ct.是否遵从'), dataIndex: 'obey', key: 'obey', width: 150, align: 'center' },
    { title: t('main.ct.是否有内控测试文档'), dataIndex: 'testDoc', key: 'testDoc', width: 160, align: 'center' },
    { title: t('main.ct.满意度评分'), dataIndex: 'satisfactionScore', key: 'satisfactionScore', width: 150, align: 'center' },
    // { title: t('main.ct.内控成熟度评分'), dataIndex: 'ripenessScore', key: 'ripenessScore', width: 150, align: 'center' },
    { title: t('main.ct.BC复核'), dataIndex: 'bcReCheck', key: 'bcReCheck', width: 150, ellipsis: true },
    { title: t('main.ct.复核说明'), dataIndex: 'bcReCheckMsg', key: 'bcReCheckMsg', width: 200, ellipsis: true },
  ];

  // 查看详情 禁用表单
  const isDetail = computed(() => {
    return route.params.type === 'detail';
  });
  provide(
    'disabled',
    computed(() => props.disabled || isDetail.value)
  );

  const bcReCheckOptions = computed(() => getDictItemsFromCache('bc_re_check'));
  const bcReCheckOptions2 = computed(() => {
    const options = getDictItemsFromCache('ct_review_results');
    const arr = options.map((item) => {
      return {
        ...item,
        value: Number(item.value),
        disabled: item.value === '2' ? checkCtKcpInfoGradeDetailResults.value : false,
      };
    });
    return arr;
  });

  const checkCtKcpInfoGradeDetailResults = computed(() => {
    const hasFail = props.modelValue.ctKcpInfoGradeDetailResults.some(({ bcReCheck }) => Number(bcReCheck) === 2);
    if (hasFail) {
      props.modelValue.latestReject.rejectType =
        props.modelValue.latestReject.rejectType === 1 ? props.modelValue.latestReject.rejectType : undefined;
    }
    return hasFail;
  });

  const emit = defineEmits(['update:modelValue', 'clearValidate']);

  const totals = computed(() => {
    let total1 = 0;
    let total2 = 0;
    if (props.modelValue.ctKcpInfoGradeDetailResults && props.modelValue.ctKcpInfoGradeDetailResults.length > 0) {
      props.modelValue.ctKcpInfoGradeDetailResults.forEach(({ satisfactionScore, ripenessScore }) => {
        total1 += Number(satisfactionScore);
        total2 += Number(ripenessScore);
      });
    }
    return {
      total1,
      total2,
    };
  });

  const getRejectType = () => {
    // clearValidate('latestReject.rejectType')
    // clearValidate('latestReject.rejectMsg')
    clearValidate(['latestReject', 'rejectType']);
    clearValidate(['latestReject', 'rejectMsg']);
  };

  const clearValidate = async (fieldName: string) => {
    await nextTick();
    emit('clearValidate', fieldName);
  };

  const reviewRecord = async () => {
    const coding = props.coding || props.modelValue.ctMaster.coding;
    const tab = `${coding}-${t('main.ct.CT复核记录')}`;
    microHelper.forcePush({ name: 'ReviewRecord', params: { id: route.params.id }, query: { tab: tab } });
  };

  const calculateScore = (score, list) => {
    const newList = list.filter((item) => [1, 2].includes(item.obey) || [1, 2].includes(item.testDoc));
    if (score && newList.length) {
      const result = score / newList.length;
      if (result < 1) {
        if (result > 0) {
          return Math.ceil(result);
        }
        return '';
      }
      return Math.round(result);
    }
    return '';
  };

  const toDetail = async (item) => {
    microHelper.forcePush({
      name: 'KCPForm',
      params: { type: 'detail', id: item.kcpMaintenanceId },
      query: { tab: `${t('main.index.KCP管理')}-${t('main.index.查看')}` },
    });
  };

  const ratingProportionOptions = computed(() => getDictItemsFromCache('ct_rating_proportion'));
  const ratingProportion = computed(() => {
    const arr = ratingProportionOptions.value || [];
    const obey = arr?.find((item) => item.label === '是否遵从')?.value;
    const testDoc = arr.find((item) => item.label === '是否有内控测试文档')?.value;
    const obeyRatio = obey ? parseFloat(obey) / 100 : 0.6;
    const testDocrRatio = testDoc ? parseFloat(testDoc) / 100 : 0.4;
    return {
      obeyRatio,
      testDocrRatio,
    };
  });

  const satisfactionScoreItem = (record, index) => {
    const baseScore = {
      1: 1,
      2: 5,
      3: 0,
      4: 0,
    };
    const obey = record.obey;
    const testDoc = record.testDoc;
    let score = 0;
    if (obey && testDoc) {
      score = baseScore[obey] * ratingProportion.value.obeyRatio + baseScore[testDoc] * ratingProportion.value.testDocrRatio;
    } else {
      score = 0;
    }
    const mathScore = Math.ceil(score);
    props.modelValue.ctKcpInfoGradeDetailResults[index].satisfactionScore = mathScore;
    setSatisfactionScore(score, index);
    return mathScore === 0 ? '' : mathScore;
  };

  const ratingOptions = computed(() => getDictItemsFromCache('ct_rating'));

  const setSatisfactionScore = async (value, index) => {
    const score = Math.ceil(value);
    if (score) {
      const ripenessScore = ratingOptions.value.find((item) => Number(item.label) === score).value;
      props.modelValue.ctKcpInfoGradeDetailResults[index].ripenessScore = ripenessScore;
    } else {
      props.modelValue.ctKcpInfoGradeDetailResults[index].ripenessScore = '';
    }
  };

  const totalScore = computed(() => {
    const score = calculateScore(totals.value.total1, props.modelValue?.ctKcpInfoGradeDetailResults || []);
    const ripenessScore = ratingOptions.value.find((item) => Number(item.label) === score);
    return ripenessScore ? ripenessScore.value : '';
  });

  onMounted(async () => {
    await nextTick();
    props.modelValue.latestReject.createBy = props.modelValue.latestReject.createBy || userStore.getUserInfo.realname;
  });
</script>

<style lang="less">
  .tester-info {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;

    .remarks {
      color: #ed6f6f;
    }
  }
</style>
