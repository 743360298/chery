<!-- RT报告表单 -->
<template>
  <div class="p-[16px]" :key="id as string">
    <a-spin tip="Loading..." :spinning="loading">
      <div class="p-[10px] m-0 report-page-wrapper">
        <!-- 导出按钮（在report-content外，但通过CSS定位在标题右侧） -->
        <div class="export-button-wrapper">
          <a-button type="primary" @click="showExportModal = true">
            {{ t('main.rt.导出PDF') }}
          </a-button>
        </div>

        <!-- 报告内容容器（包含标题，但不包含导出按钮） -->
        <div class="report-content">
          <!-- 报告标题 -->
          <div class="report-title-wrapper">
            <h2>{{ formState.defectCode ? `${formState.defectCode}` : '' }}-{{ t('main.rt.RT报告') }}</h2>
          </div>
          <!-- 基本信息 -->
          <CsCard :title="t('main.rt.基本信息')" class="mt-[16px]" data-module="basicInfo">
            <a-descriptions title="" bordered :column="2" size="small">
              <template v-for="(item, index) in basicInfoFields" :key="index">
                <a-descriptions-item :label-style="{ width: '150px' }" :label="item.label">
                  <template v-if="(item as any).textField">
                    {{ formState[(item as any).textField] || formState[item.value] || '-' }}
                  </template>
                  <template v-else-if="(item as any).dictCode">
                    {{ getDictLabel(formState[item.value], (item as any).dictCode) }}
                  </template>
                  <template v-else>
                    {{ formState[item.value] || '-' }}
                  </template>
                </a-descriptions-item>
                <a-descriptions-item v-if="index === basicInfoFields.length - 1 && basicInfoFields.length % 2 !== 0"></a-descriptions-item>
              </template>
            </a-descriptions>
          </CsCard>

          <!-- 整改范围 -->
          <CsCard :title="t('main.rt.整改范围')" class="mt-[16px]" data-module="rectifyScope">
            <a-descriptions title="" bordered :column="2" size="small">
              <template v-for="(item, index) in rectifyScopeFields" :key="index">
                <a-descriptions-item :label-style="{ width: '150px' }" :label="item.label">
                  <template v-if="(item as any).textField">
                    {{ formState[(item as any).textField] || formState[item.value] || '-' }}
                  </template>
                  <template v-else-if="(item as any).dictCode">
                    {{ getDictLabel(formState[item.value], (item as any).dictCode) }}
                  </template>
                  <template v-else>
                    {{ formState[item.value] || '-' }}
                  </template>
                </a-descriptions-item>
                <a-descriptions-item v-if="index === rectifyScopeFields.length - 1 && rectifyScopeFields.length % 2 !== 0"></a-descriptions-item>
              </template>
            </a-descriptions>
          </CsCard>

          <CsCard :title="t('main.rt.根因分析')" class="mt-[16px]" data-module="rootCause">
            <CsFormItem :span="1" :rows="5" prop="rootCause" v-model="formState.rootCause" form-type="textarea" :maxlength="2000" disabled-item />
          </CsCard>

          <CsCard :title="t('main.rt.整改措施')" class="mt-[16px]" data-module="rectificationMeasures">
            <CsFormItem
              :span="1"
              :rows="5"
              prop="rootCause"
              v-model="formState.rectificationMeasures"
              form-type="textarea"
              :maxlength="2000"
              disabled-item
            />
          </CsCard>

          <CsCard :title="t('main.rt.后续举措说明')" class="mt-[16px]" data-module="subsequentMeasures">
            <CsFormItem
              :span="1"
              :rows="5"
              prop="rootCause"
              v-model="formState.subsequentMeasures"
              form-type="textarea"
              :maxlength="2000"
              disabled-item
            />
          </CsCard>

          <CsCard :title="t('main.rt.整改进展')" class="mt-[16px]" data-module="rectificationProgress">
            <div class="execution-progress__history">
              <a-card
                v-for="(item, index) in formState.rectificationExecuteInfoList || []"
                :key="item.id || index"
                class="execution-progress__history-item"
                :bordered="false"
                data-item-module="rectificationProgress"
                :data-item-index="index"
              >
                <template #title>
                  <div class="execution-progress__item-title">
                    <span class="execution-progress__item-index">{{ index + 1 }}</span>
                    <span class="execution-progress__item-time">{{ item.updateTime || '-' }}</span>
                  </div>
                </template>
                <div class="execution-progress__item-content">
                  <!-- {{ item.evolveExplain || t('main.rt.暂无进展信息') }} -->
                  <CsFormItem :span="1" prop="evolveExplain" form-type="textarea" :rows="5" v-model="item.evolveExplain" disabled-item />
                </div>
              </a-card>
            </div>
          </CsCard>

          <RtUploadFile
            v-if="!showExportModal"
            :title="t('main.rt.附件清单')"
            v-model="formState.attachmentList"
            :disabled="true"
            stage="initiate"
            data-module="attachmentList"
            :show-operation="!showExportModal"
          />

          <UploadFile v-else :title="t('main.rt.附件清单')" v-model="formState.attachmentList" :disabled="true" :show-operation="!showExportModal" />
        </div>
        <!-- 导出按钮（在report-content外，但视觉上在标题右侧） -->
        <div class="export-button-wrapper">
          <a-button type="primary" @click="showExportModal = true">
            {{ t('main.rt.导出PDF') }}
          </a-button>
        </div>
      </div>
    </a-spin>

    <!-- 关闭按钮 -->
    <div class="form-footer">
      <a-button @click="handleCancel">{{ t('sys.btn.关闭') }}</a-button>
    </div>

    <!-- PDF导出配置模态框 -->
    <PDFExportModal
      v-model:open="showExportModal"
      :element="'.report-content'"
      :filename="`${formState.reportCode || 'report'}-${Date.now()}.pdf`"
      @before-preview="isExporting = true"
      @after-preview="isExporting = false"
      @before-export="isExporting = true"
      @after-export="isExporting = false"
    />
  </div>
