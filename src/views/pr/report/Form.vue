<template>
  <div class="p-[16px]" :key="String(id || '')">
    <a-spin :tip="t('common.loadingText')" :spinning="loading">
      <div class="p-[10px] m-0 report-page-wrapper">
        <div class="export-button-wrapper">
          <a-button type="primary" @click="showExportModal = true">{{ t('sys.btn.导出') }}</a-button>
        </div>

        <div class="report-content">
          <div class="report-title-wrapper">
            <h2
              >{{ formState.planAuditPeriodStart }}至{{ formState.planAuditPeriodEnd }} 期间
              {{ formState.reportName || formState.reportCoding || t('main.pr.PR报告') }}</h2
            >
          </div>

          <!-- 基本信息 -->
          <CsCard :title="t('main.pr.基本信息')" class="mt-[16px]" data-module="basicInfo">
            <a-descriptions bordered :column="2" size="small">
              <a-descriptions-item :label="t('main.pr.报告编码')">{{ formState.reportCoding || '-' }}</a-descriptions-item>
              <!-- <a-descriptions-item :label="t('main.pr.PR报告名称')">{{ formState.reportName || '-' }}</a-descriptions-item> -->
              <a-descriptions-item :label="t('main.pr.PR编码')">{{ formState.coding || '-' }}</a-descriptions-item>
              <a-descriptions-item :label="t('main.pr.PR项目名称')">{{ formState.name || '-' }}</a-descriptions-item>
              <a-descriptions-item :label="t('main.pr.项目PM')">{{ formState.projectPm_dictText || formState.projectPm || '-' }}</a-descriptions-item>
              <!-- <a-descriptions-item :label="t('main.pr.计划指定人')">{{
                formState.planSpecifyPerson_dictText || formState.planSpecifyPerson || '-'
              }}</a-descriptions-item>
              <a-descriptions-item :label="t('main.pr.计划审视期间')">{{
                formatRange(formState.planAuditPeriodStart, formState.planAuditPeriodEnd)
              }}</a-descriptions-item>
              <a-descriptions-item :label="t('main.pr.计划启动时间')">{{ formState.planStartTime || '-' }}</a-descriptions-item>
              <a-descriptions-item :label="t('main.pr.报告发布人')">{{
                formState.reportPublisher_dictText || formState.reportPublisher || '-'
              }}</a-descriptions-item>
              <a-descriptions-item :label="t('main.pr.缺陷数量')">{{ formState.defectCount ?? '-' }}</a-descriptions-item>
              <a-descriptions-item :label="t('main.pr.计划状态')">{{ formState.planStatus || '-' }}</a-descriptions-item>
              <a-descriptions-item :label="t('main.pr.是否完成')">{{ formState.isCompleted_dictText || formState.isCompleted || '-' }}</a-descriptions-item> -->
            </a-descriptions>
          </CsCard>

          <!-- 评估范围 -->
          <CsCard :title="t('main.pr.评估范围')" class="mt-[16px]" data-module="scope">
            <a-descriptions bordered :column="2" size="small">
              <a-descriptions-item :label="t('main.pr.大区地区部')">{{ formState.regionName || '-' }}</a-descriptions-item>
              <a-descriptions-item :label="t('main.pr.国家')">{{ formState.countryName || '-' }}</a-descriptions-item>
              <a-descriptions-item :label="t('main.pr.子公司')">{{ formState.companyName || '-' }}</a-descriptions-item>
              <a-descriptions-item :label="t('main.pr.作战单元')">{{ formState.unitName || '-' }}</a-descriptions-item>
              <a-descriptions-item :label="t('main.pr.业务领域')">{{
                formState.businessDomain_dictText || formState.businessDomain || '-'
              }}</a-descriptions-item>
              <a-descriptions-item :label="t('main.pr.流程名称')">{{ formState.processName || '-' }}</a-descriptions-item>
            </a-descriptions>
          </CsCard>

          <!-- 审视结论 -->
          <CsCard :title="t('main.pr.审视结论')" class="mt-[16px]" data-module="conclusion">
            <a-descriptions bordered :column="1" size="small">
              <a-descriptions-item :label="t('main.pr.测试说明')">{{ formState.testExplain || '-' }}</a-descriptions-item>
            </a-descriptions>
          </CsCard>

          <!-- PR 执行明细 -->
          <CsCard :title="t('main.pr.PR执行明细')" class="mt-[16px]" data-module="execution">
            <a-table
              bordered
              :columns="executionColumns"
              :data-source="executionData"
              :pagination="false"
              size="small"
              :scroll="{ x: 1200 }"
              row-key="__rowKey"
            />
          </CsCard>

          <!-- 缺陷分析 -->
          <CsCard :title="t('main.pr.缺陷分析')" class="mt-[16px]" data-module="defect">
            <div class="table-wrapper">
              <h3>{{ t('main.pr.缺陷明细') }}</h3>
              <a-table
                bordered
                :columns="defectColumns"
                :data-source="defectList"
                :pagination="false"
                size="small"
                :scroll="{ x: 1200 }"
                row-key="__rowKey"
              />
            </div>

            <div class="table-wrapper" style="margin-top: 12px">
              <h3>{{ t('main.pr.缺陷等级分布') }}</h3>
              <a-table bordered :columns="distributionColumns" :data-source="defectLevelDist" :pagination="false" size="small" row-key="level" />
            </div>

            <div class="table-wrapper" style="margin-top: 12px">
              <h3>{{ t('main.pr.缺陷类型分布') }}</h3>
              <a-table bordered :columns="typeDistColumns" :data-source="defectTypeDist" :pagination="false" size="small" row-key="type" />
            </div>
          </CsCard>

          <!-- 附件清单 -->
          <CsCard :title="t('main.pr.附件清单')" class="mt-[16px] attachment-list-card" data-module="attachments">
            <a-table
              bordered
              :columns="fileColumns"
              :data-source="allFiles"
              :pagination="false"
              size="small"
              row-key="attachmentId"
              class="attachment-table"
            >
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'operation'">
                  <a-space class="attachment-operation">
                    <a-button type="link" size="small" @click="handlePreview(record)">{{ t('sys.btn.预览') }}</a-button>
                    <a-button type="link" size="small" @click="handleDownload(record)">{{ t('sys.btn.下载') }}</a-button>
                  </a-space>
                </template>
              </template>
            </a-table>
          </CsCard>

          <!-- 签字区域（打印留白，不用卡片和表格） -->
          <div class="signature-section" data-module="signature">
            <div class="signature-line">{{ t('main.pr.评估人签字') }}：</div>
            <div class="signature-line">{{ t('main.pr.审批人签字') }}：</div>
            <div class="signature-line">{{ t('main.pr.日期') }}：</div>
          </div>
        </div>

        <div class="export-button-wrapper">
          <a-button type="primary" @click="showExportModal = true">{{ t('sys.btn.导出') }}&nbsp;PDF</a-button>
        </div>

        <div class="report-footer-actions bg-white">
          <a-button @click="handleClose">{{ t('sys.btn.关闭') }}</a-button>
        </div>
      </div>
    </a-spin>

    <PDFExportModal
      v-model:open="showExportModal"
      :element="'.report-content'"
      :filename="`${formState.reportCoding || 'pr-report'}-${Date.now()}.pdf`"
    />
  </div>
