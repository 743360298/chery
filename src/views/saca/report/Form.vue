<!--SacaReportForm报告表单 -->
<template>
  <div class="p-[16px]" :key="id as string">
    <a-spin tip="Loading..." :spinning="loading">
      <div class="p-[10px] m-0 report-page-wrapper">
        <div class="export-button-wrapper">
          <a-button type="primary" @click="showExportModal = true">
            {{ t('main.saca.导出PDF') }}
          </a-button>
        </div>

        <div class="report-content">
          <a-form ref="ruleFormRef" layout="vertical" autocomplete="off">
            <div class="report-title-wrapper">
              <h2>{{ formState.assessPeriod }}-{{ formState.name }}-{{ t('main.saca.SACA报告') }}</h2>
            </div>
            <!-- 基本信息 -->
            <CsCard :title="t('main.saca.基本信息')" class="mt-[16px]" data-module="basicInfo">
              <a-descriptions bordered :column="2" size="small">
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

            <CsCard :title="t('main.saca.评估范围')" class="mt-[16px]" data-module="basicInfo">
              <a-descriptions bordered :column="2" size="small">
                <template v-for="(item, index) in assessmentInfo" :key="index">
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
                  <a-descriptions-item v-if="index === assessmentInfo.length - 1 && assessmentInfo.length % 2 !== 0"></a-descriptions-item>
                </template>
              </a-descriptions>

              <CsCard :title="t('main.saca.评估摘要')" class="mt-[16px]">
                <CsFormItem
                  :span="1"
                  :label="t('main.saca.当前不足与改进措施')"
                  v-model="formState.assessMeasure"
                  prop="assessMeasure"
                  form-type="textarea"
                  :rows="3"
                  disabled-item
                />
                <CsFormItem
                  :span="1"
                  :label="t('main.saca.下一步重点工作')"
                  v-model="formState.assessPriority"
                  prop="assessPriority"
                  form-type="textarea"
                  :rows="3"
                  disabled-item
                />
                <CsFormItem
                  :span="1"
                  :label="t('main.saca.评估结论')"
                  v-model="formState.assessConclusion"
                  prop="assessConclusion"
                  :required="!disabled"
                  form-type="textarea"
                  :rows="3"
                  disabled-item
                />
              </CsCard>
            </CsCard>

            <!-- 流程内控评估 -->
            <CsCard v-if="formState.financialReport !== 1" :title="t('main.saca.流程内控评估')" class="mt-[16px]">
              <CsTable
                bordered
                :columns="processInfo"
                :pagination="!showExportModal"
                :scroll="{ x: 1500 }"
                :data-source="formState.relatedCtList.ctInfoList"
              >
                <template #summary>
                  <a-table-summary fixed>
                    <a-table-summary-row>
                      <a-table-summary-cell align="center" :colSpan="2" :index="0">{{ t('main.saca.综合得分') }}</a-table-summary-cell>
                      <a-table-summary-cell :colSpan="3" />
                      <a-table-summary-cell align="center">
                        <a-typography-text>{{ formState.relatedCtList.satisfactionScore || 0 }}</a-typography-text>
                      </a-table-summary-cell>
                      <a-table-summary-cell align="center">
                        <a-typography-text>{{ formState.relatedCtList.ripenessScore || 0 }}</a-typography-text>
                      </a-table-summary-cell>
                    </a-table-summary-row>
                  </a-table-summary>
                </template>
              </CsTable>
            </CsCard>

            <!-- 自我管理机制 -->
            <CsCard :title="t('main.saca.自我管理机制')" class="mt-[16px]">
              <div class="table-wrapper">
                <h3>{{ t('main.saca.关联PR') }}</h3>
                <CsTable
                  bordered
                  :columns="relatedPRInfo"
                  :pagination="!showExportModal"
                  :scroll="{ x: 1500 }"
                  :data-source="formState.selfManagement.relatedPrList"
                >
                  <template #summary>
                    <a-table-summary fixed>
                      <a-table-summary-row>
                        <a-table-summary-cell align="center" :index="0" :colSpan="2">{{ t('main.saca.综合得分') }}</a-table-summary-cell>
                        <a-table-summary-cell align="center" :colSpan="3">
                          <a-typography-text>{{ formState.selfManagement.prScore || 0 }}</a-typography-text>
                        </a-table-summary-cell>
                      </a-table-summary-row>
                    </a-table-summary>
                  </template>
                </CsTable>
              </div>

              <div class="table-wrapper">
                <h3>{{ t('main.saca.关联RT') }}</h3>
                <CsTable
                  bordered
                  :columns="relatedPTInfo"
                  :pagination="!showExportModal"
                  :scroll="{ x: 1500 }"
                  :data-source="formState.selfManagement.relatedRtList"
                >
                  <template #summary>
                    <a-table-summary fixed>
                      <a-table-summary-row>
                        <a-table-summary-cell align="center" :index="0" :colSpan="2">{{ t('main.saca.综合得分') }}</a-table-summary-cell>

                        <a-table-summary-cell :colSpan="8">
                          <a-typography-text align="center">
                            <span style="padding: 30px"> {{ t('main.saca.问题关闭率') }} : {{ formState.selfManagement.rtCloseRate || 0 }} </span>
                            <span> {{ t('main.saca.RT关闭得分') }} : {{ formState.selfManagement.rtScore || 0 }} </span>
                          </a-typography-text>
                        </a-table-summary-cell>
                      </a-table-summary-row>
                    </a-table-summary>
                  </template>
                </CsTable>
              </div>
              <div class="table-wrapper">
                <h3>{{ t('main.saca.培训赋能自评得分') }} : {{ formState.selfManagement.saScore || 0 }}</h3>
              </div>
              <a-row :gutter="32">
                <CsFormItem
                  :span="1"
                  :label="t('main.saca.培训与赋能说明')"
                  v-model="formState.selfManagement.saMsg"
                  prop="saMsg"
                  form-type="textarea"
                  disabled-item
                />
              </a-row>
              <div class="table-wrapper">
                <h3>{{ t('main.saca.自我管理机制综合得分') }} : {{ formState.selfManagement.saSynthesizeScore || 0 }}</h3>
              </div>
            </CsCard>

            <!-- 财报内控 -->
            <CsCard v-if="formState.financialReport !== 2" :title="t('main.saca.财报内控')" class="mt-[16px]">
              <CsTable
                bordered
                :columns="financialInfo"
                :pagination="!showExportModal"
                :scroll="{ x: 1500 }"
                :data-source="formState.financialCtList.ctInfoList"
              >
                <template #summary>
                  <a-table-summary fixed>
                    <a-table-summary-row>
                      <a-table-summary-cell align="center" :colSpan="2" :index="0">{{ t('main.saca.综合得分') }}</a-table-summary-cell>
                      <a-table-summary-cell :colSpan="3" />
                      <a-table-summary-cell align="center">
                        <a-typography-text>{{ formState.financialCtList.satisfactionScore || 0 }}</a-typography-text>
                      </a-table-summary-cell>
                      <a-table-summary-cell align="center">
                        <a-typography-text>{{ formState.financialCtList.ripenessScore || 0 }}</a-typography-text>
                      </a-table-summary-cell>
                    </a-table-summary-row>
                  </a-table-summary>
                </template>
              </CsTable>
            </CsCard>

            <!--舞弊合规-->
            <CsCard :title="t('main.saca.舞弊合规')" class="mt-[16px]">
              <FraudComplianceToDo :model-value="formState.biasCompliance" :disabled="true" :show-remarks="false" />
            </CsCard>

            <!--&lt;!&ndash; 审计事项 &ndash;&gt;-->
            <!--<CsCard :title="t('main.saca.审计事项')" class="mt-[16px]" >-->
            <!--  &lt;!&ndash; 注意：API响应示例中没有直接的审计事项数据，这里暂时使用空数组 &ndash;&gt;-->
            <!--  <a-table bordered :columns="auditInfo" :pagination="false" :scroll="{ x: 1500 }" :data-source="[]">-->
            <!--    <template #summary>-->
            <!--      <a-table-summary fixed>-->
            <!--        <a-table-summary-row>-->
            <!--          <a-table-summary-cell align="center" :index="3" :colSpan="2">{{ t('main.saca.审计得分') }}</a-table-summary-cell>-->
            <!--          <a-table-summary-cell :colSpan="4" />-->
            <!--          <a-table-summary-cell align="center">-->
            <!--            &lt;!&ndash; 使用从API获取的审计得分 &ndash;&gt;-->
            <!--            <a-typography-text>{{ auditScore || 0 }}</a-typography-text>-->
            <!--          </a-table-summary-cell>-->
            <!--        </a-table-summary-row>-->
            <!--      </a-table-summary>-->
            <!--    </template>-->
            <!--  </a-table>-->
            <!--</CsCard>-->

            <!-- TOP风险 -->
            <CsCard :title="t('main.saca.TOP风险')" class="mt-[16px]">
              <div class="table-wrapper">
                <CsTable
                  bordered
                  :columns="topRisk"
                  :pagination="!showExportModal"
                  :scroll="{ x: 1500 }"
                  :data-source="formState.topRisk.topRiskList"
                />
                <div style="margin-top: 20px">
                  <h3>{{ t('main.saca.TOP风险等级分布') }}</h3>
                  <a-table
                    bordered
                    :columns="problemTOPTypeFields"
                    :pagination="false"
                    :scroll="{ x: 1500 }"
                    :data-source="formState.topRisk.topRiskPublishList"
                  >
                  </a-table>
                </div>
              </div>
            </CsCard>

            <!-- 缺陷确认 -->
            <CsCard :title="t('main.saca.缺陷确认')" class="mt-[16px]">
              <div class="table-wrapper">
                <h3>{{ t('main.saca.缺陷明细') }}</h3>
                <a-table
                  bordered
                  :columns="problemDetailFields"
                  :pagination="false"
                  :scroll="{ x: 1500 }"
                  :data-source="formState.defectConfirmation.defectDetailList"
                >
                </a-table>
              </div>

              <div class="table-wrapper">
                <h3>{{ t('main.saca.缺陷等级分布') }}</h3>
                <a-table
                  bordered
                  :columns="problemLevelFields"
                  :pagination="false"
                  :scroll="{ x: 1500 }"
                  :data-source="formState.defectConfirmation.defectLevelDistributionList"
                >
                </a-table>
              </div>

              <div class="table-wrapper">
                <h3>{{ t('main.saca.缺陷类型分布') }}</h3>
                <a-table
                  bordered
                  :columns="problemTypeFields"
                  :pagination="false"
                  :scroll="{ x: 1500 }"
                  :data-source="formState.defectConfirmation.defectTypeDistributionList"
                >
                </a-table>
              </div>
            </CsCard>

            <RtUploadFile
              v-if="!showExportModal"
              :title="t('main.saca.附件清单')"
              :columns="sacaManagementColumns"
              v-model="formState.allFiles.allFiles"
              :disabled="true"
              :show-operation="!showExportModal"
            />
            <RtUploadFile
              v-else
              :title="t('main.saca.附件清单')"
              :columns="sacaManagementColumns"
              v-model="formState.allFiles.allFiles"
              :disabled="true"
              :show-operation="!showExportModal"
            />

            <a-form ref="formRef" :model="formState" layout="vertical">
              <a-row :gutter="32">
                <a-col :span="24">{{ t('main.saca.评估人签字') }}: {{ formState.evaluatorSignature }}</a-col>
                <a-col :span="24">{{ t('main.saca.审批人签字') }}: {{ formState.approverSignature }}</a-col>
                <a-col :span="24">{{ t('main.saca.日期') }}: {{ formState.signDate }}</a-col>
              </a-row>
            </a-form>
          </a-form>
        </div>

        <div class="export-button-wrapper">
          <a-button type="primary" @click="showExportModal = true">
            {{ t('main.saca.导出PDF') }}
          </a-button>
        </div>
      </div>
    </a-spin>

    <!-- PDF导出配置模态框 -->
    <PDFExportModal v-model:open="showExportModal" :element="'.report-content'" :filename="`${formState.reportCode || 'report'}-${Date.now()}.pdf`" />
  </div>
