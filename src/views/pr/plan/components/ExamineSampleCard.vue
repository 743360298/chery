<template>
  <cs-card :title="t('main.pr.样本信息')">
    <a-row :gutter="16" style="margin-bottom: 16px">
      <CsFormItem
        :span="3"
        :label="t('main.pr.是否有样本')"
        v-model="internalIsHaveSample"
        form-type="select"
        :options="yesNoOptions"
        :disabled-item="props.disabled"
        :prop="'isHaveSample'"
        :rules="[{ required: true, message: t('main.pr.请选择是否有样本'), trigger: 'change' }]"
      />
    </a-row>
    <div v-if="showSampleSection" class="examine-sample-card">
      <!-- 审视样本上传 -->
      <div class="upload-section">
        <a-steps direction="vertical" size="small">
          <a-step :title="t('main.pr.下载样本总体清单')">
            <template #description>
              <a-button type="link" style="padding: 0" @click="onDownload(sampleTemplateUrl, `${t('main.pr.样本总体清单')}.xlsx`)">
                {{ t('main.pr.请先下载样本总体清单') }}
              </a-button>
            </template>
          </a-step>
          <a-step :title="t('main.pr.上传审视样本')">
            <template #description>
              <CsUploadBtn
                :disabled="disabled"
                :upload-list="reviewSampleFileInfo"
                @uploads="handleUploads"
                @remove="handleRemoveSampleFile"
                :max-count="1"
                layout="button"
                file-list-display="external"
              >
                <template #fileList="{ fileList, handleRemove, handlePreview }">
                  <div v-if="fileList && fileList.length > 0" class="ant-upload-list ant-upload-list-text" style="margin-top: 8px">
                    <div class="ant-upload-list-item ant-upload-list-item-done">
                      <span class="ant-upload-icon">
                        <PaperClipOutlined />
                      </span>
                      <span class="ant-upload-list-item-name" @click="handlePreview(fileList[0])">
                        {{ fileList[0].attachmentName || fileList[0].name }}
                      </span>
                      <span class="ant-upload-list-item-actions">
                        <a-button type="link" size="small" style="padding: 0; color: #1890ff" @click="handleDownloadSampleFile(fileList[0])">
                          ({{ t('sys.btn.下载') }})
                        </a-button>
                        <a-button v-if="!disabled" type="link" size="small" style="padding: 0" @click="handleRemove(fileList[0])">
                          <DeleteOutlined />
                        </a-button>
                      </span>
                    </div>
                  </div>
                </template>
              </CsUploadBtn>
            </template>
          </a-step>
        </a-steps>
      </div>

      <!-- 样本明细 -->
      <div class="sample-details-section">
        <div class="sample-details-header">
          <span class="section-title">{{ t('main.pr.样本明细') }}</span>
        </div>

        <div class="sample-table-wrapper">
          <CsTable :columns="tableColumns" :data-source="sampleListAll" :pagination="true" :scroll-x="1200">
            <template #bodyCell="{ column, index, record }">
              <!-- <template v-if="column.key === 'index'">
                {{ index + 1 }}
              </template> -->
              <template v-if="column.key === 'action'">
                <a-button v-if="!disabled" type="link" danger @click="handleRemoveRow(index)">
                  {{ t('main.btn.删除') }}
                </a-button>
              </template>
            </template>
          </CsTable>
        </div>
      </div>

      <!-- 样本数量 -->
      <div class="sample-count-section">
        <a-row :gutter="16">
          <a-col :span="24" style="margin-bottom: 5px">
            <span class="count-label">{{ t('main.pr.样本数量：') }}</span>
          </a-col>
          <a-col :span="4">
            <a-input :value="sampleCount" readonly :disabled="true" />
          </a-col>
        </a-row>
      </div>

      <div v-if="props.validationError" class="error-tip">{{ props.validationError }}</div>
    </div>
  </cs-card>
</template>