</template>

<script lang="ts" name="ReportForm" setup>
  import { reactive, ref } from 'vue';
  import { useRoute } from 'vue-router';
  import { useI18n } from '@/hooks/web/useI18n';
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import RtUploadFile from '@/views/rt/management/components/RtUploadFile.vue';
  import PDFExportModal from './components/PDFExportModal.vue';

  // Ant Design 组件导入
  import CsCard from '@/components/CsCard/index.vue';
  import { getReportDetail } from './api';
  import microHelper from '/@/utils/microHelper';
  import UploadFile from '@/views/components/upload/UploadFile.vue';

  // 整改进展信息类型定义
  interface RectificationExecuteInfo {
    id?: string | number;
    updateTime?: string;
    evolveExplain?: string;
  }

  const { t } = useI18n();
  const route = useRoute();
  const id = route.params.id;
  const loading = ref(false);
  const showExportModal = ref(false);
  const isExporting = ref(false);

  // 报告数据
  const formState = reactive({
    id: id ? String(id) : undefined,
    reportCode: '',
    defectName: '',
    defectCode: '',
    follower: '',
    followerDept: '',
    source: '',
    sourceText: '', // 问题来源文本
    defectLevel: '',
    defectLevelText: '', // 缺陷等级文本
    rectifyStatus: '',
    region: '',
    subsidiary: '',
    country: '',
    unit: '',
    controlMatrix: '',
    businessField: '',
    businessFieldText: '', // 业务领域文本
    processName: '',
    rootCause: '', // 根因分析
    rectificationMeasures: '', // 整改措施
    subsequentMeasures: '', // 后续举措说明
    rectificationExecuteInfoList: [] as RectificationExecuteInfo[], // 整改进展
    attachmentList: [] as UploadFileInfo[], // 附件清单
  });
  interface UploadFileInfo {
    id?: string | number;
    fileName?: string;
    fileUrl?: string;
    fileType?: string;
    fileSize?: number;
    createTime?: string;
    updateTime?: string;
  }

  // 基本信息字段配置
  const basicInfoFields = ref([
    { label: t('main.rt.缺陷编码'), value: 'defectCode' },
    { label: t('main.rt.缺陷名称'), value: 'defectName' },
    { label: t('main.rt.跟进人'), value: 'follower' },
    { label: t('main.rt.跟进人部门'), value: 'followerDept' },
    { label: t('main.rt.问题来源'), value: 'source', textField: 'sourceText' },
    { label: t('main.rt.缺陷等级'), value: 'defectLevel', textField: 'defectLevelText' },
    { label: t('main.rt.整改状态'), value: 'rectifyStatus' },
  ]);

  // 整改范围字段配置
  const rectifyScopeFields = ref([
    { label: t('main.rt.大区/地区部'), value: 'region' },
    { label: t('main.rt.子公司名称'), value: 'subsidiary' },
    { label: t('main.rt.国家'), value: 'country' },
    { label: t('main.rt.作战单元'), value: 'unit' },
    { label: t('main.rt.内控矩阵分类'), value: 'controlMatrix' },
    { label: t('main.rt.业务领域'), value: 'businessField', textField: 'businessFieldText' },
    { label: t('main.rt.流程名称'), value: 'processName' },
  ]);

  // 字典数据映射
  const dictDataMap = {
    source: [
      { label: t('main.rt.内部审计'), value: 'internal' },
      { label: t('main.rt.外部审计'), value: 'external' },
      { label: t('main.rt.自查'), value: 'self' },
      { label: t('main.rt.其他'), value: 'other' },
    ],
    defectLevel: [
      { label: t('main.rt.一般'), value: 'general' },
      { label: t('main.rt.中等'), value: 'medium' },
      { label: t('main.rt.重大'), value: 'major' },
    ],
    rectifyStatus: [
      { label: t('main.rt.未整改'), value: 'pending' },
      { label: t('main.rt.整改中'), value: 'in_progress' },
      { label: t('main.rt.已整改'), value: 'completed' },
    ],
    defectType: [
      { label: t('main.rt.流程缺陷'), value: 'process' },
      { label: t('main.rt.制度缺陷'), value: 'policy' },
      { label: t('main.rt.执行缺陷'), value: 'execution' },
      { label: t('main.rt.其他'), value: 'other' },
    ],
  };

  // 根据字典码和值获取标签文本
  const getDictLabel = (value, dictCode) => {
    const options = dictDataMap[dictCode];
    if (!options || !value) return '-';
    const option = options.find((opt) => opt.value === value);
    return option ? option.label : value;
  };

  // 初始化报告数据
  const initReportData = async () => {
    if (id) {
      loading.value = true;
      try {
        const idValue = String(id);
        const res = await getReportDetail({ id: idValue });

        if (res) {
          const data = res;
          const baseInfo = data.baseInfo || {};
          const rootCauseInfo = data.rootCauseAnalysisInfo || {};
          const measureInfo = data.rectificationMeasureInfo || {};
          const executeInfo = data.rectificationExecuteInfo || [];

          // 基本信息
          formState.reportCode = baseInfo.reportCode || '';
          formState.defectCode = baseInfo.coding || '';
          formState.defectName = baseInfo.name || '';
          formState.follower = baseInfo.followUpName || '';
          formState.followerDept = baseInfo.followUpDepartment || '';
          formState.source = baseInfo.flawSource || '';
          formState.sourceText = baseInfo.flawSource_dictText || '';
          formState.defectLevel = baseInfo.flawLevel || '';
          formState.defectLevelText = baseInfo.flawLevel_dictText || '';
          formState.rectifyStatus = baseInfo.state_dictText || '';

          // 整改范围
          formState.region = baseInfo.regionName || '';
          formState.subsidiary = baseInfo.companyName || '';
          formState.country = baseInfo.countryName || '';
          formState.unit = baseInfo.unitName || '';
          formState.controlMatrix = baseInfo.processMatrixId || '';
          formState.businessField = baseInfo.businessDomain || '';
          formState.businessFieldText = baseInfo.businessDomain_dictText || '';
          formState.processName = baseInfo.processName || '';

          // 根因分析
          formState.rootCause = rootCauseInfo.rootCauseAnalysis || '';

          // 整改措施
          formState.rectificationMeasures = measureInfo.rectificationMeasures || '';
          formState.subsequentMeasures = measureInfo.subsequentMeasures || '';

          // 整改进展
          formState.rectificationExecuteInfoList = executeInfo || [];

          // 附件清单
          formState.attachmentList = baseInfo.baseFiles || [];
        }
      } catch (error) {
        // 获取报告详情失败
      } finally {
        loading.value = false;
      }
    }
  };

  // 关闭表单
  const handleCancel = async () => {
    // await microConfirm.confirmClose(true, { name: 'RTReportIndex' });
    await microHelper.closeAndPush({ name: 'RTReportIndex' });
  };

  // 组件挂载时初始化数据
  initReportData();