</template>

<script lang="ts" name="SacaReportForm" setup>
  import { reactive, ref, computed } from 'vue';
  import { useRoute } from 'vue-router';
  import { useI18n } from '@/hooks/web/useI18n';
  import PDFExportModal from './components/PDFExportModal.vue';

  // Ant Design 组件导入
  import CsCard from '@/components/CsCard/index.vue';
  import { getReportDetail } from './api';
  import type { TableColumnsType } from 'ant-design-vue';
  import { render } from '@/utils/common/renderUtils';
  import { getDictItemsFromCache } from '@/utils/dict';
  import CsTable from '@/components/CsTable/index.vue';

  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import RtUploadFile from '@/views/rt/management/components/RtUploadFile.vue';
  import FraudComplianceToDo from '@/views/saca/task/components/FraudComplianceToDo.vue';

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
    taskCoding: '',
    name: '',
    coding: '',
    regionName: '',
    countryName: '',
    companyName: '',
    unitName: '',
    assessPeriod: '',
    assessMeasure: '',
    assessPriority: '',
    assessConclusion: '',
    ctTaskCoding: '',
    ctMasterCoding: '',
    ctMasterName: '',
    testEndTime: '',
    ctState: '',
    ripenessScore: '',
    satisfactionScore: '',
    prCoding: '',
    prName: '',
    planAuditPeriodEnd: '',
    testPerson: '',
    rtCoding: '',
    rtName: '',
    rtScore: '',
    flawType: '',
    flawLevel: '',
    businessDomain: '',
    processName: '',
    followUp: '',
    followUpDept: '',
    state: '',
    expectCloseTime: '',
    closeTime: '',
    saScore: '',
    saMsg: '',
    saSynthesizeScore: '',
    biasCompliance: '',
    score: '',
    auditScore: '',

    allFiles: '',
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
    { label: t('main.saca.报告编码'), value: 'reportCode', align: 'center' },
    { label: t('main.saca.SACA任务编码'), value: 'taskCoding', align: 'center' },
    { label: t('main.saca.SACA名称'), value: 'name', align: 'center' },
    { label: t('main.saca.SACA计划编码'), value: 'coding', align: 'center' },
  ]);

  // 评估范围
  const assessmentInfo = ref([
    { label: t('main.saca.评估期间'), value: 'assessPeriod', align: 'center' },
    { label: t('main.saca.大区地区部'), value: 'regionName', align: 'center' },
    { label: t('main.saca.国家'), value: 'countryName', align: 'center' },
    { label: t('main.saca.子公司'), value: 'companyName', align: 'center' },
    { label: t('main.saca.作战单元'), value: 'unitName', align: 'center' },
  ]);

  // 流程内控评估
  const processInfo: TableColumnsType = [
    { title: t('main.saca.CT任务编码'), dataIndex: 'ctTaskCoding', key: '2', width: 180, align: 'center' },
    { title: t('main.saca.CT计划编码'), dataIndex: 'ctMasterCoding', key: '2', width: 180, align: 'center' },
    { title: t('main.saca.CT计划名称'), dataIndex: 'ctMasterName', key: '2', width: 180, align: 'center' },
    { title: t('main.saca.测试期间'), dataIndex: 'testEndTime', key: '2', width: 180, align: 'center' },
    // {
    //   title: t('main.saca.CT状态'),
    //   dataIndex: 'ctState',
    //   key: '2',
    //   width: 190,
    //   align: 'center',
    //   customRender: ({ text }) => {
    //     return render.renderSwitch(text, getDictItemsFromCache('saca_task_state'));
    //   },
    // },
    { title: t('main.saca.内控满意度得分'), dataIndex: 'satisfactionScore', key: '2', width: 190, align: 'center' },
    { title: t('main.saca.内控成熟度得分'), dataIndex: 'ripenessScore', key: '2', width: 190, align: 'center' },
  ];

  // 关联PR信息
  const relatedPRInfo: TableColumnsType = [
    { title: t('main.saca.PR计划编码'), dataIndex: 'prCoding', key: '2', width: 200, align: 'center' },
    { title: t('main.saca.PR计划名称'), dataIndex: 'prName', key: '2', width: 200, align: 'center' },
    { title: t('main.saca.计划审视期间'), dataIndex: 'planAuditPeriodEnd', key: '2', width: 200, align: 'center' },
    { title: t('main.saca.测试人'), dataIndex: 'testPerson', key: '2', width: 200, align: 'center' },
  ];

  // 关联RT信息
  const relatedPTInfo: TableColumnsType = [
    { title: t('main.saca.RT编码'), dataIndex: 'rtCoding', key: '2', width: 190, align: 'center' },
    // { title: t('main.saca.RT名称'), dataIndex: 'rtName', key: '2', width: 190, align: 'center' },
    {
      title: t('main.saca.缺陷类型'),
      dataIndex: 'flawType',
      key: '2',
      width: 190,
      align: 'center',
      customRender: ({ text }) => {
        return render.renderSwitch(text, getDictItemsFromCache('defect_type'));
      },
    },
    {
      title: t('main.saca.缺陷等级'),
      dataIndex: 'flawLevel',
      key: '2',
      width: 190,
      align: 'center',
      customRender: ({ text }) => {
        return render.renderSwitch(text, getDictItemsFromCache('defect_level'));
      },
    },
    { title: t('main.saca.业务领域'), dataIndex: 'businessDomain_dictText', key: '2', width: 150, align: 'center' },
    { title: t('main.saca.流程名称'), dataIndex: 'processName', key: '2', width: 150, align: 'center' },
    { title: t('main.saca.跟进人'), dataIndex: 'followUp', key: '2', width: 150, align: 'center' },
    { title: t('main.saca.跟进人部门'), dataIndex: 'followUpDept', key: '2', width: 190, align: 'center' },
    // { title: t('main.saca.复核状态'), dataIndex: 'state', key: '2', width: 190, align: 'center' },
    {
      title: t('main.saca.整改状态'),
      dataIndex: 'state',
      key: '2',
      width: 150,
      align: 'center',
      customRender: ({ text }) => {
        return render.renderSwitch(text, getDictItemsFromCache('rt_rectify_state'));
      },
    },
    // { title: t('main.saca.期望关闭时间'), dataIndex: 'expectCloseTime', key: '2', width: 190, align: 'center' },
    { title: t('main.saca.关闭时间'), dataIndex: 'closeTime', key: '2', width: 150, align: 'center' },
  ];

  // 财报内控
  const financialInfo: TableColumnsType = [
    { title: t('main.saca.CT任务编码'), dataIndex: 'ctTaskCoding', key: '2', width: 190, align: 'center' },
    { title: t('main.saca.CT计划名称'), dataIndex: 'ctMasterName', key: '2', width: 190, align: 'center' },
    { title: t('main.saca.测试期间'), dataIndex: 'testEndTime', key: '2', width: 190, align: 'center' },
    {
      title: t('main.saca.CT状态'),
      dataIndex: 'ctState_dictText',
      key: '2',
      width: 190,
      ellipsis: true,
      align: 'center',
      customRender: ({ text }) => {
        return render.renderSwitch(text, getDictItemsFromCache('saca_task_state'));
      },
    },
    { title: t('main.saca.内控满意度得分'), dataIndex: 'satisfactionScore', key: '2', width: 190, align: 'center' },
    { title: t('main.saca.内控成熟度得分'), dataIndex: 'ripenessScore', key: '2', width: 190, align: 'center' },
  ];

  // 审计事项
  const auditInfo: TableColumnsType = [
    {
      title: t('main.saca.序号'),
      width: 80,
      dataIndex: 'index',
      key: 'index',
      fixed: 'left',
      align: 'center',
      customRender: ({ index }) => index + 1,
    },
    { title: t('main.saca.审计编码'), dataIndex: 'auditCode', key: '2', align: 'center' },
    { title: t('main.saca.审计项目名称'), dataIndex: 'auditName', key: '2', align: 'center' },
    { title: t('main.saca.审计期间'), dataIndex: 'auditPeriod', key: '2', align: 'center' },
    { title: t('main.saca.审计状态'), dataIndex: 'auditStatus', key: '2', align: 'center' },
    { title: t('main.saca.审计结果'), dataIndex: 'auditResult', key: '2', align: 'center' },
    { title: t('main.saca.审计报告'), dataIndex: 'auditReport', key: '2', align: 'center' },
  ];

  // TOP风险
  const topRisk: TableColumnsType = [
    { title: t('main.saca.一级风险名称'), dataIndex: 'level1Code_dictText', key: '2', align: 'center' },
    { title: t('main.saca.二级风险名称'), dataIndex: 'level2Code_dictText', key: '2', align: 'center' },
    { title: t('main.saca.三级风险名称'), dataIndex: 'level3Code_dictText', key: '2', align: 'center' },
    { title: t('main.saca.四级风险名称'), dataIndex: 'level4Name', key: '2', align: 'center' },
    { title: t('main.saca.风险主体'), dataIndex: 'mainBodyText', key: '2', align: 'center' },
    { title: t('main.saca.业务领域'), dataIndex: 'businessDomain_dictText', key: '2', align: 'center' },
    { title: t('main.saca.风险点等级'), dataIndex: 'riskWarningLevel_dictText', key: '2', align: 'center' },
    { title: t('main.saca.TOP关注'), dataIndex: 'topAttentType', key: '2', align: 'center' },
    { title: t('main.saca.风险描述'), dataIndex: 'description', key: '2', align: 'center', ellipsis: true },
  ];

  // TOP 风险等级分布
  const problemTOPTypeFields: TableColumnsType = [
    { title: t('main.saca.风险等级'), dataIndex: 'riskWarningLevel_dictText', key: '2', width: 190, ellipsis: true, align: 'center' },
    { title: t('main.saca.数量'), dataIndex: 'count', key: '2', width: 190, align: 'center' },
    { title: t('main.saca.占比'), dataIndex: 'percentage', key: '2', width: 190, align: 'center' },
  ];

  // 缺陷明细
  const problemDetailFields: TableColumnsType = [
    { title: t('main.saca.缺陷编码'), dataIndex: 'coding', key: '2', width: 190, align: 'center' },
    { title: t('main.saca.缺陷名称'), dataIndex: 'name', key: '2', width: 190, align: 'center' },
    {
      title: t('main.saca.缺陷等级'),
      dataIndex: 'flawLevel',
      key: '2',
      width: 190,
      ellipsis: true,
      align: 'center',
      customRender: ({ text }) => {
        return render.renderSwitch(text, getDictItemsFromCache('defect_level'));
      },
    },
    {
      title: t('main.saca.缺陷类型'),
      dataIndex: 'flawType',
      key: '2',
      width: 190,
      ellipsis: true,
      align: 'center',
      customRender: ({ text }) => {
        return render.renderSwitch(text, getDictItemsFromCache('defect_type'));
      },
    },
    { title: t('main.saca.期望关闭日期'), dataIndex: 'expectCloseTime', key: '2', width: 190, align: 'center' },
    { title: t('main.saca.根因分析'), dataIndex: 'rootCauseAnalysis', key: '2', width: 190, align: 'center' },
  ];

  // 缺陷等级分布
  const problemLevelFields: TableColumnsType = [
    {
      title: t('main.saca.缺陷等级'),
      dataIndex: 'defectLevel',
      key: '2',
      width: 190,
      ellipsis: true,
      align: 'center',
      customRender: ({ text }) => {
        return render.renderSwitch(text, getDictItemsFromCache('defect_level'));
      },
    },
    { title: t('main.saca.数量'), dataIndex: 'count', key: '2', width: 190, align: 'center' },
    { title: t('main.saca.占比'), dataIndex: 'percentage', key: '2', width: 190, align: 'center' },
  ];

  // 缺陷类型分布
  const problemTypeFields: TableColumnsType = [
    {
      title: t('main.saca.问题类型'),
      dataIndex: 'issueType',
      key: '2',
      width: 190,
      ellipsis: true,
      align: 'center',
      customRender: ({ text }) => {
        return render.renderSwitch(text, getDictItemsFromCache('defect_type'));
      },
    },
    { title: t('main.saca.数量'), dataIndex: 'count', key: '2', width: 190, align: 'center' },
    { title: t('main.saca.占比'), dataIndex: 'percentage', key: '2', width: 190, align: 'center' },
  ];

  const sacaManagementColumns: TableColumnsType = [
    {
      title: t('main.rt.序号'),
      dataIndex: 'index',
      width: 60,
      align: 'center',
      ellipsis: true,
      customRender: ({ index }: { index: number }) => index + 1,
    },
    { title: t('main.saca.SACA阶段'), dataIndex: 'stage', width: 250, align: 'center', ellipsis: true },
    { title: t('layout.change.附件名称'), dataIndex: 'attachmentName', width: 250, align: 'center', ellipsis: true },
    { title: t('layout.change.附件类型'), dataIndex: 'fileType', width: 150, align: 'center', ellipsis: true },
    { title: t('layout.change.上传人'), width: 150, dataIndex: 'createBy', align: 'center', ellipsis: true },
    { title: t('layout.change.上传时间'), width: 180, dataIndex: 'createTime', align: 'center', ellipsis: true },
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

  const totals = computed(() => {
    let totalBorrow = 0;
    let totalRepayment = 0;

    [].forEach(({ borrow, repayment }) => {
      totalBorrow += borrow;
      totalRepayment += repayment;
    });
    return { totalBorrow, totalRepayment };
  });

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
