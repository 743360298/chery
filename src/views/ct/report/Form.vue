<!-- RT报告表单 -->
<template>
  <div class="p-[16px]" :key="id as string">
    <a-spin tip="Loading..." :spinning="loading">
      <div class="p-[10px] m-0 report-page-wrapper">
        <div class="export-button-wrapper">
          <a-button type="primary" @click="showExportModal = true">
            {{ t('main.ct.导出PDF') }}
          </a-button>
        </div>

        <!-- 报告内容容器（包含标题，但不包含导出按钮） -->
        <div class="report-content">
          <!-- 报告标题 -->
          <div class="report-title-wrapper">
            <h2>{{ formState.testPeriod }}-{{ formState.ctName }}-{{ t('main.ct.CT报告') }}</h2>
          </div>

          <!-- 基本信息 -->
          <CsCard :title="t('main.ct.基本信息')" class="mt-[16px]" data-module="basicInfo">
            <a-descriptions title="" bordered :column="2" size="small">
              <template v-for="(item, index) in basicInfoFields" :key="index">
                <a-descriptions-item :label-style="{ width: '150px' }" :label="item.label">
                  <template v-if="(item as any).textField">
                    {{ formState[(item as any).textField] || formState[item.value] || '' }}
                  </template>
                  <template v-else-if="(item as any).dictCode">
                    {{ getDictLabel(formState[item.value], (item as any).dictCode) }}
                  </template>
                  <template v-else>
                    {{ formState[item.value] || '' }}
                  </template>
                </a-descriptions-item>
                <a-descriptions-item v-if="index === basicInfoFields.length - 1 && basicInfoFields.length % 2 !== 0"></a-descriptions-item>
              </template>
            </a-descriptions>
          </CsCard>

          <!-- 测试人员信息 -->
          <CsCard :title="t('main.ct.测试人员信息')" class="mt-[16px]" data-module="testInfo">
            <CsTable
              bordered
              :columns="testInfoFields"
              :pagination="!showExportModal"
              :show-index-column="true"
              :data-source="formState.testPersonnelList"
            />
          </CsCard>

          <!-- 控制点与得分 -->
          <CsCard :title="t('main.ct.控制点与得分')" class="mt-[16px]" data-module="testInfo">
            <div class="table-wrapper">
              <h3>{{ t('main.ct.控制点') }}</h3>
              <CsTable
                bordered
                :columns="controlPointFields"
                :pagination="!showExportModal"
                :show-index-column="true"
                :data-source="formState.ctKcpInfoList"
              />
            </div>

            <div class="table-wrapper">
              <h3>{{ t('main.ct.测试得分') }}</h3>
              <CsTable
                bordered
                :columns="testScoreFields"
                :pagination="!showExportModal"
                :show-index-column="true"
                :data-source="formState.testScoreItems"
              />
            </div>
          </CsCard>

          <!-- CT问题分析 -->
          <CsCard :title="t('main.ct.CT问题分析')" class="mt-[16px]" data-module="testInfo">
            <div class="table-wrapper">
              <h3>{{ t('main.ct.问题明细') }}</h3>
              <CsTable
                bordered
                :columns="problemDetailFields"
                :pagination="!showExportModal"
                :show-index-column="true"
                :data-source="formState.rtMasterFromOtherResults"
              />
            </div>

            <div class="table-wrapper">
              <h3>{{ t('main.ct.问题分布') }}</h3>
              <a-table
                bordered
                :columns="problemDistributionFields"
                :pagination="false"
                :scroll="{ x: 1500 }"
                :data-source="formState.issueAnalysisStat.defectLevelDistributions"
              >
              </a-table>
            </div>

            <div class="table-wrapper">
              <a-table
                bordered
                :columns="problemTypeFields"
                :pagination="false"
                :scroll="{ x: 1500 }"
                :data-source="formState.issueAnalysisStat.issueTypeDistributions"
              >
              </a-table>
            </div>
          </CsCard>

          <RtUploadFile
            v-if="!showExportModal"
            :title="t('main.ct.附件清单')"
            v-model="formState.baseFiles"
            :disabled="true"
            :show-operation="!showExportModal"
          />
          <UploadFile v-else :title="t('main.ct.附件清单')" v-model="formState.baseFiles" :disabled="true" :show-operation="!showExportModal" />

          <a-form ref="formRef" :model="formState" layout="vertical">
            <a-row :gutter="32">
              <a-col :span="24">{{ t('main.ct.评估人签字') }}: {{ formState.evaluatorSignature }}</a-col>
              <a-col :span="24">{{ t('main.ct.审批人签字') }}: {{ formState.approverSignature }}</a-col>
              <a-col :span="24">{{ t('main.ct.日期') }}: {{ formState.signDate }}</a-col>
            </a-row>
          </a-form>
        </div>

        <div class="export-button-wrapper">
          <a-button type="primary" @click="showExportModal = true">
            {{ t('main.ct.导出PDF') }}
          </a-button>
        </div>
      </div>
    </a-spin>

    <!-- PDF导出配置模态框 -->
    <PDFExportModal v-model:open="showExportModal" :element="'.report-content'" :filename="`${formState.reportCode || 'report'}-${Date.now()}.pdf`" />
  </div>
