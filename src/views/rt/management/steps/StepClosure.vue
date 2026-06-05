<!-- 整改结束 -->
<template>
  <div class="rt-step-closure">
    <a-form ref="formRef" :model="stepData" layout="vertical" :disabled="disabled">
      <!-- <CsCard :title="t('main.rt.基本信息')">
        <a-row :gutter="24">
          <CsFormItem :span="3" :label="t('main.rt.缺陷编码')" :prop="['basicInfo', 'rtCode']" v-model="stepData.basicInfo.rtCode" disabled-item />
          <CsFormItem :span="3" :label="t('main.rt.缺陷名称')" :prop="['basicInfo', 'rtName']" v-model="stepData.basicInfo.rtName" disabled-item />
          <CsFormItem
            :span="3"
            :label="t('main.rt.大区/地区部')"
            :prop="['basicInfo', 'regionName']"
            v-model="stepData.basicInfo.regionName"
            disabled-item
          />
          <CsFormItem
            :span="3"
            :label="t('main.rt.国家')"
            :prop="['basicInfo', 'countryName']"
            v-model="stepData.basicInfo.countryName"
            code="country"
            form-type="select"
            disabled-item
          />
          <CsFormItem
            :span="3"
            :label="t('main.rt.子公司名称')"
            :prop="['basicInfo', 'companyName']"
            v-model="stepData.basicInfo.companyName"
            code="country"
            form-type="select"
            disabled-item
          />
          <CsFormItem
            :span="3"
            :label="t('main.rt.作战单元')"
            :prop="['basicInfo', 'operationUnit']"
            v-model="stepData.basicInfo.operationUnit"
            disabled-item
          />
          <CsFormItem
            :span="3"
            :label="t('main.rt.内控矩阵分类')"
            :prop="['basicInfo', 'matrixCategory']"
            v-model="stepData.basicInfo.matrixCategory"
            disabled-item
          />
          <CsFormItem
            :span="3"
            :label="t('main.rt.业务领域')"
            :prop="['basicInfo', 'businessDomain_dictText']"
            v-model="stepData.basicInfo.businessDomain_dictText"
            disabled-item
          />
          <CsFormItem
            :span="3"
            :label="t('main.rt.流程名称')"
            :prop="['basicInfo', 'processName']"
            v-model="stepData.basicInfo.processName"
            disabled-item
          />
          <CsFormItem
            :span="3"
            :label="t('main.rt.缺陷等级')"
            :prop="['basicInfo', 'flawLevel_dictText']"
            v-model="stepData.basicInfo.flawLevel_dictText"
            form-type="select"
            code="defect_level"
            disabled-item
          />
          <CsFormItem
            :span="3"
            :label="t('main.rt.流程OWNER')"
            :prop="['basicInfo', 'processOwner']"
            v-model="stepData.basicInfo.processOwner"
            disabled-item
          />
          <CsFormItem
            :span="3"
            :label="t('main.rt.缺陷类型')"
            :prop="['basicInfo', 'flawType_dictText']"
            v-model="stepData.basicInfo.flawType_dictText"
            form-type="select"
            code="defect_type"
            disabled-item
          />
          <CsFormItem
            :span="3"
            :label="t('main.rt.缺陷来源')"
            :prop="['basicInfo', 'flawSource_dictText']"
            v-model="stepData.basicInfo.flawSource_dictText"
            disabled-item
          />
          <CsFormItem
            :span="3"
            :label="t('main.rt.是否影响财报内控')"
            :prop="['basicInfo', 'affectFinancialReport']"
            form-type="radio"
            :options="yesNoOptions"
            v-model="stepData.basicInfo.affectFinancialReport"
            disabled-item
          />
          <CsFormItem
            :span="3"
            :label="t('main.rt.期望关闭日期')"
            :prop="['basicInfo', 'expectedCloseDate']"
            v-model="stepData.basicInfo.expectedCloseDate"
            disabled-item
          />
          <CsFormItem
            :span="3"
            :label="t('main.rt.计划制定方式')"
            :prop="['basicInfo', 'planTypeValue']"
            form-type="select"
            v-model="stepData.basicInfo.planTypeValue"
            :options="planTypeOptions"
            disabled-item
          />
          <CsFormItem
            :span="3"
            :label="t('main.rt.跟进人')"
            :prop="['basicInfo', 'followUpName']"
            v-model="stepData.basicInfo.followUpName"
            disabled-item
          />
          <CsFormItem
            :span="3"
            :label="t('main.rt.跟进人部门')"
            :prop="['basicInfo', 'followerDept']"
            v-model="stepData.basicInfo.followerDept"
            disabled-item
          />
          <CsFormItem
            :span="3"
            :label="t('main.rt.整改状态')"
            :prop="['basicInfo', 'state_dictText']"
            v-model="stepData.basicInfo.state_dictText"
            form-type="select"
            disabled-item
          />
        </a-row>
        <a-row :gutter="24" class="mt-[12px]">
          <CsFormItem
            :span="1"
            :label="t('main.rt.缺陷描述')"
            :prop="['basicInfo', 'description']"
            form-type="textarea"
            :rows="4"
            v-model="stepData.basicInfo.description"
            disabled-item
          />
        </a-row>
      </CsCard>

      <CsCard :title="t('main.rt.延期情况')" class="mt-[16px]" v-if="postponesList.length > 0">
        <div>
          <template v-for="(postpone, index) in postponesList" :key="postpone.id || `saved-${index}`">
            <a-card class="postpone-record-item" :bordered="false">
              <template #title>
                <div class="postpone-record-title">
                  <span class="postpone-record-index">{{ index + 1 }}</span>
                </div>
              </template>
              <a-row :gutter="32">
                <CsFormItem
                  :span="4"
                  :label="t('main.rt.延期关闭时间')"
                  :modelValue="postpone.postponeCloseTime"
                  form-type="datePicker"
                  :disabled-item="true"
                />
                <CsFormItem :span="1" :label="t('main.rt.延期说明')" :modelValue="postpone.postponeMsg" form-type="textarea" :disabled-item="true" />
              </a-row>
            </a-card>
          </template>
        </div>
      </CsCard>

      <CsCard :title="t('main.rt.根因分析')" class="mt-[16px]">
        <a-row :gutter="24">
          <CsFormItem :label="t('main.rt.承诺关闭时间')" :span="3" prop="promiseCloseTime" v-model="stepData.promiseCloseTime" disabled-item />
          <CsFormItem
            :label="t('main.rt.币种')"
            :span="3"
            prop="currency"
            v-model="stepData.currency"
            form-type="select"
            code="currency"
            disabled-item
          />
          <CsFormItem
            :label="t('main.rt.风险挽损金额（万元）')"
            :span="3"
            prop="flawMoneyInvolved"
            v-model="stepData.flawMoneyInvolved"
            disabled-item
          />
          <CsFormItem
            :label="t('main.rt.根因分析')"
            :span="1"
            prop="rootCauseAnalysis"
            form-type="textarea"
            :rows="6"
            v-model="stepData.rootCauseAnalysis"
            disabled-item
          />
        </a-row>
      </CsCard>

      <CsCard :title="t('main.rt.整改措施')" class="mt-[16px]">
        <a-row :gutter="24">
          <CsFormItem
            :span="1"
            :label="t('main.rt.整改措施')"
            prop="rectificationMeasures"
            form-type="textarea"
            :rows="6"
            v-model="stepData.rectificationMeasures"
            disabled-item
          />
        </a-row>
        <a-row :gutter="24">
          <CsFormItem
            :span="1"
            :label="t('main.rt.后续举措说明')"
            prop="subsequentMeasures"
            form-type="textarea"
            :rows="6"
            v-model="stepData.subsequentMeasures"
            disabled-item
          />
        </a-row>
      </CsCard>

      <CsCard :title="t('main.rt.整改执行')" class="mt-[16px]">
        <div>
          <div class="execution-progress__history">
            <div class="execution-progress__history-title">{{ t('main.rt.进展记录') }}</div>
            <a-card
              v-for="(item, index) in rtAbarbeitungInfoParamVOList"
              :key="item.id || index"
              class="execution-progress__history-item"
              :bordered="false"
            >
              <template #title>
                <div class="execution-progress__item-title">
                  <span class="execution-progress__item-index">{{ index + 1 }}</span>
                  <span class="execution-progress__item-time">{{ item.updateTime || '-' }}</span>
                </div>
              </template>
              <div class="execution-progress__item-content">
                <CsFormItem
                  :span="1"
                  :label="t('main.rt.整改措施')"
                  prop="evolveExplain"
                  form-type="textarea"
                  :rows="6"
                  v-model="item.evolveExplain"
                  disabled-item
                />
              </div>
            </a-card>
          </div>
        </div>
      </CsCard>

      <div v-for="(validationForm, index) in stepData.validationForms || []" :key="index" class="mt-[16px]">
        <CsCard :title="`${t('main.rt.整改验收')}${(stepData.validationForms || []).length > 1 ? ` ${index + 1}` : ''}`">
          <a-row :gutter="24">
            <CsFormItem
              :span="3"
              :label="t('main.rt.缺陷是否关闭')"
              :prop="['validationForms', index, 'defectClosed']"
              form-type="radio"
              :options="yesNoOptions"
              v-model="validationForm.defectClosed"
              disabled-item
            />
            <CsFormItem
              :span="3"
              :label="t('main.rt.实际验证日期')"
              :prop="['validationForms', index, 'actualVerifyDate']"
              form-type="datePicker"
              value-format="YYYY-MM-DD"
              v-model="validationForm.actualVerifyDate"
              disabled-item
            />
            <CsFormItem
              :span="3"
              :label="t('main.rt.币种')"
              :prop="['validationForms', index, 'currency']"
              form-type="select"
              v-model="validationForm.currency"
              code="currency"
              disabled-item
            />
            <CsFormItem
              :span="3"
              :label="t('main.rt.风险损失金额')"
              :prop="['validationForms', index, 'lossAmount']"
              form-type="input"
              v-model="validationForm.lossAmount"
              :maxlength="20"
              disabled-item
            />
          </a-row>
          <a-row :gutter="24" class="mt-[16px]">
            <CsFormItem
              :span="1"
              :label="t('main.rt.关闭说明')"
              :prop="['validationForms', index, 'conclusion']"
              form-type="textarea"
              :rows="4"
              v-model="validationForm.conclusion"
              :maxlength="2000"
              disabled-item
            />
          </a-row>
        </CsCard>
      </div> -->

      <!--<RtUploadFile class="mt-[16px]" :title="t('main.rt.附件归档')" v-model="stepData.baseFiles" :disabled="true" stage="整改结束" />-->

      <cs-card :title="t('main.rt.附件归档')">
        <CsTable :columns="columns" :data-source="stepData.baseFiles" :scroll-x="1500" :show-selection="!disabled">
          <template #bodyCell="{ column, index, record }">
            <template v-if="column.key === 'stage'">
              {{ record.stage ? t(`main.rt.${record.stage}`) : '' }}
            </template>
            <template v-if="column.key === 'fileType'">
              {{ getFileType(record.attachmentName) }}
            </template>
            <template v-if="column.key === 'operation'">
              <a-button size="small" type="link" @click.stop="preview(record.attachmentId)">{{ t('sys.btn.预览') }}</a-button>
              <a-button size="small" type="link" @click.stop="onDownload(record.attachmentId)">{{ t('sys.btn.下载') }}</a-button>
            </template>
          </template>
        </CsTable>
      </cs-card>
    </a-form>
  </div>
