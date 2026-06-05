<template>
  <a-layout class="p-[16px] indicator-library-form">
    <a-layout-content>
      <CsCard :title="t('main.index.基本信息')">
        <a-form ref="formRef" :model="formData" :rules="rules" layout="vertical" :disabled="disabled">
          <a-row :gutter="24">
            <a-col :span="8">
              <a-form-item :label="t('main.index.指标编码')" name="coding">
                <a-input v-if="!!formData.coding" v-model:value="formData.coding" :placeholder="t('main.index.系统自动生成')" :disabled="true" />
                <a-input v-else v-model:value="ts" :disabled="true" />
              </a-form-item>
            </a-col>
            <a-col :span="8">
              <a-form-item :label="t('main.index.指标名称')" name="name">
                <a-input v-model:value="formData.name" :placeholder="t('main.index.请输入')" :maxlength="100" />
              </a-form-item>
            </a-col>
            <a-col :span="8">
              <a-form-item :label="t('main.index.指标场景分类')" name="category">
                <a-select
                  v-model:value="formData.category"
                  :options="categoryOptions"
                  :placeholder="t('main.index.指标所属的业务场景大类，用于归类、筛选与权限管控，通常按业务线划分')"
                  allow-clear
                />
              </a-form-item>
            </a-col>
            <a-col :span="8">
              <a-form-item :label="t('main.index.归口部门')" name="deptIds">
                <JSelectDept
                  v-model:value="formData.deptIds"
                  rowKey="orgCode"
                  labelKey="departName"
                  :showButton="false"
                  :disabled="disabled"
                  @change="handleDeptChange"
                />
              </a-form-item>
            </a-col>
            <a-col :span="8">
              <a-form-item :label="t('main.index.统计频次')" name="frequency">
                <a-select v-model:value="formData.frequency" :options="frequencyOptions" :placeholder="t('main.index.请选择')" allow-clear />
              </a-form-item>
            </a-col>
            <a-col :span="8">
              <a-form-item :label="t('main.index.数据来源')" name="dataSource">
                <a-select v-model:value="formData.dataSource" :options="dataSourceOptions" :placeholder="t('main.index.请选择')" allow-clear />
              </a-form-item>
            </a-col>
            <a-col :span="8">
              <a-form-item :label="t('main.index.来源系统')" name="sourceSystem">
                <a-select
                  v-model:value="formData.sourceSystem"
                  :options="sourceSystemOptions"
                  :placeholder="t('main.index.请输入该指标对应数据的业务系统名称')"
                  mode="multiple"
                  allow-clear
                />
              </a-form-item>
            </a-col>
            <a-col :span="8">
              <a-form-item :label="t('main.index.指标类型')" name="type">
                <a-select v-model:value="formData.type" :options="typeOptions" :placeholder="t('main.index.请选择')" allow-clear />
              </a-form-item>
            </a-col>
          </a-row>

          <a-form-item :label="t('main.index.指标说明')" name="indicatorDesc">
            <a-textarea
              v-model:value="formData.indicatorDesc"
              :rows="3"
              :maxlength="500"
              :placeholder="
                t(
                  'main.index.用于描述指标/规则的定义和业务价值，例如对比风险评估得出的风险程度与实际发生风险情况的偏差，评估风险评估方法的准确性和有效性'
                )
              "
              show-count
            />
          </a-form-item>

          <a-form-item :label="t('main.index.指标计算规则与公式定义')" name="calcFormula">
            <a-textarea
              v-model:value="formData.calcFormula"
              :rows="3"
              :maxlength="500"
              :placeholder="
                t(
                  'main.index.定义指标或风控规则的量化计算逻辑、特殊场景处理规则，是系统实现指标自动计算、风险规则校验及报表生成的核心依据，例如：公式-实际更新日期-上次更新日期，特殊说明：时间差单位为天/小时，可按业务需求配置；若为首次更新，则上次更新日期记为指标上线时间'
                )
              "
              show-count
            />
          </a-form-item>

          <a-form-item :label="t('main.index.数据统计口径')" name="dataCaliber">
            <a-textarea
              v-model:value="formData.dataCaliber"
              :rows="3"
              :maxlength="500"
              :placeholder="
                t(
                  'main.index.定义公式中各数据项的业务口径，例如，实际更新日期：数据当前被系统刷新/修改的时间戳（精确到天/小时，可配置）-上次更新日期：指标/数据上一次被系统刷新/修改的时间戳'
                )
              "
              show-count
            />
          </a-form-item>

          <a-form-item :label="t('main.index.输入数据')" name="inputData">
            <a-textarea
              v-model:value="formData.inputData"
              :rows="3"
              :maxlength="500"
              :placeholder="
                t(
                  'main.index.参与计算的各数据项的业务生成源头，明确 “数据从哪来”，支撑指标、规则、模型计算所依赖的原始基础数据源清单，包含字段名、数据口径、取值范围、来源系统，为风控引擎运算提供原始入参'
                )
              "
              show-count
            />
          </a-form-item>

          <a-form-item :label="t('main.index.输出数据')" name="outputData">
            <a-textarea
              v-model:value="formData.outputData"
              :rows="3"
              :maxlength="500"
              :placeholder="
                t(
                  'main.index.风控引擎依据输入数据&计算规则，自动运算后生成的结果集，包含量化值、风险等级、判定结论、置信度，用于前台展示、预警推送、台账沉淀'
                )
              "
              show-count
            />
          </a-form-item>
        </a-form>
      </CsCard>
      <div class="form-footer">
        <a-space>
          <a-button @click="handleCancel">{{ t('sys.btn.取消') }}</a-button>
          <a-button v-if="!disabled" type="primary" @click="handleSave">{{ t('sys.btn.保存') }}</a-button>
        </a-space>
      </div>
    </a-layout-content>
  </a-layout>