</template>

<script lang="ts" setup name="PRReportForm">
  import { reactive, ref, computed, onMounted } from 'vue';
  import { useRoute } from 'vue-router';
  import CsCard from '@/components/CsCard/index.vue';
  import PDFExportModal from '@/views/ct/report/components/PDFExportModal.vue';
  import { getPrReportDetail } from './api';
  import type { TableColumnsType } from 'ant-design-vue';
  import { preview } from '@/utils/file/preview';
  import { onDownload } from '@/utils/file/download';
  import { message, Modal } from 'ant-design-vue';
  import microHelper from '@/utils/microHelper';
  import { useI18n } from '@/hooks/web/useI18n';

  const route = useRoute();
  const { t } = useI18n();
  const id = route.params.id;
  const loading = ref(false);
  const showExportModal = ref(false);

  const handleClose = async () => {
    try {
      await microHelper.closeCurrent();
    } catch (error) {
      window.history.back();
    }
  };

  const formState = reactive<any>({
    id: id ? String(id) : undefined,
    reportCoding: '',
    reportName: '',
    reportPublisher: '',
    defectCount: '',
    regionName: '',
    countryName: '',
    companyName: '',
    unitName: '',
    projectPm: '',
    planSpecifyPerson: '',
    businessDomain: '',
    processName: '',
    processId: '',
    planAuditPeriodStart: '',
    planAuditPeriodEnd: '',
    planStartTime: '',
    planStatus: '',
    testExplain: '',
    isDefect: '',
    isCompleted: '',
    coding: '',
    name: '',
    defectList: [],
    sampleFiles: [],
    executionFiles: [],
    checkSubList: [],
    createTime: '',
    updateTime: '',
    signDate: '',
    approverSignature: '',
  });

  const executionColumns: TableColumnsType = [
    { title: t('main.rt.序号'), dataIndex: 'index', key: 'index', width: 60, align: 'center' },
    { title: t('main.pr.检查点名称'), dataIndex: 'checkName', key: 'checkName', width: 200 },
    { title: t('main.pr.必查项标识'), dataIndex: 'mandatory', key: 'mandatory', width: 100, align: 'center' },
    { title: t('main.pr.检查程序'), dataIndex: 'checkProgram', key: 'checkProgram', width: 250 },
    { title: t('main.pr.是否执行'), dataIndex: 'isExecute', key: 'isExecute', width: 120, align: 'center' },
    { title: t('main.pr.是否有对应文档'), dataIndex: 'isHaveDoc', key: 'isHaveDoc', width: 150, align: 'center' },
    { title: t('main.pr.是否复核'), dataIndex: 'isReview', key: 'isReview', width: 120, align: 'center' },
    { title: t('main.pr.复核说明'), dataIndex: 'reviewRemark', key: 'reviewRemark', width: 200 },
    { title: t('main.pr.备注'), dataIndex: 'remark', key: 'remark', width: 200 },
  ];

  const defectColumns: TableColumnsType = [
    { title: t('main.pr.缺陷编码'), dataIndex: 'coding', key: 'coding', width: 120 },
    { title: t('main.pr.缺陷名称'), dataIndex: 'name', key: 'name', width: 160 },
    {
      title: t('main.pr.是否影响财报'),
      dataIndex: 'affectFinancialReport',
      key: 'affectFinancialReport',
      width: 140,
      align: 'center',
      customRender: ({ record }) => toYesNo(record.affectFinancialReport),
    },
    { title: t('main.pr.财报科目'), dataIndex: 'financialSubject', key: 'financialSubject', width: 160 },
    {
      title: t('main.pr.缺陷等级'),
      dataIndex: 'flawLevel',
      key: 'flawLevel',
      width: 120,
      align: 'center',
      customRender: ({ record }) => record.flawLevel_dictText || record.flawLevel || '-',
    },
    {
      title: t('main.pr.缺陷类型'),
      dataIndex: 'flawType',
      key: 'flawType',
      width: 120,
      align: 'center',
      customRender: ({ record }) => record.flawType_dictText || record.flawType || '-',
    },
    // { title: t('main.pr.期望关闭时间'), dataIndex: 'expectCloseTime', key: 'expectCloseTime', width: 160 },
    // {
    //   title: t('main.pr.币种'),
    //   dataIndex: 'currency',
    //   key: 'currency',
    //   width: 100,
    //   align: 'center',
    //   customRender: ({ record }) => record.currency_dictText || record.currency || '-',
    // },
    // { title: t('main.pr.风险涉及金额万元'), dataIndex: 'flawMoneyInvolved', key: 'flawMoneyInvolved', width: 250 },
    // { title: t('main.pr.缺陷描述'), dataIndex: 'flawDescribe', key: 'flawDescribe', width: 260 },
    // { title: t('main.pr.根因分析'), dataIndex: 'rootCauseAnalysis', key: 'rootCauseAnalysis', width: 260 },
  ];

  const distributionColumns: TableColumnsType = [
    { title: t('main.pr.缺陷等级'), dataIndex: 'level', key: 'level', align: 'center' },
    { title: t('main.pr.数量'), dataIndex: 'count', key: 'count', align: 'center' },
    { title: t('main.pr.占比'), dataIndex: 'percentage', key: 'percentage', align: 'center' },
  ];

  const typeDistColumns: TableColumnsType = [
    { title: t('main.pr.缺陷类型'), dataIndex: 'type', key: 'type', align: 'center' },
    { title: t('main.pr.数量'), dataIndex: 'count', key: 'count', align: 'center' },
    { title: t('main.pr.占比'), dataIndex: 'percentage', key: 'percentage', align: 'center' },
  ];

  const baseFileColumns: TableColumnsType = [
    { title: t('main.pr.附件名称'), dataIndex: 'attachmentName', key: 'attachmentName' },
    { title: t('main.pr.附件类型'), dataIndex: 'fileType', key: 'fileType', width: 120 },
    { title: t('main.pr.上传人'), dataIndex: 'createBy', key: 'createBy', width: 120 },
    { title: t('main.pr.上传时间'), dataIndex: 'createTime', key: 'createTime', width: 180 },
    { title: t('main.pr.来源'), dataIndex: 'stage', key: 'stage', width: 120 },
  ];

  // 动态生成文件列：导出PDF时隐藏操作列
  const fileColumns = computed(() => {
    if (showExportModal.value) {
      // 导出PDF时，不包含操作列
      return baseFileColumns;
    }
    // 正常显示时，包含操作列
    return [...baseFileColumns, { title: t('sys.btn.操作'), key: 'operation', width: 120, align: 'center' }];
  });

  const executionData = computed(() => {
    const list = Array.isArray(formState.checkSubList) ? formState.checkSubList : [];
    // 只显示rejectHistory为0的字段
    const filteredList = list.filter((item: any) => Number(item.rejectHistory || 0) === 0);
    return filteredList.map((item: any, idx: number) => ({
      __rowKey: item.id || `row-${idx}`,
      index: idx + 1,
      checkName: item.checkDetail?.name || '',
      mandatory: item.checkDetail?.mandatory === '1' ? t('main.basic.是') : t('main.basic.否'),
      checkProgram: item.checkDetail?.checkProgram || '',
      remark: item.checkDetail?.remark || '',
      isExecute: toYesNo(item.isExecute),
      isHaveDoc: toYesNo(item.isHaveDoc),
      isReview: toYesNo(item.isReview),
      reviewRemark: item.reviewRemark || '',
    }));
  });

  // 缺陷明细：优先使用接口直接返回的 defectList；若无，则从 checkSubList 汇总
  const defectList = computed(() => {
    // 1) 直接返回的缺陷列表
    const direct = Array.isArray(formState.defectList) ? formState.defectList : [];
    if (direct.length > 0) {
      return direct.map((d: any, idx: number) => ({
        __rowKey: d.id || `defect-${idx}`,
        index: idx + 1,
        ...d,
      }));
    }

    // 2) 从检查子表中汇总
    const list = Array.isArray(formState.checkSubList) ? formState.checkSubList : [];
    const defects: any[] = [];
    list.forEach((sub) => {
      const defectArr = sub.defectList || [];
      defectArr.forEach((d: any, idx: number) => {
        defects.push({
          __rowKey: `${sub.id || 'sub'}-${d.id || idx}`,
          index: defects.length + 1,
          ...d,
        });
      });
    });
    return defects;
  });

  const defectLevelDist = computed(() => {
    const map = new Map<string, number>();
    defectList.value.forEach((d) => {
      const key = d.flawLevel_dictText || d.flawLevel || '-';
      map.set(key, (map.get(key) || 0) + 1);
    });
    const total = defectList.value.length || 1;
    return Array.from(map.entries()).map(([level, count]) => ({
      level,
      count,
      percentage: `${((count / total) * 100).toFixed(0)}%`,
    }));
  });

  const defectTypeDist = computed(() => {
    const map = new Map<string, number>();
    defectList.value.forEach((d) => {
      const key = d.flawType_dictText || d.flawType || '-';
      map.set(key, (map.get(key) || 0) + 1);
    });
    const total = defectList.value.length || 1;
    return Array.from(map.entries()).map(([type, count]) => ({
      type,
      count,
      percentage: `${((count / total) * 100).toFixed(0)}%`,
    }));
  });

  const getFileType = (fileName: string): string => {
    if (!fileName) return '';
    const lastDotIndex = fileName.lastIndexOf('.');
    if (lastDotIndex === -1 || lastDotIndex === fileName.length - 1) {
      return '';
    }
    const extension = fileName.substring(lastDotIndex + 1).toLowerCase();
    return extension;
  };

  const normalizeFile = (file: any, defaultStage: string) => {
    const name = file?.attachmentName || file?.name || '';
    const fileType = file?.fileType || getFileType(name);
    return {
      ...file,
      fileType,
      stage: file.stage || file.ownerType || defaultStage,
    };
  };

  const allFiles = computed(() => {
    const samples = (formState.sampleFiles || []).map((f: any) => {
      const normalized = normalizeFile(f, t('main.pr.样本文件'));
      // 对于样本文件，使用 createBy_dictText 作为上传人显示
      return {
        ...normalized,
        createBy: f.createBy_dictText || f.createBy || '',
      };
    });
    const execs = (formState.executionFiles || []).map((f: any) => normalizeFile(f, t('main.pr.执行材料')));

    const checkSubList = Array.isArray(formState.checkSubList) ? formState.checkSubList : [];
    const subFiles: any[] = [];
    const subSampleFiles: any[] = [];

    checkSubList.forEach((sub: any) => {
      // 处理检查点附件文件
      const checkSubFiles = Array.isArray(sub.checkSubFiles) ? sub.checkSubFiles : [];
      checkSubFiles.forEach((f: any) => {
        subFiles.push(normalizeFile(f, t('main.pr.检查点附件文件')));
      });

      // 处理样本文件
      const sampleFiles = Array.isArray(sub.sampleFiles) ? sub.sampleFiles : [];
      sampleFiles.forEach((f: any) => {
        const normalized = normalizeFile(f, t('main.pr.样本文件'));
        // 对于样本文件，使用 createBy_dictText 作为上传人显示
        subSampleFiles.push({
          ...normalized,
          createBy: f.createBy_dictText || f.createBy || '',
        });
      });
    });

    return [...samples, ...execs, ...subFiles, ...subSampleFiles];
  });

  const toYesNo = (val: any) => {
    if (val === undefined || val === null || val === '') return '-';
    const num = Number(val);
    if (Number.isNaN(num)) return val ? t('main.index.是') : t('main.index.否');
    return num === 1 ? t('main.index.是') : t('main.index.否');
  };

  const formatRange = (start: string, end: string) => {
    if (!start && !end) return '-';
    if (start && end) return `${start} ~ ${end}`;
    return start || end || '-';
  };

  // 预览附件
  const handlePreview = async (record: any) => {
    const attachmentId = record.attachmentId || record.id || record.url;
    if (!attachmentId) {
      message.warning(t('main.pr.文件不存在无法预览'));
      return;
    }
    try {
      await preview(attachmentId);
    } catch (error) {
      message.error(t('main.pr.预览失败请稍后再试'));
    }
  };

  // 下载附件
  const handleDownload = async (record: any) => {
    const attachmentId = record.attachmentId || record.id || record.url;
    const attachmentName = record.attachmentName || record.name || '文件';
    if (!attachmentId) {
      message.warning(t('main.pr.文件不存在无法下载'));
      return;
    }
    try {
      await onDownload(attachmentId, attachmentName);
    } catch (error) {
      message.error(t('main.pr.下载失败请稍后再试'));
    }
  };

  const loadDetail = async () => {
    if (!id) return;
    loading.value = true;
    try {
      const data = await getPrReportDetail({ id });
      if (data) {
        Object.assign(formState, data);
      }
    } finally {
      loading.value = false;
    }
  };

  onMounted(() => {
    loadDetail();
  });