</template>

<script lang="ts" setup>
  import { onMounted, provide, ref, computed, watch } from 'vue';
  import type { WritableComputedRef } from 'vue';
  import CsCard from '@/components/CsCard/index.vue';
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import RtUploadFile from '@/views/rt/management/components/RtUploadFile.vue';
  import { useStepForm } from './useStepForm';
  import { useI18n } from '@/hooks/web/useI18n';
  import CsTable from '@/components/CsTable/index.vue';
  import { BasicColumn } from '@/components/Table';
  import { preview } from '@/utils/file/preview';
  import { onDownload } from '@/utils/file/download';

  const { t } = useI18n();

  // 接口定义
  interface ClosureBasicInfo {
    rtCode?: string;
    rtName?: string;
    regionName?: string;
    countryName?: string;
    companyName?: string;
    matrixCategory?: string;
    businessDomain_dictText?: string;
    operationUnit?: string;
    processName?: string;
    flawType_dictText?: string;
    flawLevel_dictText?: string;
    processOwner?: string;
    flawSource_dictText?: string;
    affectFinancialReport?: string;
    expectedCloseDate?: string;
    planTypeValue?: string;
    state_dictText?: string;
    owner?: string;
    followUpName?: string;
    followerDept?: string;
    promiseCloseDate?: string;
    initiator?: string;
    description?: string;
  }

  interface AttachmentRecord {
    key?: string | number;
    attachmentId: string;
    attachmentName: string;
    createBy?: string;
    createTime?: string;
    uploadDepartment?: string;
    uploadDepartmentDictText?: string;
    stage?: string; // 阶段标识，用于标记附件所属阶段
  }

  interface ProgressHistoryItem {
    id: number | string;
    updateTime: string;
    evolveExplain: string;
  }

  interface PostponeRecord {
    id?: number | string;
    postponeCloseTime?: string;
    postponeMsg?: string;
  }

  interface ValidationForm {
    defectClosed?: string;
    actualVerifyDate?: string;
    currency?: string;
    lossAmount?: string;
    conclusion?: string;
  }

  // 状态转化
  const yesNoOptions = [
    { text: t('main.index.是'), value: '1' },
    { text: t('main.index.否'), value: '2' },
  ];

  // 计划制定方式选项
  const planTypeOptions = [
    { text: '本人制定，本人执行', value: '1' },
    { text: '本人制定，他人执行', value: '2' },
  ];

  // 主要数据结构接口定义
  interface ClosureStepForm {
    basicInfo: ClosureBasicInfo;
    baseFiles?: AttachmentRecord[];
    // 根因分析相关字段
    promiseCloseTime?: string;
    currency?: string;
    flawMoneyInvolved?: string;
    rootCauseAnalysis?: string;
    // 整改措施相关字段
    rectificationMeasures?: string;
    subsequentMeasures?: string;
    // 整改验收相关字段（改为数组以支持多条数据）
    validationForms?: ValidationForm[];
    // 执行进度记录
    rtAbarbeitungInfoParamVOList?: ProgressHistoryItem[];
    // 延期记录
    postponesInfo?: PostponeRecord[];
    // 父组件传入的数据字段
    baseInfo?: any;
    rootCauseAnalysisInfo?: any;
    rectificationMeasureInfo?: any;
    rectificationAcceptanceInfo?: any[];
    rectificationExecuteInfo?: any[];
  }

  const columns: BasicColumn[] = [
    {
      title: t('main.rt.整改阶段'),
      dataIndex: 'stage',
      width: 250,
      align: 'center',
      ellipsis: true,
    },
    {
      title: t('layout.change.文件名称'),
      dataIndex: 'attachmentName',
      width: 250,
      align: 'center',
      ellipsis: true,
    },
    {
      title: t('main.rt.文件类型'),
      dataIndex: 'fileType',
      key: 'fileType',
      width: 150,
      align: 'center',
      ellipsis: true,
    },
    {
      title: t('main.rt.文件大小'),
      dataIndex: 'fileSize',
      width: 150,
      align: 'center',
      ellipsis: true,
    },

    {
      title: t('layout.change.上传人'),
      width: 150,
      dataIndex: 'createBy',
      align: 'center',
      ellipsis: true,
    },

    {
      title: t('layout.change.操作'),
      width: 150,
      dataIndex: 'operation',
      align: 'center',
      ellipsis: true,
    },
  ];

  // 组件实例化和响应式数据
  const { stepData: rawStepData, disabled, registerValidator } = useStepForm('closure');
  const stepData = rawStepData as unknown as WritableComputedRef<ClosureStepForm>;

  const formRef = ref<{ validate: () => Promise<void> } | null>(null);

  provide('ruleFormRef', formRef);
  provide('disabled', disabled);

  // 计算属性 - 执行进度记录列表
  const rtAbarbeitungInfoParamVOList = computed(() => stepData.value.rtAbarbeitungInfoParamVOList ?? []);

  // 计算属性 - 延期记录列表
  const postponesList = computed(() => {
    const postpones = stepData.value?.postponesInfo;
    return Array.isArray(postpones) ? postpones : [];
  });

  const createDefaultStepData = (): ClosureStepForm => ({
    basicInfo: {},
    baseFiles: [],
    // 添加根因分析相关字段的默认值
    promiseCloseTime: '',
    currency: '',
    flawMoneyInvolved: '',
    rootCauseAnalysis: '',
    // 整改措施相关字段
    rectificationMeasures: '',
    subsequentMeasures: '',
    // 整改验收相关字段（改为数组）
    validationForms: [],
    rtAbarbeitungInfoParamVOList: [],
    postponesInfo: [],
  });

  const ensureDefaults = () => {
    const current = stepData.value;
    if (!current || typeof current !== 'object') {
      stepData.value = createDefaultStepData();
      return;
    }
    stepData.value.basicInfo = current.basicInfo || {};
    stepData.value.baseFiles = Array.isArray(current.baseFiles) ? current.baseFiles : [];

    // 确保整改验收数据为数组
    stepData.value.validationForms = Array.isArray(current.validationForms) ? current.validationForms : [];

    if (
      'validationForm' in current &&
      current.validationForm &&
      typeof current.validationForm === 'object' &&
      Object.keys(current.validationForm).length > 0
    ) {
      if (stepData.value.validationForms.length === 0) {
        const validationFormData = { ...current.validationForm };
        stepData.value.validationForms.push(validationFormData);
      }
    }

    stepData.value.promiseCloseTime = current.promiseCloseTime || '';
    stepData.value.currency = current.currency || '';
    stepData.value.flawMoneyInvolved = current.flawMoneyInvolved || '';
    stepData.value.rootCauseAnalysis = current.rootCauseAnalysis || '';
    stepData.value.rectificationMeasures = current.rectificationMeasures || '';
    stepData.value.subsequentMeasures = current.subsequentMeasures || '';

    stepData.value.rtAbarbeitungInfoParamVOList = Array.isArray(current.rtAbarbeitungInfoParamVOList) ? current.rtAbarbeitungInfoParamVOList : [];

    stepData.value.postponesInfo = Array.isArray(current.postponesInfo) ? current.postponesInfo : [];
  };

  ensureDefaults();

  // 处理从父组件传入的数据
  const processStepData = () => {
    const currentData = stepData.value;

    if (currentData && currentData.basicInfo && currentData.basicInfo.rtCode) {
      return;
    }

    if (!currentData || typeof currentData !== 'object') {
      return;
    }

    // 处理基本信息
    if (currentData.baseInfo && typeof currentData.baseInfo === 'object') {
      stepData.value.basicInfo = {
        rtCode: currentData.baseInfo.coding || '',
        rtName: currentData.baseInfo.name || '',
        regionName: currentData.baseInfo.regionName || '',
        countryName: currentData.baseInfo.countryName || '',
        matrixCategory: currentData.baseInfo.processMatrixId || '',
        flawSource_dictText: currentData.baseInfo.flawSource_dictText || '',
        businessDomain_dictText: currentData.baseInfo.businessDomain_dictText || '',
        operationUnit: currentData.baseInfo.unitName || '',
        processName: currentData.baseInfo.processName || '',
        flawType_dictText: currentData.baseInfo.flawType_dictText || '',
        flawLevel_dictText: currentData.baseInfo.flawLevel_dictText || '',
        processOwner: currentData.baseInfo.processOwner || '',
        affectFinancialReport: currentData.baseInfo.affectFinancialReport,
        expectedCloseDate: currentData.baseInfo.expectCloseTime || '',
        planTypeValue: currentData.baseInfo.planType || '',
        state_dictText: currentData.baseInfo.state_dictText || '',
        owner: currentData.baseInfo.processOwner || '',
        followUpName: currentData.baseInfo.followUpName || '',
        followerDept: currentData.baseInfo.followUpDepartment || '',
        promiseCloseDate: currentData.baseInfo.promiseCloseTime || '',
        initiator: currentData.baseInfo.createBy || '',
        description: currentData.baseInfo.flawDescribe || '',
        companyName: currentData.baseInfo.companyName || '',
      };

      // 处理附件信息
      if (Array.isArray(currentData.baseInfo.baseFiles)) {
        stepData.value.baseFiles = currentData.baseInfo.baseFiles
          .filter((file) => file && typeof file === 'object')
          .map((file) => ({
            ...file,
            key: file.id || '',
            attachmentId: file.attachmentId || '',
            attachmentName: file.attachmentName || '',
            createBy: file.createBy || '',
            createTime: file.createTime || '',
            uploadDepartment: file.uploadDepartment || '',
            uploadDepartmentDictText: file.sysOrgCode_dictText || '',
            stage: file.stage || '', // 阶段标识，用于标记附件所属阶段
          }));
      }
    }

    // 处理根因分析信息及相关字段
    if (currentData.rootCauseAnalysisInfo && typeof currentData.rootCauseAnalysisInfo === 'object') {
      // 根因分析文本
      if (currentData.rootCauseAnalysisInfo.rootCauseAnalysis) {
        stepData.value.rootCauseAnalysis = currentData.rootCauseAnalysisInfo.rootCauseAnalysis;
      }
      // 承诺关闭时间
      if (currentData.rootCauseAnalysisInfo.promiseCloseTime) {
        stepData.value.promiseCloseTime = currentData.rootCauseAnalysisInfo.promiseCloseTime;
      }
      // 币种
      if (currentData.rootCauseAnalysisInfo.currency) {
        stepData.value.currency = currentData.rootCauseAnalysisInfo.currency;
      }
      // 涉及金额
      if (currentData.rootCauseAnalysisInfo.flawMoneyInvolved) {
        stepData.value.flawMoneyInvolved = currentData.rootCauseAnalysisInfo.flawMoneyInvolved;
      }
    }

    // 处理整改措施信息
    if (currentData.rectificationMeasureInfo && typeof currentData.rectificationMeasureInfo === 'object') {
      if (currentData.rectificationMeasureInfo.rectificationMeasures) {
        stepData.value.rectificationMeasures = currentData.rectificationMeasureInfo.rectificationMeasures;
      }

      // 处理后续举措说明信息
      if (currentData.rectificationMeasureInfo.subsequentMeasures) {
        stepData.value.subsequentMeasures = currentData.rectificationMeasureInfo.subsequentMeasures;
      }
    }

    // 处理整改验收信息
    if (Array.isArray(currentData.rectificationAcceptanceInfo) && currentData.rectificationAcceptanceInfo.length > 0) {
      // 将所有整改验收数据转换为validationForm格式
      stepData.value.validationForms = currentData.rectificationAcceptanceInfo
        .filter((item) => item && typeof item === 'object')
        .map((item) => ({
          defectClosed: item.flawIsClose?.toString() || '',
          actualVerifyDate: item.acceptanceTime ? item.acceptanceTime.split(' ')[0] : undefined,
          currency: item.currency || '',
          lossAmount: item.reduceLossesMoney || '',
          conclusion: item.msg || '',
        }));
    }

    // 处理进展记录数据
    if (Array.isArray(currentData.rectificationExecuteInfo)) {
      stepData.value.rtAbarbeitungInfoParamVOList = currentData.rectificationExecuteInfo
        .filter((item) => item && typeof item === 'object')
        .map((item) => ({
          id: item.id || item.rtMasterId || '',
          updateTime: item.updateTime || '-',
          evolveExplain: item.evolveExplain || '',
        }));
    } else if (Array.isArray(currentData.rtAbarbeitungInfoParamVOList)) {
      stepData.value.rtAbarbeitungInfoParamVOList = currentData.rtAbarbeitungInfoParamVOList;
    } else {
      stepData.value.rtAbarbeitungInfoParamVOList = [];
    }

    // 处理延期记录数据
    if (Array.isArray(currentData.postponesInfo)) {
      stepData.value.postponesInfo = currentData.postponesInfo
        .filter((postpone) => postpone && typeof postpone === 'object')
        .map((postpone) => ({
          id: postpone.id || '',
          postponeCloseTime: postpone.postponeCloseTime || '',
          postponeMsg: postpone.postponeMsg || '',
        }));
    } else {
      stepData.value.postponesInfo = [];
    }
  };

  onMounted(() => {
    // 注册验证器
    if (registerValidator) {
      registerValidator('closure', async () => {
        if (!formRef.value) return true;
        await formRef.value.validate();
        return true;
      });
    }

    // 处理初始数据
    processStepData();
  });

  // 从文件名中提取文件类型
  const getFileType = (fileName: string): string => {
    if (!fileName) return '';
    const lastDotIndex = fileName.lastIndexOf('.');
    if (lastDotIndex === -1 || lastDotIndex === fileName.length - 1) {
      return '';
    }
    const extension = fileName.substring(lastDotIndex + 1).toLowerCase();
    return extension;
  };

  // 监听stepData变化，确保数据更新时能正确映射和显示
  watch(
    () => stepData.value,
    () => {
      processStepData();
    },
    { deep: true }
  );

  // 暴露数据给父组件
  defineExpose({ stepData });
</script>

<style scoped lang="less">
  .rt-step-closure {
    //min-height: 320px;

    .section-spacing {
      margin-top: 16px;
    }
  }

  .info-value {
    color: var(--ant-color-text);
  }

  .info-value--multiline {
    display: block;
    white-space: pre-wrap;
    word-break: break-word;
  }

  .execution-progress__draft-index,
  .execution-progress__item-index {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: 4px;
    background-color: #f5222d;
    color: #fff;
    font-weight: 600;
  }

  .execution-progress__history,
  .postpone-records {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .execution-progress__history-title {
    font-size: 16px;
    font-weight: 600;
    color: var(--ant-color-text);
  }

  .execution-progress__history-item,
  .postpone-record-item {
    background-color: #fafafa;
  }

  .execution-progress__item-title,
  .postpone-record-title {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .execution-progress__item-time {
    color: var(--ant-color-text-secondary);
  }

  .execution-progress__item-content {
    padding: 8px 0;
    line-height: 1.6;
    color: var(--ant-color-text);
    word-break: break-word;
    white-space: pre-wrap;
  }

  .postpone-record-index {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: 4px;
    background-color: #f5222d;
    color: #fff;
    font-weight: 600;
  }
</style>