</template>

<script lang="ts" name="IndicatorLibraryForm" setup>
  import { reactive, ref, computed, onMounted } from 'vue';
  import { useRoute } from 'vue-router';
  import { useI18n } from '@/hooks/web/useI18n';
  import { message, Form } from 'ant-design-vue';
  import CsCard from '@/components/CsCard/index.vue';
  import microHelper from '@/utils/microHelper';
  import microConfirm from '/@/utils/microConfirm';
  import type { IndicatorLibraryFormData } from './types';
  import { addApi, editApi, getDetailApi } from './api';
  import { getDictItemsFromCache } from '@/utils/dict';
  import { JSelectDept } from '@/components/Form';
  import { validateAndScroll } from '@/utils/form-validate';

  const { t } = useI18n();
  const route = useRoute();

  const formRef = ref<typeof Form | null>(null);
  const ts = t('main.index.系统自动生成');

  const categoryOptions = getDictItemsFromCache('business_domain') || [];
  const frequencyOptions = getDictItemsFromCache('nk_indicator_frequency') || [];
  const typeOptions = getDictItemsFromCache('nk_indicator_type') || [];
  const dataSourceOptions = getDictItemsFromCache('nk_indicator_dataSource') || [];
  const sourceSystemOptions = getDictItemsFromCache('nk_indicator_sourceSystem') || [];

  const type = computed(() => route.params.type as string);

  const disabled = computed(() => type.value === 'detail');

  const formData = reactive<IndicatorLibraryFormData>({
    coding: null,
    name: '',
    status: '',
    category: null,
    deptIds: [],
    frequency: null,
    type: null,
    indicatorDesc: '',
    calcFormula: '',
    dataCaliber: '',
    inputData: '',
    outputData: '',
    dataSource: null,
    sourceSystem: [],
  });

  const rules = {
    name: [{ required: true, message: t('main.index.请输入') }],
    category: [{ required: true, message: t('main.index.请选择') }],
    deptIds: [{ required: true, message: t('main.index.请选择') }],
    frequency: [{ required: true, message: t('main.index.请选择') }],
    dataSource: [{ required: true, message: t('main.index.请选择') }],
    sourceSystem: [{ required: true, message: t('main.index.请选择') }],
    type: [{ required: true, message: t('main.index.请选择') }],
    indicatorDesc: [{ required: true, message: t('main.index.请输入') }],
    calcFormula: [{ required: true, message: t('main.index.请输入') }],
    dataCaliber: [{ required: true, message: t('main.index.请输入') }],
  };

  const handleDeptChange = () => {
    formRef.value?.validateFields(['deptIds']);
  };

  const id = computed(() => route.params.id as string | undefined);

  onMounted(async () => {
    if ((type.value === 'edit' || type.value === 'detail') && id.value) {
      const detail = await getDetailApi({ id: id.value });
      if (detail) {
        formData.coding = detail.coding ?? '';
        formData.name = detail.name ?? '';
        formData.status = detail.status ?? '';
        formData.category = detail.category ?? '';
        formData.deptIds = detail.deptIds ?? [];
        formData.frequency = detail.frequency ?? '';
        formData.type = detail.type ?? '';
        formData.indicatorDesc = detail.indicatorDesc ?? '';
        formData.calcFormula = detail.calcFormula ?? '';
        formData.dataCaliber = detail.dataCaliber ?? '';
        formData.inputData = detail.inputData ?? '';
        formData.outputData = detail.outputData ?? '';
        formData.dataSource = detail.dataSource ?? '';
        formData.sourceSystem = detail.sourceSystem ?? [];
      }
    }
  });

  async function handleSave() {
    try {
      await validateAndScroll(formRef.value);
      const payload = {
        ...formData,
        id: id.value,
        deptIds: formData.deptIds.join(','),
        sourceSystem: formData.sourceSystem.join(','),
      };
      let res = { code: 500, message: '', result: {} };
      if (type.value === 'edit') {
        res = await editApi(payload);
      } else {
        res = await addApi(payload);
      }
      if (res && res.code === 200) {
        message.success(t('main.index.操作成功'));
        await microHelper.reloadPage('IndicatorLibrary');
        await microHelper.closeAndPush({ name: 'IndicatorLibrary' });
      } else {
        message.error(res?.message || t('main.index.操作失败'));
      }
    } catch {
      return;
    }
  }

  async function handleCancel() {
    if (type.value === 'detail') {
      await microHelper.closeAndPush({ name: 'IndicatorLibrary' });
    } else {
      await microConfirm.confirmClose(true, { name: 'IndicatorLibrary' });
    }
    await microHelper.reloadPage('IndicatorLibrary');
  }
</script>

<style lang="less" scoped>
  .indicator-library-form {
    .form-footer {
      margin-top: 16px;
      text-align: right;
    }
  }
</style>