</script>

<style scoped lang="less">
  // 描述组件样式调整
  :deep(.ant-descriptions) {
    margin-bottom: 16px;

    .ant-descriptions-item-label {
      font-weight: 500;
      color: var(--ant-color-text);
    }

    .ant-descriptions-item-content {
      word-break: break-all;
    }
  }

  // 表格样式调整
  :deep(.ant-table) {
    margin-bottom: 0;

    .ant-table-cell {
      padding: 8px 12px;
    }

    .ant-table-thead > tr > th {
      //background-color: #fafafa;
      font-weight: 600;
      text-align: center;
    }
  }

  // 输入框样式调整
  :deep(.ant-input),
  :deep(.ant-select),
  :deep(.ant-picker) {
    width: 100%;
  }

  // 标题样式
  h2 {
    font-size: 20px;
    font-weight: 600;
    color: var(--ant-color-text);
    margin-bottom: 0;
  }

  // 页面包装器（相对定位，用于定位导出按钮）
  .report-page-wrapper {
    position: relative;
  }

  // 标题包装器
  .report-title-wrapper {
    text-align: center;
    margin-bottom: 24px;
  }

  // 导出按钮包装器（在report-content外，但通过绝对定位在标题右侧）
  .export-button-wrapper {
    position: absolute;
    top: 0;
    right: 0;
    z-index: 10;
  }

  h3 {
    font-size: 16px;
    font-weight: 600;
    color: var(--ant-color-text);
    margin-bottom: 12px;
  }

  // 段落样式
  p {
    margin-bottom: 8px;
    color: var(--ant-color-text);
  }

  // 按钮样式
  :deep(.ant-btn) {
    margin: 0 8px;
  }

  .execution-progress__draft-index,
  .execution-progress__item-index {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: 4px;
    background-color: #1890ff;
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
    //background-color: #fafafa;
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
  }

  .postpone-record-index {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: 4px;
    background-color: #1890ff;
    color: #fff;
    font-weight: 600;
  }
</style>
