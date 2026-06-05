<template>
  <cs-card :title="t(`main.ct.${title}`)">
    <CsTable
      bordered
      :columns="columns"
      :data-source="modelValue.ctKcpInfoGradeDetailResults"
      :pagination="true"
      :scroll-y="500"
      :show-index-column="false"
      :class="{ 'ct-results-form-table': !disabled }"
    >
      <template #bodyCell="{ column, index, record }">
        <template v-if="column.key === 'index'">
          {{ index + 1 }}
        </template>
        <template v-if="column.key === 'controlPointCode'">
          <a-button type="link" @click="toDetail(record.ctKcpInfo)" style="padding: 0" :title="record.ctKcpInfo.controlPointCode">{{
            record.ctKcpInfo.controlPointCode
          }}</a-button>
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
        <template v-if="column.key === 'testStatus'">
          <span class="red-text" :class="{ 'green-text': record.obey !== null }">{{
            record.obey !== null ? t('main.ct.已完成') : t('main.ct.待执行')
          }}</span>
        </template>
        <!--是否遵从-->
        <template v-if="column.key === 'obey'">
          <div style="text-align: center">
            {{ record && record?.obey ? getTextFromDict(record.obey.toString(), 'ct_obey') : '' }}
          </div>
          <!--<a-form-item-->
          <!--  v-else-->
          <!--  :name="['ctKcpInfoGradeDetailResults', index, 'obey']"-->
          <!--  :rules="[{ required: true, message: t('main.index.请选择'), trigger: 'change' }]"-->
          <!--  style="width: 100%"-->
          <!--&gt;-->
          <!--  <a-select v-model:value="record.obey">-->
          <!--    <template v-for="item in obeyOptions">-->
          <!--      <a-select-option :value="Number(item.value)">{{ item.label }}</a-select-option>-->
          <!--    </template>-->
          <!--  </a-select>-->
          <!--</a-form-item>-->
        </template>
        <!--是否有内控测试文档-->
        <template v-if="column.key === 'testDoc'">
          <div style="text-align: center">
            {{ record && record?.testDoc ? getTextFromDict(record.testDoc.toString(), 'ct_obey') : '' }}
          </div>
          <!--<a-form-item-->
          <!--  v-else-->
          <!--  :name="['ctKcpInfoGradeDetailResults', index, 'testDoc']"-->
          <!--  :rules="[{ required: true, message: t('main.index.请选择'), trigger: 'change' }]"-->
          <!--  style="width: 100%"-->
          <!--&gt;-->
          <!--  <a-select v-model:value="record.testDoc">-->
          <!--    <template v-for="item in obeyOptions">-->
          <!--      <a-select-option :value="Number(item.value)">{{ item.label }}</a-select-option>-->
          <!--    </template>-->
          <!--  </a-select>-->
          <!--</a-form-item>-->
        </template>
        <!--满意度评分-->
        <template v-if="column.key === 'satisfactionScore'">
          <div style="text-align: center">
            <span>
              {{ satisfactionScoreItem(record, index) }}
            </span>
          </div>
        </template>
        <!--内控成熟度评分-->
        <template v-if="column.key === 'ripenessScore'">
          <!--{{ record.ripenessScore }}-->
          <span style="display: none"></span>
        </template>
        <template v-if="column.key === 'msg'">
          <a-form-item v-if="!disabled" style="width: 100%">
            <a-input v-model:value="record.msg" maxlength="255" />
          </a-form-item>
        </template>
        <template v-if="column.key === 'operation'">
          <!--<a-button size="small" v-if="!disabled" type="link" @click="add(record)">{{ t('main.ct.添加缺陷') }}</a-button>-->
          <a-button size="small" v-if="!disabled" type="link" @click="execute(record, 'edit')">{{ t('main.ct.执行测试') }}</a-button>
          <a-button size="small" v-else type="link" @click="execute(record, 'detail')">{{ t('main.ct.查看测试') }}</a-button>
        </template>
      </template>

      <template #summary>
        <a-table-summary fixed>
          <a-table-summary-row>
            <a-table-summary-cell align="center" :index="0">{{ t('main.ct.总分') }}</a-table-summary-cell>
            <a-table-summary-cell :colSpan="9" />
            <a-table-summary-cell align="center">
              <a-typography-text>{{ calculateScore(totals.total1, modelValue?.ctKcpInfoGradeDetailResults || []) }}</a-typography-text>
            </a-table-summary-cell>
            <a-table-summary-cell align="center">
              <a-typography-text>{{ totalFlawNum }}</a-typography-text>
            </a-table-summary-cell>
            <a-table-summary-cell />
          </a-table-summary-row>
        </a-table-summary>
      </template>
    </CsTable>

    <a-row :gutter="32" style="margin-top: 16px">
      <CsFormItem :span="3" :label="t('main.ct.内控成熟度评分')" :model-value="totalScore" disabled-item />
      <!--<CsFormItem-->
      <!--  :span="3"-->
      <!--  :label="t('main.ct.缺陷样本数量')"-->
      <!--  v-model="modelValue.flawNum"-->
      <!--  prop="flawNum"-->
      <!--  :rules="priceRules"-->
      <!--  :disabled-item="disabled"-->
      <!--/>-->

      <CsFormItem :span="1" :label="t('main.ct.测试说明')" v-model="modelValue.conclusion" form-type="textarea" rows="3" :disabled-item="disabled" />
    </a-row>
  </cs-card>

  <DefectConfirmationModal
    v-model="openModal"
    :title="t('main.ct.添加缺陷')"
    :kcp-info-item="kcpInfoItem"
    @confirm="handleSuccess"
    :detail="modelValue"
    :control-point-options="controlPointOptions"
  />