</template>

<script lang="ts" name="ReportForm" setup>
  import { reactive, ref } from 'vue';
  import { useRoute } from 'vue-router';
  import { useI18n } from '@/hooks/web/useI18n';
  import PDFExportModal from './components/PDFExportModal.vue';
  import UploadFile from '@/views/components/upload/UploadFile.vue';
  import CsTable from '@/components/CsTable/index.vue';
  // Ant Design 组件导入
  import CsCard from '@/components/CsCard/index.vue';
  import { getReportDetail } from './api';
  import type { TableColumnsType } from 'ant-design-vue';
  import { render } from '@/utils/common/renderUtils';
  import { getDictItemsFromCache } from '@/utils/dict';
  import RtUploadFile from '@/views/rt/management/components/RtUploadFile.vue';

  const { t } = useI18n();
  const route = useRoute();
  const id = route.params.id;
  const loading = ref(false);
  const showExportModal = ref(false);

  // 报告数据
  const formState = reactive({
    id: id ? String(id) : undefined,
    reportCode: '',
    ctName: '',
    ctCoding: '',
    matrixCategoryName: '',
    testPeriod: '',
    controlPointCode: '',
    controlPointName: '',
    isImpactFinancialReport: '',
    financialSubject: '',
    regionName: '',
    countryName: '',
    companyName: '',
    unitName: '',
    ripenessScore: '',
    satisfactionScore: '',
    pcControlPersonName: '',
    flawBelong: '',
    controlMatrix: '',
    businessDomain: '',
    processName: '',
    coding: '',
    name: '',
    affectFinancialReport: '',
    flawLevel: '',
    flawType: '',
    currency: '',
    flawMoneyInvolved: '',
    defectLevel: '',
    count: '',
    percentage: '',
    issueType: '',
    attachmentNames: '',
    evaluatorSignature: '',
    approverSignature: '',
    signDate: '',
    baseFiles: '',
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
    { label: t('main.ct.报告编码'), value: 'reportCode', align: 'center' },
    { label: t('main.ct.CT计划名称'), value: 'ctName', align: 'center' },
    { label: t('main.ct.CT计划编码'), value: 'ctCoding', align: 'center' },
    { label: t('main.ct.内控矩阵分类'), value: 'matrixCategoryName', align: 'center' },
    { label: t('main.ct.测试期间'), value: 'testPeriod', align: 'center' },
  ]);

  // 测试人员信息
  const testInfoFields: TableColumnsType = [
    { title: t('main.ct.大区地区部'), dataIndex: 'regionName', key: '2', width: 190, align: 'center' },
    { title: t('main.ct.国家'), dataIndex: 'countryName', key: '2', width: 190, align: 'center' },
    { title: t('main.ct.子公司'), dataIndex: 'companyName', key: '2', width: 190, align: 'center' },
    { title: t('main.ct.作战单元'), dataIndex: 'unitName', key: '2', width: 190, align: 'center' },
    { title: t('main.ct.PC控制人'), dataIndex: 'pcControlPersonName_dictText', key: '2', width: 190, align: 'center' },
  ];

  // 控制点
  const controlPointFields: TableColumnsType = [
    { title: t('main.ct.控制点编码'), dataIndex: 'controlPointCode', key: '2', width: 190, align: 'center' },
    { title: t('main.ct.控制点名称'), dataIndex: 'controlPointName', key: '2', width: 190, align: 'center' },
    {
      title: t('main.ct.是否影响财报内控'),
      dataIndex: 'isImpactFinancialReport',
      key: '2',
      width: 190,
      ellipsis: true,
      align: 'center',
      customRender: ({ text }) => {
        return render.renderSwitch(text, getDictItemsFromCache('whether'));
      },
    },
    { title: t('main.ct.财报科目'), dataIndex: 'financialSubject', key: '2', width: 190, align: 'center' },
  ];

  // 测试得分
  const testScoreFields: TableColumnsType = [
    { title: t('main.ct.大区地区部'), dataIndex: 'regionName', key: '2', width: 190, align: 'center' },
    { title: t('main.ct.国家'), dataIndex: 'countryName', key: '2', width: 190, align: 'center' },
    { title: t('main.ct.子公司'), dataIndex: 'companyName', key: '2', width: 190, align: 'center' },
    { title: t('main.ct.作战单元'), dataIndex: 'unitName', key: '2', width: 190, align: 'center' },
    { title: t('main.ct.内控成熟度得分'), dataIndex: 'ripenessScore', key: '2', width: 190, align: 'center' },
    { title: t('main.ct.内控满意度得分'), dataIndex: 'satisfactionScore', key: '2', width: 190, align: 'center' },
  ];

  // 问题明细
  const problemDetailFields: TableColumnsType = [
    { title: t('main.ct.缺陷归属'), dataIndex: 'flawBelong', key: '2', width: 190, align: 'center' },
    // { title: t('main.ct.控制点名称'), dataIndex: 'controlPointName', key: '2', width: 190, publishCtReportalign: 'center' },
    // { title: t('main.ct.内控矩阵分类'), dataIndex: 'controlMatrix', key: '2', width: 190, publishCtReportalign: 'center' },
    {
      title: t('main.ct.业务领域'),
      dataIndex: 'businessDomain',
      key: '2',
      width: 190,
      ellipsis: true,
      align: 'center',
      customRender: ({ text }) => {
        return render.renderSwitch(text, getDictItemsFromCache('business_domain'));
      },
    },
    { title: t('main.ct.流程名称'), dataIndex: 'processName', key: '2', width: 190, align: 'center' },
    // { title: t('main.ct.缺陷编码'), dataIndex: 'coding', key: '2', width: 190, align: 'center' },
    { title: t('main.ct.缺陷名称'), dataIndex: 'name', key: '2', width: 160, align: 'center' },
    {
      title: t('main.ct.是否影响财报内控'),
      dataIndex: 'affectFinancialReport',
      key: '2',
      width: 190,
      ellipsis: true,
      align: 'center',
      customRender: ({ text }) => {
        return render.renderSwitch(text, getDictItemsFromCache('whether'));
      },
    },
    { title: t('main.ct.财报科目'), dataIndex: 'financialSubject', key: '2', width: 160, align: 'center' },
    {
      title: t('main.ct.缺陷等级'),
      dataIndex: 'flawLevel',
      key: '2',
      width: 120,
      ellipsis: true,
      align: 'center',
      customRender: ({ text }) => {
        return render.renderSwitch(text, getDictItemsFromCache('defect_level'));
      },
    },
    {
      title: t('main.ct.缺陷类型'),
      dataIndex: 'flawType',
      key: '2',
      width: 190,
      ellipsis: true,
      align: 'center',
      customRender: ({ text }) => {
        return render.renderSwitch(text, getDictItemsFromCache('defect_type'));
      },
    },
    // {
    //   title: t('main.ct.币种'),
    //   dataIndex: 'currency',
    //   key: '2',
    //   width: 190,
    //   ellipsis: true,
    //   align: 'center',
    //   customRender: ({ text }) => {
    //     return render.renderSwitch(text, getDictItemsFromCache('currency'));
    //   },
    // },
    // { title: t('main.ct.风险涉及金额'), dataIndex: 'flawMoneyInvolved', key: '2', width: 190, align: 'center' },
  ];

  // 问题分布
  const problemDistributionFields: TableColumnsType = [
    {
      title: t('main.ct.缺陷等级'),
      dataIndex: 'defectLevel',
      key: '2',
      width: 190,
      ellipsis: true,
      align: 'center',
      customRender: ({ text }) => {
        return render.renderSwitch(text, getDictItemsFromCache('defect_level'));
      },
    },
    { title: t('main.ct.数量'), dataIndex: 'count', key: '2', width: 190, align: 'center' },
    { title: t('main.ct.占比'), dataIndex: 'percentage', key: '2', width: 190, align: 'center' },
  ];

  // 问题类型
  const problemTypeFields: TableColumnsType = [
    {
      title: t('main.ct.问题类型'),
      dataIndex: 'issueType',
      key: '2',
      width: 190,
      ellipsis: true,
      align: 'center',
      customRender: ({ text }) => {
        return render.renderSwitch(text, getDictItemsFromCache('defect_type'));
      },
    },
    { title: t('main.ct.数量'), dataIndex: 'count', key: '2', width: 190, align: 'center' },
    { title: t('main.ct.占比'), dataIndex: 'percentage', key: '2', width: 190, align: 'center' },
  ];

  // 初始化报告数据
  const initReportData = async () => {
    if (id) {
      loading.value = true;
      try {
        const idValue = String(id);
        const data = await getReportDetail({ id: idValue });

        if (data) {
          // 直接为formState的各个字段赋值
          Object.assign(formState, data);

          // 附件列表处理（支持数组和字符串形式）
          if (data.attachmentNames) {
            if (Array.isArray(data.attachmentNames)) {
              // 处理数组形式的附件列表
              formState.attachmentList = data.attachmentNames
                .filter((name) => name && typeof name === 'string')
                .map((fileName, index) => ({
                  fileName: fileName.trim(),
                  id: index + 1,
                }));
            } else if (typeof data.attachmentNames === 'string') {
              // 处理逗号分隔的字符串形式附件列表，如"廉洁协议.docx,查组织ID.xlsx"
              formState.attachmentList = data.attachmentNames
                .split(',')
                .map((fileName, index) => ({
                  fileName: fileName.trim(),
                  id: index + 1,
                }))
                .filter((file) => file.fileName); // 过滤掉空文件名
            } else {
              formState.attachmentList = [];
            }
          } else {
            formState.attachmentList = [];
          }
        }
      } catch (error) {
        // console.error('获取报告详情失败:', error);
      } finally {
        loading.value = false;
      }
    }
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
      //text-align: center;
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

  .table-wrapper {
    margin-bottom: 16px;

    h3 {
      font-size: 15px;
      font-weight: 600;
      margin-bottom: 8px;
      padding-left: 4px;
    }
  }
</style>
