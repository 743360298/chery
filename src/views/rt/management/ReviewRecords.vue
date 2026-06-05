<!-- 验收记录 -->
<template>
  <a-layout class="company-cancellation-form p-[16px]" :key="id">
    <a-spin tip="Loading..." :spinning="loading">
      <a-layout-content class="p-[10px] mh-[280px] m-0">
        <div class="rt-step-acceptance-container" v-for="(item, index) in formData" :key="item.id">
          <CsCard :title="t('main.rt.验收记录') + ' ' + (index + 1)">
            <div class="rt-step-acceptance">
              <a-form ref="formRef" :model="item" layout="vertical">
                <CsCard :title="t('main.rt.抽样验证')">
                  <div class="sampling-section">
                    <div class="sampling-section__tip" v-if="item.samplingType === 1">
                      <!-- <div class="sampling-section__tip-left">
                        <a-button type="link" size="small" @click="() => preview(sampleUrl)">{{ t('main.ct.请先下载样本总体清单') }}</a-button>
                        <a-button type="primary" @click="handleDownloadTemplate">{{ t('main.rt.模板下载') }}</a-button>
                      </div> -->
                      <div class="sampling-section__tip-right">
                        <a-space>
                          <!-- <a-button ghost @click="handleViewRecords">{{ t('main.rt.查看记录') }}</a-button> -->
                          <!-- <a-button type="primary" @click="handleViewApproval">{{ t('main.rt.验收记录') }}</a-button> -->
                        </a-space>
                      </div>
                    </div>
                    <a-row :gutter="24" class="mt-[16px]">
                      <a-col :span="4">
                        <a-form-item :label="t('main.rt.抽样方式')">
                          <span>{{ getSamplingSourceText(item) }}</span>
                        </a-form-item>
                      </a-col>

                      <!-- <a-col :span="5" v-if="isAutoSampling(item)">
                        <a-form-item :label="t('main.rt.抽样方案')" :name="['samplingId']">
                          <a-input :value="getSamplingSchemeName(item) || ''" readonly disabled :placeholder="t('main.index.请选择')" />
                        </a-form-item>
                      </a-col> -->
                    </a-row>
                    <!-- <a-row :gutter="24">
                      <a-col :span="6" class="sampling-section__actions" v-if="isAutoSampling(item)">
                        <a-space>
                          <a-button type="primary" disabled>{{ t('main.rt.开始抽样') }}</a-button>
                          <CsUploadBtn ref="samplingUploadRef" :max-count="1" layout="button" show-upload-list :disabled="true" />
                        </a-space>
                        <div class="sampling-section__upload-tip">{{ t('main.rt.仅支持上传xlsx、pdf、doc、jpg等文件，单个文件不超过100M') }} </div>
                      </a-col>
                    </a-row> -->

                    <div class="sampling-section__table">
                      <div class="sampling-section__table-header">
                        <div class="sampling-section__table-title">{{ t('main.rt.样本清单') }}</div>
                      </div>
                      <BasicTable
                        :can-resize="false"
                        :columns="sampleColumns"
                        :data-source="getSamplingRecords(item)"
                        :pagination="false"
                        size="small"
                        bordered
                        :row-key="(record) => record.id ?? record"
                        class="acceptance-table"
                      >
                        <template #bodyCell="{ column, record, index }">
                          <template v-if="column.flag !== 'INDEX' && column.dataIndex">
                            {{ record[column.dataIndex as keyof typeof record] || '--' }}
                          </template>
                        </template>
                        <template #empty>
                          <a-empty :description="'暂无样本数据'" />
                        </template>
                        <template #summary>
                          <a-table-summary fixed>
                            <a-table-summary-row>
                              <a-table-summary-cell :index="0" :col-span="sampleColumns.length + 1">
                                <div style="text-align: left"> {{ t('main.ct.样本总数') }}：{{ getSamplingRecords(item).length || 0 }} </div>
                              </a-table-summary-cell>
                            </a-table-summary-row>
                          </a-table-summary>
                        </template>
                      </BasicTable>
                    </div>
                  </div>
                </CsCard>

                <CsCard :title="t('main.rt.验证事项')">
                  <div class="validation-section">
                    <BasicTable
                      :can-resize="false"
                      :columns="validationColumns"
                      :data-source="getValidationItems(item)"
                      :pagination="false"
                      size="small"
                      bordered
                      row-key="__rowKey"
                      :row-class-name="validationRowClassName(item.id ?? 0)"
                      @row-click="(record) => handleValidationRowClick(record, item.id)"
                      class="acceptance-table validation-table"
                    >
                      <template #bodyCell="{ column, record, index }">
                        <template v-if="column.flag !== 'INDEX' && column.dataIndex === 'obey'">
                          <span>{{ renderYesNo(String(record.obey || '')) }}</span>
                        </template>
                        <template v-else-if="column.flag !== 'INDEX' && column.dataIndex === 'testDoc'">
                          <span>{{ renderYesNo(String(record.testDoc || '')) }}</span>
                        </template>
                        <template v-else-if="column.flag !== 'INDEX' && column.dataIndex === 'msg'">
                          <span>{{ record.msg || '--' }}</span>
                        </template>
                        <template v-else-if="column.flag !== 'INDEX' && column.dataIndex">
                          {{ record[column.dataIndex as keyof typeof record] || '--' }}
                        </template>
                      </template>
                      <template #empty>
                        <a-empty :description="t('main.rt.暂无验证事项')" />
                      </template>
                    </BasicTable>

                    <div class="validation-section__form">
                      <a-row :gutter="24">
                        <a-col :span="8">
                          <a-form-item :label="t('main.rt.缺陷是否关闭')">
                            <span>{{ getFlawIsCloseText(item) }}</span>
                          </a-form-item>
                        </a-col>
                        <a-col :span="8">
                          <a-form-item :label="t('main.rt.实际关闭日期')" v-if="isFlawClosed(item)">
                            <span>{{ item.flawPracticalCloseTime }}</span>
                          </a-form-item>
                        </a-col>
                        <a-col :span="8">
                          <a-form-item :label="t('main.rt.币种')" v-if="isFlawClosed(item)">
                            <span>{{ item.currency }}</span>
                          </a-form-item>
                        </a-col>
                        <a-col :span="8">
                          <a-form-item :label="t('main.rt.风险挽损金额')" v-if="isFlawClosed(item)">
                            <span>{{ item.reduceLossesMoney }}</span>
                          </a-form-item>
                        </a-col>
                      </a-row>
                      <a-row v-if="isFlawNotClosed(item)" :gutter="24" class="mt-[16px]">
                        <CsFormItem
                          :span="1"
                          :label="t('main.rt.关闭说明/驳回说明')"
                          :prop="['msg']"
                          form-type="textarea"
                          :rows="4"
                          v-model="item.msg"
                          :maxlength="2000"
                          :disabled-item="true"
                        />
                      </a-row>
                    </div>
                  </div>
                </CsCard>

                <RtUploadFile class="mt-[16px]" :title="t('main.rt.附件信息')" v-model="item.baseFiles" :disabled="true" :margin-bottom="16" />

                <CsCard :title="t('main.rt.操作记录')" class="mt-[16px]" v-if="getOperationRecords(item).length > 0">
                  <BasicTable
                    :can-resize="false"
                    :columns="operationColumns"
                    :data-source="getOperationRecords(item)"
                    :pagination="false"
                    bordered
                    row-key="id"
                    size="small"
                    class="acceptance-table"
                  >
                    <template #bodyCell="{ column, index, record }">
                      <template v-if="column.flag !== 'INDEX' && column.dataIndex">
                        {{ record[column.dataIndex as keyof typeof record] || '--' }}
                      </template>
                    </template>
                    <template #empty>
                      <a-empty :description="t('main.rt.暂无操作记录')" />
                    </template>
                  </BasicTable>
                </CsCard>
              </a-form>
            </div>
          </CsCard>
        </div>
        <div class="form-footer">
          <a-button @click="handleCancel">{{ t('sys.btn.关闭') }}</a-button>
        </div>
      </a-layout-content>
    </a-spin>
  </a-layout>