<script setup lang="ts">
  import { ref, computed, watch } from 'vue';
  // @ts-ignore
  import CsCard from '@/components/CsCard/index.vue';
  // @ts-ignore
  import CsUploadBtn from '@/components/CsForm/CsUploadBtn.vue';
  // @ts-ignore
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import CsTable from '@/components/CsTable/index.vue';
  import { getDictItemsFromCache } from '@/utils/dict';
  import { onDownload } from '@/utils/file/download';
  import { useI18n } from '@/hooks/web/useI18n';
  import { PaperClipOutlined, DeleteOutlined } from '@ant-design/icons-vue';

  // 统一下拉容器，挂载到 body，避免表格滚动影响
  interface SampleItem {
    id?: string;
    regionName?: string;
    countryName?: string;
    companyName?: string;
    unitId?: string;
    organizationPath?: string[]; // 组织架构级联路径
    sampleOrg?: string;
    sampleName?: string;
    sampleIndex?: string;
    currency?: string;
    money?: string;
    remark?: string;
    isShow?: number; // 1 展示，0 不展示
  }

  interface OptionItem {
    label: string;
    value: string | number;
  }

  interface Props {
    modelValue?: {
      reviewSample?: any[];
      sampleList?: SampleItem[];
    };
    disabled?: boolean;
    organizationData?: {
      regionName?: string;
      countryName?: string;
      companyName?: string;
      unitId?: string;
    };
    regionOptions?: OptionItem[];
    countryOptions?: OptionItem[];
    companyOptions?: OptionItem[];
    unitOptions?: OptionItem[];
    validationError?: string;
    sampleUrl?: string;
    isHaveSample?: number | string;
  }

  const { t } = useI18n();

  const props = withDefaults(defineProps<Props>(), {
    modelValue: () => ({
      reviewSample: [],
      sampleList: [],
    }),
    disabled: false,
    organizationData: () => ({
      regionName: '',
      countryName: '',
      companyName: '',
      unitId: '',
    }),
    regionOptions: () => [],
    countryOptions: () => [],
    companyOptions: () => [],
    unitOptions: () => [],
    validationError: '',
    sampleUrl: '',
  });

  const emit = defineEmits(['update:modelValue', 'change', 'fetch-sample-file', 'update:isHaveSample', 'clearValidate']);

  // 默认模板地址（与 CT 模块一致）
  const defaultSampleUrl = '/ct/plan/sample-template';

  // 模板地址：优先使用 props.sampleUrl，其次字典 ct_sample（value=url），最后默认地址
  const sampleTemplateUrl = computed(() => {
    if (props.sampleUrl) return props.sampleUrl;
    const dictItems = (getDictItemsFromCache('pr_sample') || []) as any[];
    const found = dictItems.find((item) => item?.value === 'url' || item?.itemValue === 'url');
    return found?.label || found?.text || found?.itemText || defaultSampleUrl;
  });

  const internalIsHaveSample = computed({
    get: () => props.isHaveSample ?? '',
    set: (val: any) => {
      emit('update:isHaveSample', val);
      // 当用户选择后，通知父组件清除该字段的校验错误（避免选择时验证器在 model 更新前触发显示错误）
      emit('clearValidate');
    },
  });

  const showSampleSection = computed(() => internalIsHaveSample.value === 1 || internalIsHaveSample.value === '1');

  const yesNoOptions = computed(() => [
    { text: t('main.basic.是'), value: '1' },
    { text: t('main.basic.否'), value: '0' },
  ]);

  // 审视样本文件信息（上传组件使用）
  const reviewSampleFileInfo = ref<any[]>([]);

  // 样本明细列表（全部由上传解析结果填充）
  const sampleListAll = ref<SampleItem[]>([]);

  // 币种选项
  const currencyOptions = computed(() => {
    const dictItems = getDictItemsFromCache('currency') || [];
    return dictItems.map((item: any) => ({
      label: item.text || item.label,
      text: item.text || item.label,
      value: item.value,
    }));
  });

  // 样本数量（自动计算）
  const sampleCount = computed(() => sampleListAll.value.length);

  // 表格列配置
  const tableColumns = computed(() => [
    {
      title: t('main.pr.样本名称'),
      dataIndex: 'sampleName',
      key: 'sampleName',
      align: 'center',
      width: 150,
    },
    {
      title: t('main.pr.样本索引号'),
      dataIndex: 'sampleIndex',
      key: 'sampleIndex',
      align: 'center',
      width: 150,
    },
    {
      title: t('main.basic.币种'),
      dataIndex: 'currency',
      key: 'currency',
      align: 'center',
      width: 120,
    },
    {
      title: t('main.pr.金额'),
      dataIndex: 'money',
      key: 'money',
      align: 'center',
      width: 150,
    },
    {
      title: t('main.basic.说明'),
      dataIndex: 'remark',
      key: 'remark',
      align: 'center',
      width: 200,
    },
    ...(!props.disabled
      ? [
          {
            title: t('main.basic.操作'),
            dataIndex: 'action',
            key: 'action',
            align: 'center',
            width: 100,
            fixed: 'right',
          },
        ]
      : []),
  ]);

  /**
   * 根据 value 查找对应的 label
   */
  const findLabelByValue = (value: string | number | undefined, options: OptionItem[]): string => {
    if (value === undefined || value === null || value === '') return '';
    if (!options || options.length === 0) return String(value);
    const strVal = String(value);
    // 先按 value 匹配
    const byValue = options.find((item) => String(item.value) === strVal);
    if (byValue) return byValue.label;
    // 再按 label 匹配（兼容直接传中文明文，如"人民币"）
    const byLabel = options.find((item) => item.label === strVal);
    return byLabel?.label || strVal;
  };

  // 处理上传
  const handleUploads = (fileList: any[]) => {
    // 清空场景
    if (!fileList || fileList.length === 0) {
      reviewSampleFileInfo.value = [];
      emitUpdate([]);
      return;
    }

    // 只有全部完成（done）才处理
    const uploadCompleted = fileList.every((item: any) => item.status === 'done');
    if (!uploadCompleted) return;

    const [file] = fileList;
    reviewSampleFileInfo.value = [file];

    // 参考 SampleInfo 的写法，优先取接口返回的字段
    const attachmentId = file.response?.result?.url || file.url || '';
    const attachmentName = file.response?.result?.name || file.name || '';
    const fileSize = file.response?.result?.fileSize || file.fileSize || file.fileSizeBytes || '';

    emitUpdate([
      {
        attachmentId,
        attachmentName,
        fileSize,
        raw: file,
      },
    ]);

    // 通知父组件调用样本文件获取接口，传递原始文件与附件信息
    emit('fetch-sample-file', {
      attachmentId,
      attachmentName,
      file,
    });
  };

  // 下载样本文件
  const handleDownloadSampleFile = (file: any) => {
    if (!file) return;
    const attachmentId = file.attachmentId || file.id || file.url || file.response?.result?.url;
    const attachmentName = file.attachmentName || file.name || file.response?.result?.name || t('main.ct.样本总体清单');
    if (!attachmentId) return;
    onDownload(attachmentId, attachmentName);
  };

  // 删除当前已上传的样本文件
  const handleRemoveSampleFile = () => {
    reviewSampleFileInfo.value = [];
    emitUpdate([]);
  };

  // 删除行：直接从样本明细中移除
  const handleRemoveRow = (index: number) => {
    if (index < 0 || index >= sampleListAll.value.length) return;
    sampleListAll.value.splice(index, 1);
    emitUpdate();
  };

  // 发送更新事件
  const emitUpdate = (reviewSampleOverride?: any[]) => {
    if (isSyncing.value) return;
    const updatedValue = {
      reviewSample: reviewSampleOverride ?? reviewSampleFileInfo.value,
      sampleList: sampleListAll.value,
    };
    emit('update:modelValue', updatedValue);
    emit('change', updatedValue);
  };

  // 是否正在同步数据（避免循环更新）
  const isSyncing = ref(false);

  // 监听 modelValue 变化
  watch(
    () => props.modelValue,
    (newVal) => {
      if (isSyncing.value) return;
      if (newVal) {
        isSyncing.value = true;
        reviewSampleFileInfo.value = newVal.reviewSample || [];
        sampleListAll.value = (newVal.sampleList || []).map((item: any) => ({
          ...item,
        }));
        isSyncing.value = false;
      }
    },
    { immediate: true, deep: true }
  );
</script>

<style scoped lang="less">
  .examine-sample-card {
    .upload-section {
      margin-bottom: 24px;

      .upload-label {
        display: inline-block;
        line-height: 32px;
        font-weight: 500;
      }
    }

    .sample-details-section {
      margin-bottom: 24px;

      .sample-table-wrapper {
        width: 100%;
      }

      .sample-details-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16px;

        .section-title {
          font-size: 14px;
          font-weight: 600;
        }
      }

      .cascading-selects {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
    }

    .sample-count-section {
      margin-top: 16px;
    }
  }

  .error-tip {
    margin-top: 8px;
    color: #ff4d4f;
  }
</style>
