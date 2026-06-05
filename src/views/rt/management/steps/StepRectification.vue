<!-- 整改验收 -->
<template>
  <div class="rt-step-acceptance">
    <a-form ref="formRef" :model="stepData" layout="vertical">
      <CsCard :title="t('main.rt.验证结果')">
        <div class="validation-section">
          <div class="validation-table-scroll-wrapper">
            <BasicTable
              :can-resize="false"
              bordered
              size="small"
              row-key="__rowKey"
              :pagination="validationPagination"
              :columns="validationColumns"
              :data-source="paginatedValidationItems"
              :row-class-name="validationRowClassName"
              @row-click="handleValidationRowClick"
              class="acceptance-table validation-table"
            >
              <template #bodyCell="{ column, record, index }">
                <template v-if="column.key === 'index'">
                  {{ (validationCurrentPage - 1) * validationPageSize + index + 1 }}
                </template>
                <template v-else-if="column.dataIndex === 'controlPointCode'">
                  <Tooltip :title="record.controlPointCode">
                    <a @click="handleControlPointClick(record.kcpMaintenanceId)">{{ record.controlPointCode }}</a>
                  </Tooltip>
                </template>
                <template v-else-if="column.dataIndex === 'businessDomain'">
                  {{ getTextFromDict(record.businessDomain || '', 'business_domain') || '--' }}
                </template>
                <template v-if="column.key === 'testStatus'">
                  <span class="red-text" :class="{ 'green-text': record.obey !== null }">{{
                    record.obey !== null ? t('main.ct.已完成') : t('main.ct.待执行')
                  }}</span>
                </template>
                <template v-else-if="column.dataIndex === 'obey'">
                  <!--<a-select-->
                  <!--  v-if="!disabled"-->
                  <!--  v-model:value="record.obey"-->
                  <!--  :options="yesNoSelectOptions"-->
                  <!--  placeholder="请选择"-->
                  <!--  style="width: 100%"-->
                  <!--  size="small"-->
                  <!--/>-->
                  <span>{{ renderYesNo(String(record.obey)) }}</span>
                </template>
                <template v-else-if="column.dataIndex === 'testDoc'">
                  <!--<a-select-->
                  <!--  v-if="!disabled"-->
                  <!--  v-model:value="record.testDoc"-->
                  <!--  :options="yesNoSelectOptions"-->
                  <!--  placeholder="请选择"-->
                  <!--  style="width: 100%"-->
                  <!--  size="small"-->
                  <!--/>-->
                  <span>{{ renderYesNo(String(record.testDoc)) }}</span>
                </template>
                <template v-else-if="column.dataIndex === 'msg'">
                  <a-input v-if="!disabled" v-model:value="record.msg" :placeholder="t('main.index.请输入')" size="small" />
                  <span v-else>{{ record.msg || '--' }}</span>
                </template>
                <template v-if="column.key === 'operation'">
                  <a-button size="small" v-if="!disabled" type="link" @click="execute(record, 'edit')">{{ t('main.ct.执行测试') }}</a-button>
                  <a-button size="small" v-else type="link" @click="execute(record, 'detail')">{{ t('main.ct.查看测试') }}</a-button>
                </template>
              </template>
            </BasicTable>
          </div>

          <div class="validation-section-form">
            <a-row :gutter="24">
              <CsFormItem
                :span="3"
                :label="t('main.rt.缺陷是否关闭')"
                :prop="['flawIsClose']"
                form-type="radio"
                :options="yesNoOptions"
                v-model="stepData.flawIsClose"
                required
                :disabled-item="disabled"
              />
              <CsFormItem
                v-if="isFlawClosed"
                :span="3"
                :label="t('main.rt.实际关闭日期')"
                :prop="['flawPracticalCloseTime']"
                form-type="datePicker"
                value-format="YYYY-MM-DD"
                v-model="stepData.flawPracticalCloseTime"
                required
                :disabled-item="disabled"
              />
              <CsFormItem
                v-if="isFlawClosed"
                :span="3"
                :label="t('main.rt.币种')"
                :prop="['currency']"
                form-type="select"
                v-model="stepData.currency"
                code="currency"
                :disabled-item="disabled"
              />
              <CsFormItem
                v-if="isFlawClosed && stepData.currency"
                :span="3"
                :label="t('main.rt.风险挽损金额（万元）')"
                :prop="['reduceLossesMoney']"
                form-type="input"
                v-model="stepData.reduceLossesMoney"
                :maxlength="20"
                required
                :rules="priceRules"
                :disabled-item="disabled"
              />
            </a-row>
            <!-- <a-row v-if="isFlawNotClosed" :gutter="24" class="mt-[16px]"> -->
            <a-row :gutter="24" class="mt-[16px]">
              <CsFormItem
                :span="1"
                :label="stepData.flawIsClose == 1 ? t('main.rt.关闭说明') : t('main.rt.驳回说明')"
                :prop="['msg']"
                form-type="textarea"
                :rows="4"
                v-model="stepData.msg"
                :maxlength="2000"
                :disabled-item="disabled"
              />
            </a-row>
          </div>
        </div>
      </CsCard>

      <RtUploadFile
        class="mt-[16px]"
        :title="t('main.rt.附件信息')"
        v-model="stepData.baseFiles"
        :disabled="disabled"
        :margin-bottom="16"
        stage="整改验收"
      />

      <OperationRecords :operation-records="stepData.operationRecords ?? []" />
    </a-form>
  </div>