</template>

<script lang="ts" setup>
  import { computed, onMounted, ref } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import CsCard from '@/components/CsCard/index.vue';
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import RtUploadFile from '@/views/rt/management/components/RtUploadFile.vue';
  import CsUploadBtn from '@/components/CsForm/CsUploadBtn.vue';
  import { getCheckDetailById } from './api';
  import { useI18n } from '@/hooks/web/useI18n';
  import { preview } from '@/utils/file/preview';
  import { onDownload } from '@/utils/file/download';
  import { getDictItemsFromCache } from '@/utils/dict';
  import { BasicTable } from '@/components/Table';
  import type { BasicColumn } from '@/components/Table';
  import microHelper from '/@/utils/microHelper';

  const { t } = useI18n();
  const route = useRoute();
  const router = useRouter();
  const id = route.query.id;
  const loading = ref(false);

  // rtSamples 样本信息
  interface RtSample {
    id?: number;
    rtCheckId?: number;
    theirUnit: string;
    referenceNumber: string;
    name: string;
    currency: string;
    maxAmount: string;
    minAmount: string;
    explanation: string;
    createBy?: string;
    createTime?: string;
    updateBy?: string;
    updateTime?: string;
    sysOrgCode?: string;
    delFlag?: number;
  }

  // checkGetKcpInfoResults KCP打分信息
  interface CheckGetKcpInfoResult {
    rtKcpInfoId?: number;
    controlPointCode: string;
    controlPointName: string;
    businessDomain: string;
    processName: string;
    docIdList?: string;
    internalControlDesc?: string;
    obey?: number;
    testDoc?: number;
    msg?: string;
    __rowKey?: string | number;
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

  interface ReviewRecordForm {
    id?: number;
    rtMasterId?: number;
    samplingType?: number;
    samplingId?: number;
    samplingFile?: string;
    flawIsClose?: number;
    flawPracticalCloseTime?: string;
    currency?: string;
    reduceLossesMoney?: string;
    msg?: string;
    baseFiles?: BaseFile[];
    checkGetKcpInfoResults?: CheckGetKcpInfoResult[];
    rtSamples?: RtSample[];
    operationRecords?: OperationRecord[];
  }

  const samplingSourceOptions = [
    { text: t('main.ct.自动'), value: 1 },
    { text: t('main.ct.手动'), value: 2 },
  ];

  const yesNoOptions = [
    { text: t('main.ct.是'), value: 1 },
    { text: t('main.ct.否'), value: 2 },
  ];

  const renderYesNo = (value?: string | number) => {
    if (value === 1 || value === '1') return t('main.ct.是');
    if (value === 2 || value === '2') return t('main.ct.否');
    return '--';
  };

  const formRef = ref();
  const formData = ref<ReviewRecordForm[]>([]);
  // 存储每个验收记录的抽样方案名称
  const samplingSchemeNames = ref<Map<number, string>>(new Map());

  const sampleUrl = ref('');

  // 判断是否为自动抽样模式（接收 item 参数）
  const isAutoSampling = (item: ReviewRecordForm) => {
    return item.samplingType === 1;
  };

  // 判断缺陷是否关闭（值为1表示"是"）（接收 item 参数）
  const isFlawClosed = (item: ReviewRecordForm) => {
    return item.flawIsClose === 1;
  };

  // 判断缺陷是否未关闭（值为2表示"否"）（接收 item 参数）
  const isFlawNotClosed = (item: ReviewRecordForm) => {
    return item.flawIsClose === 2;
  };

  // 获取抽样记录（接收 item 参数）
  const getSamplingRecords = (item: ReviewRecordForm): RtSample[] => {
    return item.rtSamples ?? [];
  };

  // 获取验证事项（接收 item 参数）
  const getValidationItems = (item: ReviewRecordForm): CheckGetKcpInfoResult[] => {
    const items = item.checkGetKcpInfoResults ?? [];
    return items.map((valItem, index) => ({
      ...valItem,
      __rowKey: valItem.__rowKey ?? valItem.rtKcpInfoId ?? `kcp-${index}`,
    }));
  };

  // 获取操作记录（接收 item 参数）
  const getOperationRecords = (item: ReviewRecordForm): OperationRecord[] => {
    return item.operationRecords ?? [];
  };

  // 获取抽样方案名称（接收 item 参数）
  const getSamplingSchemeName = (item: ReviewRecordForm): string => {
    if (item.id !== undefined) {
      return samplingSchemeNames.value.get(item.id) || '';
    }
    return '';
  };

  // 为每个验收记录维护独立的选中状态
  const selectedValidationIds = ref<Map<number, string | number | null>>(new Map());

  const handleValidationRowClick = (record: CheckGetKcpInfoResult, itemId?: number) => {
    if (itemId !== undefined) {
      selectedValidationIds.value.set(itemId, record.rtKcpInfoId ?? record.__rowKey ?? null);
    }
  };

  const validationRowClassName =
    (itemId: number) =>
    ({ record }: { record?: CheckGetKcpInfoResult } = {}) => {
      if (!record) return '';
      const target = record.rtKcpInfoId ?? record.__rowKey;
      const selectedId = selectedValidationIds.value.get(itemId);
      return target === selectedId ? 'is-selected' : '';
    };

  const handleDownloadTemplate = () => {
    if (sampleUrl.value) {
      onDownload(sampleUrl.value, '');
    }
  };

  const handleViewApproval = () => {
    router.push({
      name: 'RTReview',
      query: { id: route.params.id, tab: t('main.rt.验收记录') },
    });
  };

  const sampleColumns = computed<BasicColumn[]>(() => [
    { title: t('main.rt.样本所属组织'), dataIndex: 'theirUnit', key: 'theirUnit', width: 200, ellipsis: { showTitle: true } },
    { title: t('main.rt.样本名称'), dataIndex: 'name', key: 'name', width: 120, ellipsis: { showTitle: true } },
    { title: t('main.rt.样本索引号'), dataIndex: 'referenceNumber', key: 'referenceNumber', width: 150, ellipsis: { showTitle: true } },
    { title: t('main.rt.币种'), dataIndex: 'currency', key: 'currency', width: 120, ellipsis: { showTitle: true } },
    { title: t('main.rt.最大金额'), dataIndex: 'maxAmount', key: 'maxAmount', width: 140, ellipsis: { showTitle: true } },
    { title: t('main.rt.最小金额'), dataIndex: 'minAmount', key: 'minAmount', width: 140, ellipsis: { showTitle: true } },
    { title: t('main.rt.说明'), dataIndex: 'explanation', key: 'explanation', ellipsis: { showTitle: true } },
  ]);

  const validationColumns = computed<BasicColumn[]>(() => [
    { title: t('main.rt.控制点编号'), dataIndex: 'controlPointCode', key: 'controlPointCode', width: 200, ellipsis: { showTitle: true } },
    { title: t('main.rt.控制点名称'), dataIndex: 'controlPointName', key: 'controlPointName', width: 200, ellipsis: { showTitle: true } },
    { title: t('main.rt.业务领域'), dataIndex: 'businessDomain', key: 'businessDomain', width: 140, ellipsis: { showTitle: true } },
    { title: t('main.rt.流程名称'), dataIndex: 'processName', key: 'processName', width: 160, ellipsis: { showTitle: true } },
    { title: t('main.rt.内控测试文档说明'), dataIndex: 'internalControlDesc', key: 'internalControlDesc', width: 200, ellipsis: { showTitle: true } },
    { title: t('main.rt.是否遵从'), dataIndex: 'obey', key: 'obey', width: 120, align: 'center', ellipsis: { showTitle: true } },
    { title: t('main.rt.是否有内控测试文档'), dataIndex: 'testDoc', key: 'testDoc', width: 180, align: 'center', ellipsis: { showTitle: true } },
    { title: t('main.rt.备注'), dataIndex: 'msg', key: 'msg', width: 200, ellipsis: { showTitle: true } },
  ]);

  const operationColumns = computed<BasicColumn[]>(() => [
    { title: t('main.rt.阶段'), dataIndex: 'stage', key: 'stage', align: 'center', ellipsis: { showTitle: true } },
    { title: t('main.rt.操作人'), dataIndex: 'operator', key: 'operator', align: 'center', ellipsis: { showTitle: true } },
    { title: t('main.rt.部门'), dataIndex: 'department', key: 'department', align: 'center', ellipsis: { showTitle: true } },
    { title: t('main.rt.操作'), dataIndex: 'action', key: 'action', align: 'center', ellipsis: { showTitle: true } },
    { title: t('main.rt.时间'), dataIndex: 'time', key: 'time', align: 'center', ellipsis: { showTitle: true } },
  ]);

  const getReviewRecords = async () => {
    try {
      loading.value = true;
      if (!id) {
        return;
      }

      const res = await getCheckDetailById({ id });

      // 接口返回的是数组，直接映射到 formData
      if (Array.isArray(res) && res.length > 0) {
        formData.value = res.map((data) => {
          // 存储抽样方案名称
          if (data.id && data.sampling?.schemeName) {
            samplingSchemeNames.value.set(data.id, data.sampling.schemeName);
          }

          return {
            id: data.id,
            rtMasterId: data.rtMasterId,
            samplingType: data.samplingType,
            samplingId: data.samplingId,
            samplingFile: data.samplingFile,
            flawIsClose: data.flawIsClose,
            flawPracticalCloseTime: data.flawPracticalCloseTime,
            currency: data.currency,
            reduceLossesMoney: data.reduceLossesMoney,
            msg: data.msg,
            baseFiles: data.baseFiles || [],
            checkGetKcpInfoResults: data.checkGetKcpInfoResults || [],
            rtSamples: data.rtSamples || [],
            operationRecords: data.operationRecords || [],
          };
        });
      } else {
        formData.value = [];
      }
    } catch (error) {
      // 获取验收记录失败
      formData.value = [];
    } finally {
      loading.value = false;
    }
  };

  // 获取抽样方式文本（接收 item 参数）
  const getSamplingSourceText = (item: ReviewRecordForm): string => {
    if (!item.samplingType) return '';
    const matched = samplingSourceOptions.find((opt) => opt.value === item.samplingType);
    return matched ? matched.text : '';
  };

  // 获取缺陷是否关闭文本（接收 item 参数）
  const getFlawIsCloseText = (item: ReviewRecordForm): string => {
    if (!item.flawIsClose) return '';
    const matched = yesNoOptions.find((opt) => opt.value === item.flawIsClose);
    return matched ? matched.text : '';
  };

  const handleCancel = async () => {
    await microHelper.closeCurrent();
  };

  onMounted(async () => {
    // 获取样本模板URL
    const ctSampleInfo = getDictItemsFromCache('ct_sample') as any[];
    if (ctSampleInfo && ctSampleInfo.length > 0) {
      const urlItem = ctSampleInfo.find((item: any) => item.label === 'url' || item.itemText === 'url');
      if (urlItem) {
        sampleUrl.value = (urlItem.value || urlItem.itemValue || '') as string;
      }
    }

    await getReviewRecords();
  });
</script>

<style scoped lang="less">
  .rt-step-acceptance {
    min-height: 320px;
  }

  .acceptance-table {
    margin-top: 12px;
  }

  .sampling-section__tip {
    display: flex;
    align-items: center;
    padding: 12px 16px;
    border: 1px dashed var(--ant-color-border);
    border-radius: 4px;
    background-color: #fafafa;
  }

  .sampling-section__tip-left {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 12px;
    padding-right: 16px;
  }

  .sampling-section__tip-right {
    flex: 0 0 200px;
    display: flex;
    justify-content: flex-end;
  }

  .sampling-section__actions {
    display: flex;
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }

  .sampling-section__upload-tip {
    font-size: 12px;
    color: var(--ant-color-text-secondary);
  }

  .sampling-section__table {
    margin-top: 20px;
    background-color: #fff;
    border: 1px solid var(--ant-color-border);
    border-radius: 4px;
  }

  .sampling-section__table-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }

  .sampling-section__table-title {
    font-weight: 600;
    color: var(--ant-color-text);
  }

  .validation-section__form {
    margin-top: 24px;
    padding: 16px;
    border: 1px solid var(--ant-color-border);
    border-radius: 4px;
    background-color: #fff;
  }

  .validation-table :deep(.is-selected) {
    background-color: #e6f4ff !important;
  }
</style>
