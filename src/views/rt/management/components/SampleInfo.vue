<template>
  <cs-card :title="t('main.ct.样本信息')">
    <a-row :gutter="32">
      <CsFormItem
        :span="4"
        :label="t('main.ct.是否需要抽样')"
        v-model="modelValue.isSample"
        prop="isSample"
        required
        form-type="select"
        @change="clearValidate('isSample')"
      />
    </a-row>

    <!--{{ modelValue.rtKcpInfo.samplingId }}-->

    <!--{{ modelValue.rtKcpInfo.samplingType }}-->
    <template v-if="modelValue.isSample == '1'">
      <a-row :gutter="32">
        <CsFormItem :span="4" :label="t('main.ct.所属控制点')" v-model="modelValue.rtKcpInfo.controlPointName" disabled-item />
      </a-row>

      <a-steps direction="vertical" :current="3" class="sample-info-step" size="small">
        <a-step status="process" style="height: 78px">
          <template #description>
            <a-row :gutter="32">
              <CsFormItem
                :span="3"
                :label="t('main.ct.抽样方式')"
                v-model="modelValue.samplingType"
                form-type="radio"
                :options="samplingSourceOptions"
                required
                :disabled-item="!!modelValue.rtKcpInfo.samplingType"
                prop="samplingType"
                @change="changeSamplingType"
              />
              <a-col :span="8" v-if="['1', 1].includes(modelValue.samplingType)">
                <a-form-item
                  :label="t('main.ct.抽样方案')"
                  name="samplingId"
                  :rules="[{ required: !disabled, message: t('main.index.请选择'), trigger: 'change' }]"
                  :label-col="{ span: 8 }"
                  :wrapper-col="{ span: 16 }"
                >
                  <SamplingSelect
                    :disabled="!!modelValue.rtKcpInfo.samplingId || disabled"
                    v-model="modelValue.samplingId"
                    :name="modelValue.samplingName"
                    :default-selected-keys="[modelValue.samplingId]"
                    :check="modelValue.sampleList && modelValue.sampleList.length > 0"
                    @update:name="
                      (name) => {
                        (modelValue.samplingName = name), clearValidate('samplingId');
                      }
                    "
                  />
                </a-form-item>
              </a-col>
            </a-row>
          </template>
        </a-step>
        <a-step status="process" v-if="!disabled" style="height: 58px">
          <template #description>
            <a-col v-if="!disabled">
              <a-button type="link" style="padding: 0" @click="onDownload(sampleUrl, `${t('main.ct.样本总体清单')}.xlsx`)">
                {{ t('main.ct.请先下载样本总体清单') }}
              </a-button>
            </a-col>
          </template>
        </a-step>
        <a-step status="process" style="height: 78px">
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
                  :disabled="disabled"
                  ref="upload"
                  :upload-list="samplingFileInfo"
                  @uploads="addUploads"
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
        <a-step status="process" v-if="['1', 1].includes(modelValue.samplingType) && !disabled" style="height: 48px">
          <template #description>
            <a-col>
              <a-form-item :label-col="{ span: 2 }" :wrapper-col="{ span: 20 }">
                <div style="display: flex; align-items: center">
                  <a-button type="primary" v-if="!disabled" @click="sampling()">{{ t('main.ct.开始抽样') }}</a-button>
                </div>
              </a-form-item>
            </a-col>
          </template>
        </a-step>
      </a-steps>

      <!--<SampleTable v-model="modelValue" :test-personnel-list="modelValue.responsibilities" :disabled="disabled" :sampling-type="['2', 2].includes(modelValue.samplingType)" />-->
      <div v-if="samplingType && !disabled" style="display: flex; justify-content: end">
        <a-button type="primary" style="margin-bottom: 10px" @click="addSample">{{ t('sys.btn.新增') }}</a-button>
      </div>

      <CsTable
        :key="samplingType"
        :columns="columns"
        :data-source="modelValue.sampleList"
        :pagination="modelValue.samplingType == 1"
        :scroll-x="1500"
        :class="{ 'sample-table-form-table': samplingType && !disabled }"
      >
        <template #bodyCell="{ column, index, record }">
          <template v-if="column.key === 'index'">
            {{ index + 1 }}
          </template>
          <template v-if="samplingType && !disabled">
            <div class="editable-cell" v-if="column.key === 'theirUnit'">
              <a-form-item
                :name="['sampleList', index, 'theirUnit']"
                :rules="[{ required: true, message: t('main.index.请选择'), trigger: 'change' }]"
                style="width: 100%"
              >
                <a-select
                  v-model:value="record.theirUnit"
                  :options="modelValue.responsibilities?.map((item) => ({ value: item.unitName, label: item.unitName })) || []"
                />
              </a-form-item>
            </div>
            <div class="editable-cell" v-if="column.key === 'name'">
              <a-form-item
                :name="['sampleList', index, 'name']"
                :rules="[{ required: true, message: t('main.index.请输入'), trigger: 'change' }]"
                style="width: 100%"
              >
                <a-input v-model:value="record.name" />
              </a-form-item>
            </div>
            <div class="editable-cell" v-if="column.key === 'currency'">
              <a-form-item
                :name="['sampleList', index, 'currency']"
                :rules="[{ required: false, message: t('main.index.请选择'), trigger: 'change' }]"
                style="width: 100%"
              >
                <a-select v-model:value="record.currency" @change="setCurrency(record.currency)" allow-clear>
                  <template v-for="item in currencyOptions">
                    <a-select-option :value="item.value">{{ item.label }}</a-select-option>
                  </template>
                </a-select>
              </a-form-item>
            </div>
            <div class="editable-cell" v-if="column.key === 'amount'">
              <a-form-item
                :name="['sampleList', index, 'amount']"
                :rules="[{ required: record.currency, message: t('main.index.请输入'), trigger: 'change' }, ...priceRules]"
                style="width: 100%"
              >
                <a-input v-model:value="record.amount" />
              </a-form-item>
            </div>
            <div class="editable-cell" v-if="column.key === 'referenceNumber'">
              <a-form-item
                :name="['sampleList', index, 'referenceNumber']"
                :rules="[{ required: true, message: t('main.index.请输入'), trigger: 'change' }]"
                style="width: 100%"
              >
                <a-input v-model:value="record.referenceNumber" />
              </a-form-item>
            </div>
            <div class="editable-cell" v-if="column.key === 'explanation'">
              <a-form-item
                :name="['sampleList', index, 'explanation']"
                :rules="[{ required: true, message: t('main.index.请输入'), trigger: 'change' }]"
                style="width: 100%"
              >
                <a-input v-model:value="record.explanation" maxlength="255" />
              </a-form-item>
            </div>

            <template v-if="column.key === 'operation'">
              <a-button size="small" v-if="!disabled" type="link" @click="delSample(record, index)">{{ t('sys.btn.删除') }}</a-button>
            </template>
          </template>
        </template>
        <template #tableTotal>
          <div class="sample-table-total" v-if="!['1', 1].includes(modelValue.samplingType)">
            {{ t('main.ct.样本总数') }}：{{ modelValue.samplingNum || (modelValue.sampleList && modelValue.sampleList.length) || 0 }}
          </div>
        </template>
      </CsTable>

      <!--<a-row :gutter="32">-->
      <!--  <CsFormItem :span="4" disabled-item :label="t('main.rt.样本数量')" :model-value="modelValue.sampleList?.length"/>-->
      <!--</a-row>-->
    </template>
  </cs-card>