</template>

<script lang="ts" setup>
  /* eslint-disable */
  import { computed, h, onBeforeUnmount, onMounted, onUpdated, provide, ref, watch } from 'vue';
  import type { WritableComputedRef } from 'vue';
  import { message } from 'ant-design-vue';
  import { useRoute, useRouter } from 'vue-router';
  import CsCard from '@/components/CsCard/index.vue';
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import { useStepForm } from './useStepForm';
  import { useI18n } from '@/hooks/web/useI18n';
  import CsUploadBtn from '@/components/CsForm/CsUploadBtn.vue';
  import { getDictItemsFromCache, getTextFromDict } from '@/utils/dict';
  import { BasicTable } from '@/components/Table';
  import type { BasicColumn } from '@/components/Table';
  import { checkNumberFixed6 } from '@/utils/form-validate';
  import microHelper from '@/utils/microHelper';
  import OperationRecords from '@/views/rt/management/components/OperationRecords.vue';
  import RtUploadFile from '@/views/rt/management/components/RtUploadFile.vue';

  const { t } = useI18n();

  // rtSamples 样本信息
  interface RtSample {
    id?: number;
    rtCheckId?: number;
    theirUnit: string; // 样本所属组织
    referenceNumber: string; // 样本索引号
    name: string; // 样本名称
    currency: string; // 币种
    maxAmount: string; // 最大金额
    minAmount: string; // 最小金额
    explanation: string; // 说明
    createBy?: string;
    createTime?: string;
    updateBy?: string;
    updateTime?: string;
    sysOrgCode?: string;
    delFlag?: number;
  }

  // checkGetKcpInfoResults KCP打分信息
  interface CheckGetKcpInfoResult {
    rtKcpInfoId?: number; // 对应计划KCP的id
    controlPointCode: string; // 控制点编号
    controlPointName: string; // 控制点名称
    businessDomain: string; // 业务领域
    processName: string; // 流程名称
    docIdList?: string; // 关联文档ID列表
    internalControlDesc?: string; // 内控测试文档说明
    obey?: number; // 是否遵从1是2否
    testDoc?: number; // 是否有内控测试文档,1是2否
    msg?: string; // 备注
    __rowKey?: string | number; // 用于表格行key
  }

  // baseFiles 附件信息
  interface BaseFile {
    id?: number;
    fileSize?: string;
    attachmentId: string;
    attachmentName: string;
    uploadDepartment?: string;
    owner?: string;
    ownerType?: string;
    stage?: string;
    createBy?: string;
    createTime?: string;
    updateBy?: string;
    updateTime?: string;
    sysOrgCode?: string;
    delFlag?: number;
  }

  interface OperationRecord {
    id: number | string;
    stage: string;
    operator: string;
    department: string;
    action: string;
    time: string;
  }

  // 抽样文件列表项
  interface SamplingFileItem {
    uid?: string | number;
    name?: string;
    status?: string;
    url?: string;
    response?: {
      result?: {
        url?: string;
        name?: string;
      };
    };
    [key: string]: any;
  }

  interface AcceptanceStepForm {
    id?: number; // 用于保存或者提交的id
    rtMasterId?: number; // rt主表id
    samplingType?: number; // 抽样方式 1自动,2手动
    samplingId?: string; // 抽样方案id
    samplingFile?: string; // 抽样文件ID
    samplingFileName?: string; // 抽样文件名
    flawIsClose?: number; // 是否关闭缺陷,1是2否
    flawPracticalCloseTime?: string; // 实际关闭日期
    currency?: string; // 币种
    reduceLossesMoney?: string; // 风险挽损金额
    msg?: string; // 关闭说明/驳回说明
    baseFiles?: BaseFile[]; // 附件信息
    checkGetKcpInfoResults?: CheckGetKcpInfoResult[]; // KCP打分信息
    rtSamples?: RtSample[]; // 样本信息
    operationRecords?: OperationRecord[]; // 操作记录
    history?: boolean; // 是否历史记录
    sampling?: {
      schemeName?: string; // 抽样方案名称
      id?: string; // 抽样方案id
    }; // 抽样方案名称
  }

  const yesNoOptions = [
    { text: t('main.ct.是'), value: '1' },
    { text: t('main.ct.否'), value: '2' },
  ];

  // 用于表格的选项（a-select 使用 label/value）
  const yesNoSelectOptions = [
    { label: t('main.ct.是'), value: 1 },
    { label: t('main.ct.否'), value: 2 },
  ];
  const renderYesNo = (value?: string | number) => {
    if (value === 1 || value === '1') return t('main.ct.是');
    if (value === 2 || value === '2') return t('main.ct.否');
    return '--';
  };

  const { stepData: rawStepData, disabled, registerValidator, unregisterValidator, formState } = useStepForm('acceptance');
  const stepData = rawStepData as unknown as WritableComputedRef<AcceptanceStepForm>;

  const formRef = ref();
  provide('ruleFormRef', formRef);
  provide('disabled', disabled);
  const route = useRoute();
  const router = useRouter();

  const createStepDefaults = (): AcceptanceStepForm => ({
    samplingType: 1, // 抽样方式：1自动,2手动
    samplingId: undefined, // 抽样方案id
    samplingFile: '', // 抽样文件ID
    samplingFileName: '', // 抽样文件名
    flawIsClose: 1, // 是否关闭缺陷,1是2否
    flawPracticalCloseTime: '', // 实际关闭日期
    currency: '', // 币种
    reduceLossesMoney: '', // 风险挽损金额
    msg: '', // 关闭说明/驳回说明
    baseFiles: [], // 附件信息
    checkGetKcpInfoResults: [], // KCP打分信息
    rtSamples: [], // 样本信息
    operationRecords: [], // 操作记录
    history: false, // 是否历史记录
  });

  const ensureDefaults = () => {
    const current = stepData.value;
    if (!current || typeof current !== 'object') {
      stepData.value = createStepDefaults();
      return;
    }

    const defaults = createStepDefaults();

    // 合并默认值和当前值
    stepData.value = {
      ...defaults,
      ...current,
    };

    // 确保数组字段存在
    if (!Array.isArray(stepData.value.rtSamples)) {
      stepData.value.rtSamples = [];
    }
    if (!Array.isArray(stepData.value.checkGetKcpInfoResults)) {
      stepData.value.checkGetKcpInfoResults = [];
    }
    if (!Array.isArray(stepData.value.baseFiles)) {
      stepData.value.baseFiles = [];
    }
    if (!Array.isArray(stepData.value.operationRecords)) {
      stepData.value.operationRecords = [];
    }
    if (!stepData.value.history) {
      stepData.value.history = false;
    }

    // 为 checkGetKcpInfoResults 添加 __rowKey
    stepData.value.checkGetKcpInfoResults = stepData.value.checkGetKcpInfoResults.map((item, index) => ({
      ...item,
      __rowKey: item.__rowKey ?? item.rtKcpInfoId ?? `kcp-${index}`,
    }));
  };

  ensureDefaults();

  // 标记是否已完成初始化（避免在数据加载时触发清空逻辑）
  const isInitialized = ref(false);

  // 判断缺陷是否关闭（值为1表示"是"）
  const isFlawClosed = computed(() => {
    return stepData.value.flawIsClose == 1;
  });

  const samplingRecords = computed<RtSample[]>({
    get: () => stepData.value.rtSamples ?? [],
    set: (records) => {
      // 强制触发 stepData 的 setter，确保父组件能感知到变化
      stepData.value = {
        ...stepData.value,
        rtSamples: records,
      };
    },
  });

  // 样本清单分页
  const samplingCurrentPage = ref(1);
  const samplingPageSize = ref(10);

  // 监听抽样方式变化，清空表格数据
  // 只有在初始化完成后，用户手动切换抽样方式时才清空数据
  watch(
    () => stepData.value.samplingType,
    (newType, oldType) => {
      // 如果还未初始化完成，不执行清空逻辑（避免在数据加载时误触发）
      if (!isInitialized.value) {
        return;
      }

      // 当抽样方式从1变为2或从2变为1时，清空表格数据
      if (oldType !== undefined && newType !== oldType && (newType === 1 || newType === 2)) {
        samplingRecords.value = [];
        // 重置分页状态到第一页
        samplingCurrentPage.value = 1;
        // 同时清空抽样方案和文件
        if (newType === 2) {
          stepData.value.samplingId = undefined;
          selectedSamplingSchemeName.value = '';
          stepData.value.samplingFile = '';
          // 清空上传组件的文件列表
          if (samplingUploadRef.value) {
            samplingUploadRef.value.setUploadList?.([]);
          }
        }
      }
    }
  );

  const samplingUploadRef = ref<InstanceType<typeof CsUploadBtn>>();

  const validationItems = computed<CheckGetKcpInfoResult[]>({
    get: () => stepData.value.checkGetKcpInfoResults ?? [],
    set: (items) => {
      stepData.value.checkGetKcpInfoResults = items.map((item, index) => ({
        ...item,
        __rowKey: item.__rowKey ?? item.rtKcpInfoId ?? `kcp-${index}`,
      }));
    },
  });

  // 验证结果表格分页配置
  const validationCurrentPage = ref(1);
  const validationPageSize = ref(10);

  // 分页后的数据
  const paginatedValidationItems = computed(() => {
    const start = (validationCurrentPage.value - 1) * validationPageSize.value;
    const end = start + validationPageSize.value;
    return validationItems.value.slice(start, end);
  });

  // 分页配置
  const validationPagination = computed(() => ({
    current: validationCurrentPage.value,
    pageSize: validationPageSize.value,
    total: validationItems.value.length,
    showSizeChanger: true,
    showQuickJumper: true,
    pageSizeOptions: ['10', '20', '50', '100'],
    showTotal: (total) => t('component.table.total', { total }),
    onChange: (page: number) => {
      validationCurrentPage.value = page;
    },
    onShowSizeChange: (_current: number, size: number) => {
      validationPageSize.value = size;
      validationCurrentPage.value = 1;
    },
  }));

  const selectedValidationId = ref<string | number | null>(null);

  watch(
    validationItems,
    (items) => {
      if (!items.length) {
        selectedValidationId.value = null;
        return;
      }
      const exists = items.some((item) => (item.rtKcpInfoId ?? item.__rowKey) === selectedValidationId.value);
      if (!exists) {
        const first = items[0];
        selectedValidationId.value = first.rtKcpInfoId ?? first.__rowKey ?? 0;
      }
    },
    { immediate: true, deep: true }
  );

  const handleValidationRowClick = (record: CheckGetKcpInfoResult) => {
    selectedValidationId.value = record.rtKcpInfoId ?? record.__rowKey ?? null;
  };

  const validationRowClassName = ({ record }: { record?: CheckGetKcpInfoResult } = {}) => {
    if (!record) return '';
    const target = record.rtKcpInfoId ?? record.__rowKey;
    return target === selectedValidationId.value ? 'is-selected' : '';
  };

  // 监听第一行币种变化，自动同步到其他行
  watch(
    () => (samplingRecords.value.length > 0 ? samplingRecords.value[0].currency : ''),
    (newCurrency) => {
      if (samplingRecords.value.length > 1 && newCurrency) {
        // 更新除第一行外的所有行的币种
        samplingRecords.value.forEach((record, index) => {
          if (index > 0) {
            record.currency = newCurrency;
          }
        });
      }
    }
  );

  // 样本信息模板URL
  const sampleUrl = ref('');

  // 抽样方案名称（用于回显）
  const selectedSamplingSchemeName = ref<string>('');

  // 跳转到 KCP 详情页
  const handleControlPointClick = (controlPointCode: string) => {
    if (!controlPointCode) return;
    router.push({
      name: 'KCPForm',
      params: { type: 'detail', id: controlPointCode },
      query: { tab: `${t('main.index.KCP管理')}-${t('main.index.查看')}` },
    });
  };

  const priceRules = computed(() => [
    {
      validator: checkNumberFixed6,
      message: t('sys.validator.请输入正确金额，最多保留六位小数'),
      trigger: 'blur',
    },
  ]);
  const validationColumns = computed<BasicColumn[]>(() => {
    // 基础列定义
    const baseColumns: BasicColumn[] = [
      {
        title: t('main.rt.控制点编号'),
        dataIndex: 'controlPointCode',
        key: 'controlPointCode',
        width: 200,
      },
      {
        title: t('main.rt.控制点名称'),
        dataIndex: 'controlPointName',
        key: 'controlPointName',
        width: 150,
        ellipsis: { showTitle: true },
      },
      { title: t('main.ct.测试状态'), dataIndex: 'testStatus', key: 'testStatus', width: 150, ellipsis: true, resizable: true },
      {
        title: t('main.rt.业务领域'),
        dataIndex: 'businessDomain',
        key: 'businessDomain',
        width: 140,
        ellipsis: { showTitle: true },
      },
      {
        title: t('main.rt.流程名称'),
        dataIndex: 'processName',
        key: 'processName',
        width: 160,
        ellipsis: { showTitle: true },
      },
      {
        title: t('main.rt.内控测试程序'),
        dataIndex: 'internalTestProcedure',
        key: 'internalTestProcedure',
        width: 150,
        ellipsis: { showTitle: true },
      },
      {
        title: t('main.rt.内控测试文档说明'),
        dataIndex: 'internalControlDesc',
        key: 'internalControlDesc',
        width: 200,
      },
      {
        title: t('main.rt.是否遵从'),
        dataIndex: 'obey',
        key: 'obey',
        width: 120,
        align: 'center',
        ellipsis: { showTitle: true },
      },
      {
        title: t('main.rt.是否有内控测试文档'),
        dataIndex: 'testDoc',
        key: 'testDoc',
        width: 180,
        align: 'center',
        ellipsis: { showTitle: true },
      },
      // {
      //   title: t('main.rt.备注'),
      //   dataIndex: 'msg',
      //   key: 'msg',
      //   width: 200,
      //   ellipsis: { showTitle: true },
      // },
      {
        title: t('main.ct.操作'),
        key: 'operation',
        width: 110,
        fixed: 'right',
        align: 'center',
        resizable: true,
      },
    ];

    // 返回最终列配置
    return baseColumns;
  });

  /***
   * 执行测试
   */
  const execute = async (item, type) => {
    const entity = {
      unitCode: stepData.value.master.unitCode,
      createBy: stepData.value.master.createBy,
      name: stepData.value.master.name,
      id: route.params.id,
    };
    microHelper.forcePush({
      name: 'RTExecuteTestsForm',
      params: { type: type, id: stepData.value.id, kcpId: item.rtKcpInfoId },
      query: { entity: encodeURIComponent(JSON.stringify(entity)), tab: `${stepData.value.master.name}-${t('main.ct.执行测试')}` },
    });
  };

  onMounted(async () => {
    registerValidator?.('acceptance', async () => {
      if (!formRef.value) return true;
      await formRef.value.validate();

      // 验证结果表格必填项校验
      const validationItemsList = validationItems.value;
      if (validationItemsList.length > 0) {
        for (const [index, item] of validationItemsList.entries()) {
          if (item.obey === undefined || item.obey === null) {
            message.error(`${t('main.rt.是否遵从为必填项')},${t('main.rt.第')}${index + 1}${t('main.rt.行')}`);
            return false;
          }
          if (item.testDoc === undefined || item.testDoc === null) {
            message.error(`${t('main.rt.是否有内控测试文档为必填项')},${t('main.rt.第')}${index + 1}${t('main.rt.行')}`);
            return false;
          }
        }
      }

      return true;
    });

    // 延迟标记初始化完成，确保接口数据已经加载完成
    // 使用 setTimeout 确保在数据加载完成后再标记为已初始化
    setTimeout(() => {
      isInitialized.value = true;
    }, 500);

    // 获取样本模板URL
    const ctSampleInfo = getDictItemsFromCache('ct_sample');
    if (ctSampleInfo && ctSampleInfo.length > 0) {
      sampleUrl.value = ctSampleInfo?.find((item) => item.value === 'url')?.label;
    }
  });

  watch(
    () => stepData.value.sampling,
    (newVal) => {
      if (newVal) {
        selectedSamplingSchemeName.value = newVal.schemeName || '';
      }
    },
    { immediate: true }
  );
  watch(
    () => stepData.value.samplingType,
    (newVal) => {
      if (!newVal) {
        stepData.value.samplingType = 1;
      }
    },
    {
      immediate: true, // 初始化时触发
    }
  );

  onBeforeUnmount(() => {
    unregisterValidator?.('acceptance');
  });

  defineExpose({ stepData });
</script>

<style scoped>
  .red-text {
    color: red;
  }
  .green-text {
    color: green;
  }
</style>