</script>

<style scoped lang="less">
  .report-page-wrapper {
    position: relative;
  }

  .report-title-wrapper {
    text-align: center;
    margin-bottom: 24px;
  }

  .export-button-wrapper {
    position: absolute;
    top: 0;
    right: 0;
    z-index: 10;
  }

  .report-footer-actions {
    /* Use sticky so the footer stays within the page content flow
       and respects the container's width/padding (avoids detaching). */
    position: sticky;
    bottom: 0;
    display: flex;
    justify-content: center;
    padding: 12px 16px;
    //background: #fff;
    box-shadow: 0 -6px 12px rgba(0, 0, 0, 0.04);
    z-index: 50;
    /* Keep it aligned with content wrapper and not edge-to-edge */
    //margin-left: 16px;
    //margin-right: 16px;
    border-top: 1px solid #f0f0f0;
  }

  .table-wrapper {
    margin-bottom: 12px;

    h3 {
      font-size: 15px;
      font-weight: 600;
      margin-bottom: 8px;
      padding-left: 4px;
    }
  }

  .signature-section {
    margin-top: 24px;
    margin-bottom: 60px; // 为底部固定操作栏留出空间
    display: flex;
    flex-direction: column;
    gap: 12px;
    font-size: 14px;
    color: var(--ant-color-text);
  }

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

  :deep(.ant-table) {
    margin-bottom: 0;

    .ant-table-cell {
      padding: 8px 12px;
    }

    .ant-table-thead > tr > th {
      //background-color: #fafafa;
      font-weight: 600;
    }
  }

  // 打印和PDF导出时隐藏附件操作列
  @media print {
    .attachment-list-card {
      // 隐藏操作列的表头（最后一列）
      :deep(.ant-table-thead th:last-child) {
        display: none !important;
      }

      // 隐藏操作列的单元格（最后一列）
      :deep(.ant-table-tbody td:last-child) {
        display: none !important;
      }

      // 隐藏操作按钮容器
      :deep(.attachment-operation) {
        display: none !important;
      }
    }
  }
</style>
