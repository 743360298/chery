<!-- 整改验收 -->
<template>
  <div class="rt-step-acceptance">
    <a-form ref="formRef" :model="stepData" layout="vertical">
      <CsCard :title="t('main.rt.复核验证')">
        <div class="sampling-section">
          <a-steps direction="vertical" :current="3" class="sample-info-step" size="small">
            <a-step status="process" style="height: 78px">
              <template #description>
                <a-row :gutter="32">
                  <CsFormItem
                    :span="4"
                    :label="t('main.rt.抽样方式')"
                    :prop="['samplingType']"
                    form-type="radio"
                    :options="samplingSourceOptions"
                    v-model="stepData.samplingType"
                    required
                  />
                  <a-col :span="5" v-if="isAutoSampling">
                    <a-form-item
                      :label="t('main.rt.抽样方案')"
                      :name="['samplingId']"
                      :rules="[{ required: false, message: t('sys.form.请选择'), trigger: 'change' }]"
                    >
                      <SamplingSelect
                        v-if="!disabled"
                        :model-value="stepData.samplingId"
                        :name="selectedSamplingSchemeName"
                        @update:name="
                          (name) => {
                            selectedSamplingSchemeName = name || '';
                            if (!stepData.sampling) {
                              stepData.sampling = {};
                            }
                            stepData.sampling.schemeName = name || '';
                          }
                        "
                        @update:model-value="handleSamplingIdUpdate"
                      />
                      <a-input v-else :value="selectedSamplingSchemeName || ''" readonly disabled :placeholder="t('main.index.请选择')" />
                    </a-form-item>
                  </a-col>
                </a-row>
              </template>
            </a-step>
            <a-step status="process" v-if="!disabled" style="height: 58px">
              <template #description>
                <a-row :gutter="12">
                  <a-col :span="24">
                    <a-button type="link" size="small" style="padding: 0" @click="handleDownloadTemplate">{{
                      t('main.rt.请先点击下载样本模板')
                    }}</a-button>
                  </a-col>
                </a-row>
              </template>
            </a-step>
            <a-step status="process">
              <template #description>
                <div class="step-upload" :class="{ 'step-upload-view': disabled }">
                  <div class="no-hover-effect">
                    {{ t('main.ct.样本总体清单') }}
                    <a-tooltip :title="t('main.ct.请上传样本总体清单后点击抽样按钮')">
                      <QuestionCircleOutlined class="sampling-section-help-icon" />
                    </a-tooltip>
                  </div>
                  <div style="width: 500px" :class="{ 'step-upload-list': !disabled }">
                    <CsUploadBtn
                      ref="samplingUploadRef"
                      :disabled="disabled"
                      :upload-list="samplingFileInfo"
                      @uploads="handleSamplingUploads"
                      :max-count="1"
                      layout="button"
                      show-upload-list
                    >
                      <template #fileList="{ fileList, handleRemove, handlePreview }">
                        <!-- 将文件列表显示在自定义位置 -->
                        <div class="custom-file-list">
                          <div v-if="fileList.length === 0" class="empty-list"> {{ t('main.ct.暂无上传文件') }} </div>
                        </div>
                      </template>
                    </CsUploadBtn>
                    <!--<div style="color: #ed6f6f; margin: 8px 0">{{ t('main.ct.仅支持样本总体清单模板上传,限制100M') }}</div>-->
                  </div>
                  <!--<a-form-item v-if="required" :name="prop" :rules="[{ required: required, message: `${t('sys.form.请上传')}${title}`, trigger: 'change' }]" class="form-item-h0" />-->
                </div>
              </template>
            </a-step>
            <a-step status="process" v-if="!disabled && isAutoSampling">
              <template #description>
                <a-row :gutter="12">
                  <a-col :span="24"
                    ><a-button type="primary" :disabled="disabled" @click="handleStartSampling">{{ t('main.rt.开始抽样') }}</a-button></a-col
                  >
                </a-row></template
              >
            </a-step>
          </a-steps>
          <div class="sampling-section-table">
            <div class="sampling-section-table-header">
              <div class="sampling-section-table-title">{{ t('main.rt.样本清单') }}</div>
              <a-button v-if="isManualSampling && !disabled" type="primary" @click="addSampleRecord">{{ t('main.rt.添加样本') }}</a-button>
            </div>
            <div class="sampling-table-scroll-wrapper">
              <BasicTable
                :can-resize="false"
                :columns="sampleColumns"
                :data-source="paginatedSamplingRecords"
                :pagination="samplingPagination"
                size="small"
                bordered
                :row-key="(record) => record.id ?? record"
                :class="['acceptance-table', { 'sample-table-form-table': isManualSampling && !disabled }]"
              >
                <template #bodyCell="{ column, record, index }">
                  <template v-if="column.key === 'index'">
                    {{ (samplingCurrentPage - 1) * samplingPageSize + index + 1 }}
                  </template>
                  <!-- 手动模式：可编辑 -->
                  <template v-if="isManualSampling && !disabled">
                    <div class="editable-cell" v-if="column.dataIndex === 'theirUnit'">
                      <a-input :value="theirUnitDisplayValue" readonly disabled :placeholder="t('main.index.请输入')" />
                    </div>
                    <div class="editable-cell" v-else-if="column.dataIndex === 'name'">
                      <a-input v-model:value="record.name" :placeholder="t('main.index.请输入')" />
                    </div>
                    <div class="editable-cell" v-else-if="column.dataIndex === 'currency'">
                      <!-- 第一行可以选择币种 -->
                      <a-select
                        v-if="index === 0"
                        v-model:value="record.currency"
                        :placeholder="t('main.index.请选择')"
                        style="width: 100%; text-align: left"
                        @change="handleFirstRowCurrencyChange"
                        allow-clear
                      >
                        <template v-for="item in currencyOptions" :key="item.value">
                          <a-select-option :value="item.label">{{ item.label }}</a-select-option>
                        </template>
                      </a-select>
                      <!-- 其他行禁用，显示第一行的币种 -->
                      <a-input v-else :value="getFirstRowCurrency()" readonly disabled :placeholder="t('main.index.请选择')" />
                    </div>
                    <div class="editable-cell" v-else-if="column.dataIndex === 'maxAmount'">
                      <a-input
                        v-model:value="record.maxAmount"
                        :placeholder="t('main.index.请输入')"
                        @blur="validateAmountRange(record, 'maxAmount')"
                      />
                    </div>
                    <div class="editable-cell" v-else-if="column.dataIndex === 'minAmount'">
                      <a-input
                        v-model:value="record.minAmount"
                        :placeholder="t('main.index.请输入')"
                        @blur="validateAmountRange(record, 'minAmount')"
                      />
                    </div>
                    <div class="editable-cell" v-else-if="column.dataIndex === 'referenceNumber'">
                      <a-input v-model:value="record.referenceNumber" :placeholder="t('main.index.请输入')" />
                    </div>
                    <div class="editable-cell" v-else-if="column.dataIndex === 'explanation'">
                      <a-input v-model:value="record.explanation" :placeholder="t('main.index.请输入')" />
                    </div>
                    <template v-if="column.key === 'action'">
                      <a-button size="small" type="link" danger @click="removeSampleRecord(record)">{{ t('sys.btn.删除') }}</a-button>
                    </template>
                  </template>
                  <!-- 自动模式：只读 -->
                  <!-- <template v-else-if="column.key !== 'index' && column.key !== 'action'">
                    {{ record[column.dataIndex as keyof typeof record] || '--1' }}
                  </template> -->
                </template>
                <template #summary>
                  <a-table-summary fixed>
                    <a-table-summary-row>
                      <a-table-summary-cell :index="0" :col-span="sampleColumns.length + 1">
                        <div style="text-align: left"> {{ t('main.ct.样本总数') }}：{{ samplingRecords.length || 0 }} </div>
                      </a-table-summary-cell>
                    </a-table-summary-row>
                  </a-table-summary>
                </template>
              </BasicTable>
            </div>
          </div>
        </div>
      </CsCard>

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
                <template v-else-if="column.dataIndex === 'obey'">
                  <a-select
                    v-if="!disabled"
                    v-model:value="record.obey"
                    :options="yesNoSelectOptions"
                    placeholder="请选择"
                    style="width: 100%"
                    size="small"
                  />
                  <span v-else>{{ renderYesNo(String(record.obey)) }}</span>
                </template>
                <template v-else-if="column.dataIndex === 'testDoc'">
                  <a-select
                    v-if="!disabled"
                    v-model:value="record.testDoc"
                    :options="yesNoSelectOptions"
                    placeholder="请选择"
                    style="width: 100%"
                    size="small"
                  />
                  <span v-else>{{ renderYesNo(String(record.testDoc)) }}</span>
                </template>
                <template v-else-if="column.dataIndex === 'msg'">
                  <a-input v-if="!disabled" v-model:value="record.msg" :placeholder="t('main.index.请输入')" size="small" />
                  <span v-else>{{ record.msg || '--' }}</span>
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
                :label="stepData.flawIsClose === 1 ? t('main.rt.关闭说明') : t('main.rt.驳回说明')"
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
  /* eslint-disable max-lines */
  import { computed, h, onBeforeUnmount, onMounted, onUpdated, provide, ref, watch } from 'vue';
  import type { WritableComputedRef } from 'vue';
  import { message } from 'ant-design-vue';
  import { useRoute, useRouter } from 'vue-router';
  import CsCard from '@/components/CsCard/index.vue';
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import RtUploadFile from '@/views/rt/management/components/RtUploadFile.vue';
  import { useStepForm } from './useStepForm';
  import { RTFormQueryData } from '../type';
  import { useI18n } from '@/hooks/web/useI18n';
  import OperationRecords from '@/views/rt/management/components/OperationRecords.vue';
  import { samplingImportExcel } from '../api';
  import CsUploadBtn from '@/components/CsForm/CsUploadBtn.vue';
  import SamplingSelect from '@/views/components/sampling/index.vue';
  import { onDownload } from '@/utils/file/download';
  import { getDictItemsFromCache, getTextFromDict } from '@/utils/dict';
  import { QuestionCircleOutlined } from '@ant-design/icons-vue';
  import { BasicTable } from '@/components/Table';
  import type { BasicColumn } from '@/components/Table';
  import { checkNumberFixed6 } from '@/utils/form-validate';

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

  const samplingSourceOptions = [
    { text: t('main.ct.是'), value: 1 },
    { text: t('main.ct.否'), value: 2 },
  ];

  const yesNoOptions = [
    { text: t('main.index.是'), value: 1 },
    { text: t('main.index.否'), value: 2 },
  ];

  // 用于表格的选项（a-select 使用 label/value）
  const yesNoSelectOptions = [
    { label: t('main.index.是'), value: 1 },
    { label: t('main.index.否'), value: 2 },
  ];

  const currencyOptions = getDictItemsFromCache('currency') as RTFormQueryData[];

  // 获取样本所属组织的显示值（按优先级：unitName > companyName > countryName > regionName）
  // 直接从 master 字段获取（master 在接口返回数据的根级别）
  const theirUnitDisplayValue = computed(() => {
    const masterData = (stepData.value as any)?.master || {};

    // 按优先级查找：unitName > companyName > countryName > regionName
    return masterData.unitName || masterData.companyName || masterData.countryName || masterData.regionName || '';
  });

  const renderYesNo = (value?: string | number) => {
    if (value === 1 || value === '1') return t('main.index.是');
    if (value === 2 || value === '2') return t('main.index.否');
    return '--';
  };

  const { stepData: rawStepData, disabled, registerValidator, unregisterValidator, formState } = useStepForm('acceptance');
  const stepData = rawStepData as unknown as WritableComputedRef<AcceptanceStepForm>;

  const formRef = ref();
  provide('ruleFormRef', formRef);
  provide('disabled', disabled);
  const route = useRoute();
  const router = useRouter();

  const normalizeRouteParam = (value: unknown): string | undefined => {
    if (Array.isArray(value)) {
      const first = value[0];
      return typeof first === 'string' ? first : undefined;
    }
    return typeof value === 'string' ? value : undefined;
  };

  const createSampleRecord = (): RtSample => {
    // 获取样本所属组织（按优先级：unitName > companyName > countryName > regionName）
    // 直接从 master 字段获取（master 在接口返回数据的根级别）
    const masterData = (stepData.value as any)?.master || {};
    const theirUnit = masterData.unitName || masterData.companyName || masterData.countryName || masterData.regionName || '';

    // 获取第一行的币种（如果存在）
    const firstRowCurrency = getFirstRowCurrency();

    return {
      theirUnit: theirUnit, // 样本所属组织
      referenceNumber: '', // 样本索引号
      name: '', // 样本名称
      currency: firstRowCurrency, // 币种（自动设置为第一行的币种）
      maxAmount: '', // 最大金额
      minAmount: '', // 最小金额
      explanation: '', // 说明
    };
  };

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

  // 判断是否为自动抽样模式
  const isAutoSampling = computed(() => {
    return stepData.value.samplingType === 1;
  });

  // 判断是否为手动抽样模式
  const isManualSampling = computed(() => {
    return stepData.value.samplingType === 2;
  });

  // 判断缺陷是否关闭（值为1表示"是"）
  const isFlawClosed = computed(() => {
    return stepData.value.flawIsClose === 1;
  });

  // // 判断缺陷是否未关闭（值为2表示"否"）
  // const isFlawNotClosed = computed(() => {
  //   return stepData.value.flawIsClose === 2;
  // });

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

  const paginatedSamplingRecords = computed(() => {
    const records = samplingRecords.value;
    const start = (samplingCurrentPage.value - 1) * samplingPageSize.value;
    const end = start + samplingPageSize.value;
    return records.slice(start, end);
  });

  const samplingPagination = computed(() => ({
    current: samplingCurrentPage.value,
    pageSize: samplingPageSize.value,
    total: samplingRecords.value.length,
    showSizeChanger: true,
    showQuickJumper: true,
    pageSizeOptions: ['10', '20', '50', '100'],
    showTotal: (total) => t('component.table.total', { total }),
    onChange: (page: number) => {
      samplingCurrentPage.value = page;
    },
    onShowSizeChange: (_current: number, size: number) => {
      samplingPageSize.value = size;
      samplingCurrentPage.value = 1;
    },
  }));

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

  // 临时的文件列表，不存储在 stepData 中
  const samplingFileItem = ref<SamplingFileItem>();
  const samplingFileUrl = ref<string>('');
  const originFileObj = ref<any>(null);

  // 处理抽样文件上传完成
  const handleSamplingUploads = async (fileList: any[]) => {
    if (disabled.value) return;

    const uploadCompleted = fileList.every((item) => item.status === 'done');
    if (!uploadCompleted) return;
    // 获取上传完成的文件
    if (fileList.length > 0) {
      originFileObj.value = fileList[0];

      // 存储文件列表到临时变量
      samplingFileItem.value = fileList[0];
      samplingFileUrl.value = fileList[0].response.result.url || '';

      const file = fileList[fileList.length - 1];
      // 从响应中获取文件ID（attachmentId）
      // 根据 CsUploadBtn 的实现，文件ID在 response.result.url 中
      const response = file.response as any;
      if (response?.result?.url) {
        stepData.value.samplingFileName = response?.result.name;
        stepData.value.samplingFile = response?.result.url;
      } else if (file.url) {
        // 如果已经有 url，直接使用
        stepData.value.samplingFile = file.url;
      }
    } else {
      // 如果文件列表为空，清空 samplingFile 和临时文件列表
      samplingFileItem.value = undefined;
      samplingFileUrl.value = '';
      stepData.value.samplingFile = '';
      stepData.value.samplingFileName = '';
      originFileObj.value = null;
    }
  };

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

  // 获取第一行的币种值
  const getFirstRowCurrency = (): string => {
    if (samplingRecords.value.length > 0) {
      return samplingRecords.value[0].currency || '';
    }
    return '';
  };

  // 处理第一行币种变化，自动更新其他行
  const handleFirstRowCurrencyChange = (newCurrency: string) => {
    if (samplingRecords.value.length > 1) {
      // 更新除第一行外的所有行的币种
      samplingRecords.value.forEach((record, index) => {
        if (index > 0) {
          record.currency = newCurrency;
        }
      });
    }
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

  // 验证金额关系：最小金额不能大于最大金额，最大金额不能小于最小金额
  const validateAmountRange = (record: RtSample, field: 'minAmount' | 'maxAmount') => {
    const minAmount = record.minAmount?.trim();
    const maxAmount = record.maxAmount?.trim();

    // 数字格式验证（最多6位小数）
    const numberRegex = /^(\d+\.\d{1,6}|\d+)$/;

    if (minAmount && !numberRegex.test(minAmount)) {
      message.warning(t('main.rt.最小金额必须是数字且最多保留6位小数'));
      record.minAmount = '';
      return;
    }

    if (maxAmount && !numberRegex.test(maxAmount)) {
      message.warning(t('main.rt.最大金额必须是数字且最多保留6位小数'));
      record.maxAmount = '';
      return;
    }

    // 如果两个字段都为空，不需要验证
    if (!minAmount && !maxAmount) {
      return;
    }

    // 转换为数字进行比较
    const minNum = minAmount ? parseFloat(minAmount) : null;
    const maxNum = maxAmount ? parseFloat(maxAmount) : null;

    // 如果转换失败（不是有效数字），不进行验证（让用户继续输入）
    if (minAmount && (minNum === null || Number.isNaN(minNum))) {
      return;
    }
    if (maxAmount && (maxNum === null || Number.isNaN(maxNum))) {
      return;
    }

    // 如果两个值都存在，进行验证
    if (minNum !== null && maxNum !== null) {
      if (minNum > maxNum) {
        if (field === 'minAmount') {
          message.warning(t('main.rt.最小金额不能大于最大金额'));
          record.minAmount = '';
        } else {
          message.warning(t('main.rt.最大金额不能小于最小金额'));
          record.maxAmount = '';
        }
      }
    }
  };

  const addSampleRecord = () => {
    if (disabled.value) return;
    samplingRecords.value = [...samplingRecords.value, createSampleRecord()];
  };

  const removeSampleRecord = (record: RtSample) => {
    if (disabled.value) return;
    const allRecords = samplingRecords.value;
    const recordIndex = allRecords.findIndex((item) => {
      // 如果有id，使用id匹配
      if (record.id !== undefined && item.id !== undefined) {
        return item.id === record.id;
      }
      // 如果没有id，使用对象引用匹配（对于临时创建的记录）
      return item === record;
    });
    if (recordIndex !== -1) {
      samplingRecords.value = allRecords.filter((_, index) => index !== recordIndex);
      // 如果删除后当前页没有数据了，且不是第一页，则跳转到上一页
      const totalPages = Math.ceil(samplingRecords.value.length / samplingPageSize.value);
      if (samplingCurrentPage.value > totalPages && totalPages > 0) {
        samplingCurrentPage.value = totalPages;
      }
    }
  };

  const handleStartSampling = async () => {
    if (disabled.value) return;
    await handleImportSampling();
  };

  const handleImportSampling = async () => {
    if (disabled.value) return;

    // 获取上传的文件列表
    const fileList = samplingUploadRef.value?.fileList || [];
    if (fileList.length === 0) {
      message.error(t('main.rt.请先上传抽样文件'));
      return;
    }

    // 检查是否选择了抽样方案
    if (!stepData.value.samplingId) {
      message.error(t('main.rt.请先选择抽样方案'));
      return;
    }
    if (!originFileObj.value?.originFileObj) {
      message.info(t('main.ct.请重新上传文件'));
      return;
    }
    // 创建 FormData
    const formData = new FormData();
    formData.append('file', originFileObj.value.originFileObj);

    // 准备参数
    // 获取样本所属组织（按优先级：unitName > companyName > countryName > regionName）
    // 直接从 master 字段获取（master 在接口返回数据的根级别）
    // const masterData = (stepData.value as any)?.master || {};
    // const unitNames = [masterData.unitName, masterData.companyName, masterData.countryName, masterData.regionName].filter(Boolean); // 过滤掉空值
    const unitNamesData = [theirUnitDisplayValue.value];
    const params = {
      samplingId: stepData.value.samplingId,
      unitNames: unitNamesData,
      // 如果有其他需要的参数，可以在这里添加
    };

    // 将参数添加到 FormData
    const paramBlob = new Blob([JSON.stringify(params)], {
      type: 'application/json',
    });
    formData.append('param', paramBlob, 'param.json');
    formData.append('parseParams', JSON.stringify(params));

    // 设置请求头
    const headers = {
      'Content-Type': 'multipart/form-data',
    };

    try {
      const res = await samplingImportExcel(formData, headers);
      // 将接口返回的样本列表赋值给 samplingRecords
      if (res && Array.isArray(res)) {
        samplingRecords.value = res;
        message.success(t('main.rt.抽样样本导入成功'));
      } else {
        message.warning(t('main.rt.未获取到样本数据'));
      }
    } catch (error) {
      message.error(t('main.rt.抽样样本导入失败'));
    }
  };

  // 样本信息模板URL
  const sampleUrl = ref('');

  const handleDownloadTemplate = () => {
    if (sampleUrl.value) {
      onDownload(sampleUrl.value, `${t('main.rt.总体样本清单')}.xlsx`);
    } else {
      message.warning(t('main.rt.模板URL未配置请稍后再试'));
    }
  };

  const handleViewApproval = () => {
    router.push({
      name: 'RTReview',
      query: { id: route.params.id, tab: t('main.rt.验收记录') },
    });
  };

  const handleSamplingIdUpdate = (id: string) => {
    stepData.value.samplingId = id ? id : undefined;
  };

  // 抽样方案名称（用于回显）
  const selectedSamplingSchemeName = ref<string>('');

  // 抽样方案ID（字符串类型，用于 SamplingSelect 组件）
  const samplingIdString = computed({
    get: () => (stepData.value.samplingId ? String(stepData.value.samplingId) : ''),
    set: (value: string | undefined | null) => {
      stepData.value.samplingId = value ? value : undefined;
    },
  });

  const sampleColumns = computed<BasicColumn[]>(() => {
    const baseColumns: BasicColumn[] = [
      { title: t('main.rt.样本所属组织'), dataIndex: 'theirUnit', key: 'theirUnit', width: 120, ellipsis: { showTitle: true } },
      { title: t('main.rt.样本名称'), dataIndex: 'name', key: 'name', width: 120, ellipsis: { showTitle: true } },
      { title: t('main.rt.样本索引号'), dataIndex: 'referenceNumber', key: 'referenceNumber', width: 100, ellipsis: { showTitle: true } },
      { title: t('main.rt.币种'), dataIndex: 'currency', key: 'currency', width: 120, ellipsis: { showTitle: true } },
      { title: t('main.rt.最大金额'), dataIndex: 'maxAmount', key: 'maxAmount', width: 140, ellipsis: { showTitle: true } },
      { title: t('main.rt.最小金额'), dataIndex: 'minAmount', key: 'minAmount', width: 140, ellipsis: { showTitle: true } },
      { title: t('main.rt.说明'), dataIndex: 'explanation', key: 'explanation', width: 200, ellipsis: { showTitle: true } },
    ];
    // 手动模式下显示操作列
    if (isManualSampling.value && !disabled.value) {
      baseColumns.push({ title: t('main.rt.操作'), key: 'action', width: 90, align: 'center' });
    }
    return baseColumns;
  });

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

  const validationColumns = computed<BasicColumn[]>(() => [
    {
      title: t('main.rt.控制点编号'),
      dataIndex: 'controlPointCode',
      key: 'controlPointCode',
      width: 200,
    },
    { title: t('main.rt.控制点名称'), dataIndex: 'controlPointName', key: 'controlPointName', width: 150, ellipsis: { showTitle: true } },
    {
      title: t('main.rt.业务领域'),
      dataIndex: 'businessDomain',
      key: 'businessDomain',
      width: 140,
      ellipsis: { showTitle: true },
    },
    { title: t('main.rt.流程名称'), dataIndex: 'processName', key: 'processName', width: 160, ellipsis: { showTitle: true } },
    { title: t('main.rt.内控测试程序'), dataIndex: 'internalTestProcedure', key: 'internalTestProcedure', width: 150, ellipsis: { showTitle: true } },
    { title: t('main.rt.内控测试文档说明'), dataIndex: 'internalControlDesc', key: 'internalControlDesc', width: 200 },
    { title: t('main.rt.是否遵从'), dataIndex: 'obey', key: 'obey', width: 120, align: 'center', ellipsis: { showTitle: true } },
    { title: t('main.rt.是否有内控测试文档'), dataIndex: 'testDoc', key: 'testDoc', width: 180, align: 'center', ellipsis: { showTitle: true } },
    { title: t('main.rt.备注'), dataIndex: 'msg', key: 'msg', width: 200, ellipsis: { showTitle: true } },
  ]);

  const samplingFileInfo = computed(() => {
    if (stepData.value.samplingFile) {
      return [
        {
          uid: stepData.value.samplingFile,
          name: stepData.value.samplingFileName,
          status: 'done',
          url: stepData.value.samplingFile,
        },
      ];
    }
    return [];
  });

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

<style lang="less">
  .rt-step-acceptance {
    min-height: 320px;
  }

  .acceptance-table {
    margin-top: 12px;
  }

  .sampling-section {
    position: relative;
  }

  .sampling-section-tip {
    position: relative;
    display: flex;
    align-items: center;
    padding: 12px 0px;
    padding-right: 216px;
    border: 1px dashed var(--ant-color-border);
    border-radius: 4px;
  }

  .sampling-section-tip-left {
    display: flex;
    justify-content: space-between;
    width: 270px;
  }

  .sampling-section-tip-right {
    position: absolute;
    right: 16px;
    top: 28px;
    transform: translateY(-50%);
    display: flex;
    justify-content: flex-end;
  }

  .sampling-section-tip-label {
    font-weight: 500;
    color: var(--ant-color-text);
  }

  // .sampling-section-help-icon {
  //   color: var(--ant-color-text-secondary);
  //   cursor: help;
  //   font-size: 14px;
  // }

  .sampling-section-actions {
    display: flex;
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }

  .sampling-section-upload-tip {
    font-size: 12px;
    color: var(--ant-color-text-secondary);
  }

  .sampling-section-table {
    margin-top: 20px;
    background-color: #fff;
    border: 1px solid var(--ant-color-border);
    border-radius: 4px;
    padding: 12px;
  }

  .sampling-section-table-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    min-height: 32px;
  }

  .sampling-section-table-title {
    font-weight: 600;
    color: var(--ant-color-text);
  }

  .sampling-table-scroll-wrapper {
    overflow-x: auto;
    overflow-y: visible;
    width: 100%;

    &::-webkit-scrollbar {
      height: 8px;
    }

    &::-webkit-scrollbar-track {
      background: #f5f5f5;
      border-radius: 4px;
    }

    &::-webkit-scrollbar-thumb {
      background: #d9d9d9;
      border-radius: 4px;

      &:hover {
        background: #bfbfbf;
      }
    }
  }

  .validation-section-form {
    margin-top: 24px;
    padding: 16px;
    border: 1px solid var(--ant-color-border);
    border-radius: 4px;
    background-color: #fff;
  }

  .validation-table-scroll-wrapper {
    overflow-x: auto;
    overflow-y: visible;
    width: 100%;

    &::-webkit-scrollbar {
      height: 8px;
    }

    &::-webkit-scrollbar-track {
      background: #f5f5f5;
      border-radius: 4px;
    }

    &::-webkit-scrollbar-thumb {
      background: #d9d9d9;
      border-radius: 4px;

      &:hover {
        background: #bfbfbf;
      }
    }
  }

  .validation-table :deep(.is-selected) {
    background-color: #e6f4ff !important;
  }

  .sample-table-form-table {
    :deep(.ant-table-row) {
      .ant-table-cell {
        padding: 5px 10px !important;
        vertical-align: middle;
      }

      .editable-cell {
        display: flex;
        align-items: center;
        min-height: 32px;
        padding: 0 !important;
      }
    }
  }

  .step-upload {
    display: flex;
  }
  .step-upload-view {
    display: block;
    .ant-upload-wrapper {
      display: flex;
    }
  }
  .no-hover-effect {
    pointer-events: none;
    cursor: default;
    color: @text-color-call-out;
    padding-right: 10px;
    user-select: text; /* 保持文本可选择 */
  }
  .sampling-section-help-icon {
    color: var(--ant-color-text-secondary);
    cursor: pointer;
    pointer-events: auto;
    font-size: 14px;
  }
  .step-upload-list {
    .ant-upload-list-text {
      margin-left: -110px !important;
      .ant-upload-list-item.ant-upload-list-item-done {
        margin-top: 0;
      }
    }
  }
  .custom-file-list {
    pointer-events: none;
    color: @text-color-call-out;
    margin-left: -110px;
  }
  // .ant-upload-list-item-container.ant-motion-collapse {
  //   border: 1px solid red !important;
  // }
</style>