</template>

<script lang="ts" setup>
  import CsTable from '@/components/CsTable/index.vue';
  import type { TableColumnsType } from 'ant-design-vue';
  import { computed, provide, ref } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';

  import { useRoute, useRouter } from 'vue-router';
  import { useUserStore } from '@/store/modules/user';
  import CsCard from '@/components/CsCard/index.vue';
  import { Form } from 'ant-design-vue';
  import { RtMasterFromOtherAddParams, TesterInfoDataItem } from '@/views/ct/plan/type';
  import { getDictItemsFromCache, getTextFromDict } from '@/utils/dict';
  import { render } from '@/utils/common/renderUtils';
  import { checkNumberInteger } from '@/utils/form-validate';
  import DefectConfirmationModal from './DefectConfirmationModal.vue';
  import microHelper from '@/utils/microHelper';

  interface Props {
    modelValue?: object;
    disabled?: boolean;
    title?: string;
  }
  const props = withDefaults(defineProps<Props>(), {
    disabled: false,
    title: 'CT结果',
  });

  const route = useRoute();
  const router = useRouter();
  const ruleFormRef = ref<typeof Form>();
  const { t } = useI18n();
  const openModal = ref<boolean>(false);
  const kcpInfoItem = ref({});

  provide('ruleFormRef', ruleFormRef);

  const userStore = useUserStore();

  const formState = ref({
    name: '',
  });

  const priceRules = computed(() => [
    {
      validator: checkNumberInteger,
      message: t('sys.validator.请输入整数'),
      trigger: 'blur',
    },
    {
      validator: (_rule, value) => {
        if (value && Number(value) > (props.modelValue?.ctSampleResults?.length || 0)) {
          return Promise.reject(t('main.ct.缺陷样本数量不能大于样本总数'));
        }
        return Promise.resolve();
      },
      trigger: 'blur',
    },
  ]);

  const controlPointOptions = computed(() => {
    let options = [];
    if (props.modelValue.ctKcpInfoGradeDetailResults && props.modelValue.ctKcpInfoGradeDetailResults.length > 0) {
      options = props.modelValue.ctKcpInfoGradeDetailResults.map((item) => {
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

  const columns = ref<TableColumnsType>([
    { title: t('main.ct.序号'), width: 80, dataIndex: 'index', key: 'index', align: 'center', fixed: true },
    { title: t('main.ct.控制点编码'), dataIndex: 'controlPointCode', key: 'controlPointCode', width: 250, resizable: true },
    { title: t('main.ct.控制点名称'), dataIndex: 'controlPointName', key: 'controlPointName', width: 190, ellipsis: true, resizable: true },
    { title: t('main.ct.测试状态'), dataIndex: 'testStatus', key: 'testStatus', width: 150, ellipsis: true, resizable: true },
    { title: t('main.ct.业务领域'), dataIndex: 'businessDomain', key: 'businessDomain', width: 150, align: 'center', resizable: true },
    { title: t('main.ct.流程名称'), dataIndex: 'processName', key: 'processName', width: 190, ellipsis: true, resizable: true },
    {
      title: t('main.ct.内控测试程序'),
      dataIndex: 'internalTestProcedure',
      key: 'internalTestProcedure',
      width: 200,
      ellipsis: true,
      resizable: true,
    },
    {
      title: t('main.ct.内控测试文档说明'),
      dataIndex: 'internalControlDesc',
      key: 'internalControlDesc',
      width: 200,
      ellipsis: true,
      resizable: true,
    },
    { title: t('main.ct.是否遵从'), dataIndex: 'obey', key: 'obey', width: 150, resizable: true },
    { title: t('main.ct.是否有内控测试文档'), dataIndex: 'testDoc', key: 'testDoc', width: 160, resizable: true },
    { title: t('main.ct.满意度评分'), dataIndex: 'satisfactionScore', key: 'satisfactionScore', width: 150, align: 'center', resizable: true },
    // { title: t('main.ct.内控成熟度评分'), dataIndex: 'ripenessScore', key: 'ripenessScore', width: 150, align: 'center' },
    // { title: t('main.ct.备注'), dataIndex: 'msg', key: 'msg', width: 250, ellipsis: true, resizable: true },
    { title: t('main.ct.缺陷数量'), dataIndex: 'flawNum', key: 'flawNum', width: 100, ellipsis: true, resizable: true },
    { title: t('main.ct.操作'), key: 'operation', width: 110, fixed: 'right', align: 'center', resizable: true },
  ]);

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

  const obeyOptions = computed(() => getDictItemsFromCache('ct_obey'));
  const ratingOptions = computed(() => getDictItemsFromCache('ct_rating'));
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

  const totalScore = computed(() => {
    const score = calculateScore(totals.value.total1, props.modelValue?.ctKcpInfoGradeDetailResults || []);
    const ripenessScore = ratingOptions.value.find((item) => Number(item.label) === score);
    return ripenessScore ? ripenessScore.value : '';
  });

  const setSatisfactionScore = async (value, index) => {
    const score = Math.ceil(value);
    if (score) {
      const ripenessScore = ratingOptions.value.find((item) => Number(item.label) === score).value;
      props.modelValue.ctKcpInfoGradeDetailResults[index].ripenessScore = ripenessScore;
    } else {
      props.modelValue.ctKcpInfoGradeDetailResults[index].ripenessScore = '';
    }
  };

  const toDetail = async (item) => {
    microHelper.forcePush({
      name: 'KCPForm',
      params: { type: 'detail', id: item.kcpMaintenanceId },
      query: { tab: `${t('main.index.KCP管理')}-${t('main.index.查看')}` },
    });
  };

  const getDefectCount = (record) => {
    const arr = props.modelValue.ctKcpInfoGradeDetailResults;
    const defectCount = arr.filter((item) => record.ctKcpInfo.kcpMaintenanceId === item.kcpInfoId).length;
    return defectCount;
  };

  const add = async (item) => {
    kcpInfoItem.value = item;
    openModal.value = true;
  };

  /***
   * 执行测试
   */
  const execute = async (item, type) => {
    const entity = {
      unitCode: props.modelValue.ctTestPersonnelResult.unitCode,
      createBy: props.modelValue.ctMaster.createBy,
      coding: props.modelValue.coding,
    };
    microHelper.forcePush({
      name: 'CTExecuteTestsForm',
      params: { type: type, id: route.params.id, kcpId: item.ctKcpInfoId },
      query: { entity: encodeURIComponent(JSON.stringify(entity)), tab: `${props.modelValue.coding}-${t('main.ct.执行测试')}` },
    });
  };

  const handleSuccess = async (data) => {
    props.modelValue.ctKcpInfoGradeDetailResults.unshift(data);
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
  const totalFlawNum = computed(() => {
    if (!props.modelValue?.ctKcpInfoGradeDetailResults) return 0;
    return props.modelValue.ctKcpInfoGradeDetailResults.reduce((sum, item) => {
      return sum + (item.flawNum || 0);
    }, 0);
  });
</script>

<style lang="less" scoped>
  .tester-info {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;

    .remarks {
      color: #ed6f6f;
    }
  }
  .ct-results-form-table {
    .ant-table-row {
      .ant-table-cell {
        //padding: 24px 10px !important;
      }
    }
    .ant-form-item {
      margin-bottom: 0 !important;
    }
  }
  .red-text {
    color: red;
  }
  .green-text {
    color: green;
  }
</style>