</template>

<script lang="ts" setup>
  import type { TableColumnsType } from 'ant-design-vue';
  import { computed, provide, ref, onMounted } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { getDictItemsFromCache, getTextFromDict } from '@/utils/dict';
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import CsUploadBtn from '@/components/CsForm/CsUploadBtn.vue';
  import SampleTable from '@/views/ct/components/SampleTable.vue';
  import { useRoute } from 'vue-router';
  import { useUserStore } from '@/store/modules/user';
  import CsCard from '@/components/CsCard/index.vue';
  import { SampleDataItem, TesterInfoDataItem } from '@/views/ct/plan/type';
  import SamplingSelect from '@/views/components/sampling/index.vue';
  import { message } from 'ant-design-vue';
  import CsTable from '@/components/CsTable/index.vue';

  import { preview } from '@/utils/file/preview';
  import { onDownload } from '@/utils/file/download';
  import microConfirm from '@/utils/microConfirm';
  import { Form } from 'ant-design-vue';
  import { samplingImportExcel } from '../api';
  import { render } from '@/utils/common/renderUtils';
  import { checkNumberFixed6 } from '@/utils/form-validate';
  import { QuestionCircleOutlined } from '@ant-design/icons-vue';

  interface Props {
    modelValue?: Record<string, any>; // 更明确的类型定义
    disabled?: boolean;
  }
  const props = withDefaults(defineProps<Props>(), {
    disabled: false,
  });

  const formRef = ref<typeof Form>();
  const upload = ref<typeof CsUploadBtn>();

  // 提供表单引用给子组件
  provide('ruleFormRef', formRef);

  const route = useRoute();
  const { t } = useI18n();
  const modalVisible = ref<boolean>(false);
  const loading = ref(false);
  const originFileObj = ref<any>(null);

  const userStore = useUserStore();

  const tableData = ref<TesterInfoDataItem[]>([]);
  // 样本信息
  const sampleUrl = ref('');

  const samplingSourceOptions = [
    { label: t('main.ct.自动'), value: '1' },
    { label: t('main.ct.手动'), value: '2' },
  ];

  // 查看详情 禁用表单
  const isDetail = computed(() => {
    return route.params.type === 'detail';
  });
  provide(
    'disabled',
    computed(() => props.disabled || isDetail.value)
  );

  const samplingType = computed(() => {
    return ['2', 2].includes(props.modelValue.samplingType);
  });

  const samplingFileInfo = computed(() => {
    if (originFileObj.value) {
      return originFileObj.value;
    } else if (props.modelValue.samplingFile && props.modelValue.samplingFileName) {
      return [
        {
          id: props.modelValue.samplingFile,
          name: props.modelValue.samplingFileName,
          url: props.modelValue.samplingFile,
        },
      ];
    }
    return [];
  });

  const currencyOptions = computed(() => getDictItemsFromCache('currency'));
  const currencyDisabledOptions = computed(() => {
    const hasCurrencyVal = props.modelValue.sampleList.find((item) => item.currency);
    if (hasCurrencyVal && hasCurrencyVal.currency) {
      return currencyOptions.value.map((item) => {
        return {
          ...item,
          disabled: item.value !== hasCurrencyVal.currency,
        };
      });
    }
    return currencyOptions.value;
  });

  const columns = computed(() => [
    // { title: t('main.ct.序号'), width: 80, dataIndex: 'index', key: 'index', fixed: 'left', align: 'center' },
    // { title: t('main.ct.样本所属组织'), dataIndex: 'theirUnit', key: 'theirUnit', width: 300 },
    { title: t('main.ct.样本名称'), dataIndex: 'name', key: 'name', width: 150 },
    { title: t('main.ct.样本索引号'), dataIndex: 'referenceNumber', key: 'referenceNumber', width: 190, ellipsis: true },
    {
      title: t('main.ct.币种'),
      dataIndex: 'currency',
      key: 'currency',
      width: 180,
      customRender: ({ text }) => {
        return render.renderSwitch(text, getDictItemsFromCache('currency'));
      },
    },
    { title: t('main.ct.金额万元'), dataIndex: 'amount', key: 'amount', width: 150 },
    { title: t('main.ct.说明'), dataIndex: 'explanation', key: 'explanation', width: 200, ellipsis: true },
    ...(samplingType.value && !props.disabled
      ? [{ title: t('main.ct.操作'), dataIndex: 'operation', key: 'operation', width: 80, align: 'center' }]
      : []),
  ]);

  const emit = defineEmits(['update:modelValue', 'clearValidate', 'loading']);

  const priceRules = computed(() => [
    {
      validator: checkNumberFixed6,
      message: t('sys.validator.请输入正确金额，最多保留六位小数'),
      trigger: 'blur',
    },
  ]);

  // 关联
  const add = () => {
    modalVisible.value = true;
  };

  // 抽样
  const sampling = async () => {
    const fileList = await upload.value?.fileList;
    if (!originFileObj.value) {
      message.info(t('main.ct.请重新上传文件'));
      return;
    }
    if (fileList.length === 0) {
      message.info(t('main.ct.请选择文件'));
      return;
    }
    if (!props.modelValue.samplingId) {
      message.info(t('main.ct.请选择抽样方案'));
      return;
    }
    // const unitNames = props.modelValue.responsibilities?.map((item) => item.brandName || item.unitName);
    // if (!unitNames || props.modelValue.responsibilities?.length === 0 || props.modelValue.responsibilities?.length > unitNames.length) {
    //   message.info(t('main.ct.请选择测试人员信息'));
    //   return;
    // }
    if (props.modelValue.sampleList && props.modelValue.sampleList.length > 0) {
      const isSubmit = await microConfirm.confirmSubmission(t('main.ct.本次抽样将对上次抽样的样本进行覆盖是否继续'));
      if (!isSubmit) return;
    }

    const [file] = fileList;

    const formData = new FormData();
    formData.append('file', file.originFileObj);

    const params = {
      samplingId: props.modelValue.samplingId,
      // unitNames: props.modelValue.responsibilities?.map((item) => item.brandName || item.unitName), // brandName/unitName
    };

    const paramBlob = new Blob([JSON.stringify(params)], {
      type: 'application/json',
    });
    formData.append('param', paramBlob, 'param.json');
    formData.append('parseParams', JSON.stringify(params));

    const headers = {
      'Content-Type': 'multipart/form-data',
    };
    try {
      emit('loading', true, t('main.ct.抽样中'));
      const res = await samplingImportExcel(formData, headers);
      props.modelValue.sampleList = res;
      props.modelValue.samplingNum = props.modelValue.sampleList.length;
    } catch (error) {
      emit('loading', false);
    } finally {
      emit('loading', false);
    }
  };

  // 删除
  const del = async (record: any, index: number) => {
    const isDel = await microConfirm.confirmDelete();
    if (!isDel) return;
    tableData.value.splice(index, 1);
  };

  const delSample = async (record: SampleDataItem, index: number) => {
    const isDel = await microConfirm.confirmDelete();
    if (!isDel) return;
    props.modelValue.sampleList.splice(index, 1);
    props.modelValue.samplingNum = props.modelValue.sampleList.length;
  };

  const addSample = () => {
    const newItem: Partial<SampleDataItem> = {
      theirUnit: '',
      name: '',
      currency: '',

      referenceNumber: '',
      explanation: '',
    };
    props.modelValue.sampleList.push(newItem);
    props.modelValue.samplingNum = props.modelValue.sampleList.length;
  };

  const addUploads = async (fileList) => {
    if (fileList.length === 0) {
      props.modelValue.samplingFile = '';
      props.modelValue.samplingFileName = '';
    }
    const uploadCompleted = fileList.every((item) => item.status === 'done');
    if (!uploadCompleted) return;
    const [file] = fileList;
    originFileObj.value = file;

    props.modelValue.samplingFile = file.response.result.url;
    props.modelValue.samplingFileName = file.response.result.name;
  };

  const setCurrency = (value) => {
    if (value) {
      props.modelValue.sampleList = props.modelValue.sampleList.map((item) => {
        return {
          ...item,
          currency: value,
        };
      });
    }
  };

  const clearValidate = async (fieldName: string) => {
    emit('clearValidate', fieldName);
    await clearSampling();
  };

  const clearSampling = async () => {
    props.modelValue.sampleList = [];
  };

  const changeSamplingType = async () => {
    props.modelValue.samplingId = '';
    props.modelValue.samplingName = '';
    props.modelValue.samplingNum = '';
    props.modelValue.sampleList = [];
    await clearValidate('samplingType');
  };

  onMounted(async () => {
    const ctSampleInfo = getDictItemsFromCache('ct_sample');
    if (ctSampleInfo && ctSampleInfo.length > 0) {
      sampleUrl.value = ctSampleInfo?.find((item) => item.value === 'url')?.label;
    }
  });
</script>

<style lang="less">
  .tester-info {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;

    .remarks {
      color: #ed6f6f;
    }
  }

  .sample-table-form-table {
    .ant-table-row {
      .ant-table-cell {
        padding: 0 10px !important;
      }
      .editable-cell {
        padding: 24px 0 0 !important;
      }
    }
    .mb0 {
      .ant-form-item {
        margin-bottom: 0 !important;
      }
    }
  }
  .sample-table-total {
    border: 1px solid #f0f0f0;
    border-top: 0;
    padding: 8px;
  }

  .sample-info-step {
    .ant-steps-item-description {
      margin-bottom: 20px;
    }
    .ant-steps-item-description,
    .ant-steps-item-container {
      cursor: auto;
    }
  }
  .ant-steps-item:first-child,
  .ant-steps-item:last-child {
    .ant-steps-item-description {
      margin-bottom: 0;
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
    .custom-file-list,
    .ant-upload-list {
      margin-left: -110px;
    }
  }
  .custom-file-list {
    pointer-events: none;
    color: @text-color-call-out;
  }
</style>
