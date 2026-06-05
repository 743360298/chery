<template>
  <cs-card :title="title" :required="required" :is-card="isCard">
    <div class="upload-file" :style="`margin-bottom: ${marginBottom}px;`">
      <div v-if="showAdd && !disabled" class="header-upload">
        <div style="display: flex; align-items: center">
          <CsUploadBtn @uploads="addUploads" :max-count="limit" :uploaded-num="tableDataLength" layout="button" />
          <div style="color: #ed6f6f; margin-left: 8px"
            >{{ t('main.ct.单个文件最大100M') }}；{{ t('main.ct.支持上传文件类型：xlsx,pdf,doc,ppt,jpg等') }}</div
          >
        </div>
        <a-form-item
          v-if="required"
          :name="prop"
          :rules="[{ required: required, message: `${t('sys.form.请上传')}${title}`, trigger: 'change' }]"
          class="form-item-h0"
        />
      </div>

      <CsTable bordered :columns="columns" :data-source="tableData" :show-index-column="false" :pagination="false">
        <template #bodyCell="{ column, index, record }">
          <template v-if="column.key === 'index'">
            {{ index + 1 }}
          </template>
          <template v-if="column.key === 'uploadDepartment'">
            {{ record.uploadDepartmentDictText || record.sysOrgCode_dictText || record.uploadDepartment }}
          </template>
          <template v-if="column.key === 'createBy'">
            {{ record.createBy_dictText || record.createBy }}
          </template>
          <template v-if="column.key === 'operation'">
            <a-button size="small" type="link" @click="preview(record.attachmentId)">{{ t('sys.btn.预览') }}</a-button>
            <a-button size="small" type="link" @click="onDownload(record.attachmentId)">{{ t('sys.btn.下载') }}</a-button>
            <a-button size="small" v-if="!disabled" type="link" @click="del(record, index)">{{ t('sys.btn.删除') }}</a-button>
          </template>
        </template>
      </CsTable>
    </div>
  </cs-card>

  <a-modal v-model:open="open" :title="editIndex === -1 ? t('sys.btn.新增') : t('sys.btn.编辑')" @ok="handleOk" width="600px">
    <a-form
      ref="ruleFormRef"
      :model="formState"
      name="basic"
      :label-col="{ span: 6 }"
      :wrapper-col="{ span: 12 }"
      autocomplete="off"
      style="margin-top: 10px"
    >
      <CsFormItem :span="1" :label="t('layout.company.创建人')" v-model="formState.createBy" disabled-item />
      <CsFormItem :span="1" :label="t('layout.company.创建时间')" v-model="formState.createTime" disabled-item />
      <CsFormItem :span="1" :label="t('layout.company.上传部门')" v-model="formState.uploadDepartment" disabled-item />
      <a-form-item name="attachments" :rules="[{ required: true, message: t('sys.form.请上传文件') }]">
        <template #label>
          {{ t('layout.company.上传文件') }}
          <a-tooltip>
            <template #title>{{ t('layout.company.最多上传') }} {{ limit }} {{ t('layout.company.个文件') }}</template>
            <span style="margin: 0 3px"><ExclamationCircleOutlined /></span>
          </a-tooltip>
        </template>
        <CsUploadBtn :key="open" @uploads="handleUploads" :max-count="limit" show-upload-list :uploaded-num="tableData.length" />
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup lang="ts">
  import CsTable from '@/components/CsTable/index.vue';
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import CsUploadBtn from '@/components/CsForm/CsUploadBtn.vue';
  import { defineProps, withDefaults, ref, reactive, watch, computed, nextTick } from 'vue';
  import type { TableColumnsType, UploadChangeParam } from 'ant-design-vue';
  import { ExclamationCircleOutlined } from '@ant-design/icons-vue';
  import { cloneDeep } from 'lodash-es';
  import { useUserStore } from '@/store/modules/user';
  import { getToken } from '@/utils/auth';
  import dayjs from 'dayjs';
  import { Form, message } from 'ant-design-vue';
  import { preview } from '@/utils/file/preview';
  import { onDownload } from '@/utils/file/download';
  import { useI18n } from '@/hooks/web/useI18n';
  import CsCard from '@/components/CsCard/index.vue';

  const { t } = useI18n();

  interface Props {
    addTitle?: string;
    title: string;
    required?: boolean;
    disabled?: boolean;
    showAdd?: boolean;
    isCard?: boolean;
    showOperation?: boolean;
    limit?: number;
    marginBottom?: number;
    bizPath?: string;
    prop?: string;
    modelValue: any;
  }
  const props = withDefaults(defineProps<Props>(), {
    addTitle: '新增',
    limit: 1,
    marginBottom: 0,
    bizPath: 'temp',
    showAdd: true,
    showOperation: true,
    isCard: true,
    disabled: false,
    prop: '',
  });

  const ruleFormRef = ref<typeof Form>();
  const userStore = useUserStore();
  const open = ref<boolean>(false);
  const loading = ref<boolean>(false);
  const editIndex = ref<number>(-1);
  const uploadAction = '/chery/sys/common/cssz/upload';
  const headers = { 'X-Access-Token': getToken() };

  interface FormState {
    attachmentId: string;
    attachmentName: string;
    fileType: string;
    uploadDepartment: string;
    createBy: string;
    createTime: string;
    uploadDepartmentDictText: string;
    attachments: any[];
  }

  const formState = reactive<FormState>({
    attachmentId: '',
    attachmentName: '',
    fileType: '',
    uploadDepartment: '',
    createBy: '',
    createTime: '',
    uploadDepartmentDictText: '',
    attachments: [],
  });

  const columns = computed<TableColumnsType>(() => {
    const baseColumns: TableColumnsType = [
      { title: t('layout.change.序号'), width: 80, dataIndex: 'index', key: 'index', fixed: 'left', align: 'center' },
      { title: t('layout.change.附件名称'), dataIndex: 'attachmentName', key: '2' },
      { title: t('layout.change.附件类型'), dataIndex: 'fileType', key: '2' },
      { title: t('layout.change.上传人'), dataIndex: 'createBy', key: 'createBy' },
      { title: t('layout.change.上传时间'), dataIndex: 'createTime', key: '2' },
      ...(props.showOperation ? [{ title: t('layout.change.操作'), key: 'operation', width: 180, fixed: 'right' }] : []),
    ];

    // 只有在非禁用状态下才显示操作列
    // if (!props.disabled) {
    //   baseColumns.push({ title: '操作', key: 'operation', width: 100, fixed: 'right' });
    // }

    return baseColumns;
  });

  interface DataItem {
    key: number;
    createBy: string;
    createTime: string;
    uploadDepartment: string;
    attachmentName: string;
    fileType?: string;
    attachmentId: string;
  }

  const tableData = ref<DataItem[]>([]);
  const fileList = ref([]);

  const emit = defineEmits(['update:modelValue', 'change']);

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

  const tableDataLength = computed(() => {
    return (tableData.value && tableData.value.length) || 0;
  });

  const isUpdatingFromProps = ref(false);

  watch(
    () => props.modelValue,
    (newVal) => {
      if (isUpdatingFromProps.value) {
        return;
      }
      if (newVal && Array.isArray(newVal)) {
        // 确保每个数据项都有 fileType，如果没有则从 attachmentName 中提取
        const processedData = newVal.map((item) => {
          if (!item.fileType && item.attachmentName) {
            return {
              ...item,
              fileType: getFileType(item.attachmentName),
            };
          }
          return item;
        });
        // 检查长度和内容是否真的需要更新
        const needsUpdate =
          processedData.length !== tableData.value.length ||
          processedData.some((item, index) => {
            const existing = tableData.value[index];
            return (
              !existing ||
              item.attachmentId !== existing.attachmentId ||
              item.attachmentName !== existing.attachmentName ||
              item.fileType !== existing.fileType
            );
          });
        if (needsUpdate) {
          isUpdatingFromProps.value = true;
          tableData.value = processedData;
          nextTick(() => {
            isUpdatingFromProps.value = false;
          });
        }
      } else {
        if (tableData.value.length !== 0) {
          isUpdatingFromProps.value = true;
          tableData.value = [];
          nextTick(() => {
            isUpdatingFromProps.value = false;
          });
        }
      }
    },
    { immediate: true, deep: true }
  );

  watch(
    () => tableData.value,
    (newVal) => {
      if (isUpdatingFromProps.value) {
        return;
      }
      emit('update:modelValue', newVal);
    },
    { deep: true }
  );

  const onAddItem = () => {
    if (editIndex.value !== -1) {
      tableData.value[editIndex.value] = cloneDeep(formState);
    } else {
      // tableData.value.push(cloneDeep(formState));

      for (const item of formState.attachments) {
        const dataItem = {
          attachmentName: item.attachmentName,
          attachmentId: item.attachmentId,
          fileType: item.fileType,
          createBy: formState.createBy || userStore.userInfo.realname,
          createTime: formState.createTime || dayjs().format('YYYY-MM-DD HH:mm:ss'),
          uploadDepartmentDictText: formState.uploadDepartmentDictText || userStore.userInfo.orgCodeDictText,
          uploadDepartment: formState.uploadDepartment || userStore.userInfo.orgCodeDictText,
        };
        if (tableData.value.length < props.limit) {
          tableData.value.push(cloneDeep(dataItem));
        } else {
          message.info(t('layout.company.最多上传') + props.limit + t('layout.company.个文件'));
          break;
        }
      }
    }
  };

  const addUploads = async (fileList) => {
    const uploadCompleted = fileList.every((item) => item.status === 'done');
    if (!uploadCompleted) {
      return;
    }
    formState.attachments = fileList.map((item) => {
      return {
        attachmentName: item.name || item.response.result.name,
        attachmentId: item.url || item.response.result.url,
      };
    });
    onAddItem();
  };

  const handleUploads = async (fileList) => {
    const uploadCompleted = fileList.every((item) => item.status === 'done');
    if (!uploadCompleted) {
      return;
    }
    formState.attachments = fileList.map((item) => {
      return {
        attachmentName: item.name || item.response.result.name,
        attachmentId: item.url || item.response.result.url,
      };
    });
  };

  const handleChange = (data: UploadChangeParam) => {
    if (data) {
      formState.attachmentName = data.attachmentName;
      formState.attachmentId = data.attachmentId;
    }
  };

  const showModal = (row, index) => {
    if (props.limit <= tableData.value.length) {
      message.info(`${t('sys.form.最多上传')} ${props.limit} ${t('sys.form.个文件')}`);
      return;
    }
    if (row) {
      editIndex.value = index;
      Object.assign(formState, cloneDeep(row));
    } else {
      editIndex.value = -1;
      const params = {
        createBy: userStore.userInfo.realname,
        uploadDepartment: userStore.userInfo.orgCodeDictText,
        createTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
        attachmentName: '',
        fileType: '',
        attachmentId: '',
      };
      fileList.value = [];
      Object.assign(formState, cloneDeep(params));
    }
    open.value = true;
  };
  const del = (row, index) => {
    tableData.value.splice(index, 1);
  };

  const handleOk = async (e: MouseEvent) => {
    if (formState.attachments.length + tableData.value.length > props.limit) {
      message.info(`${t('sys.form.最多上传')} ${props.limit} ${t('sys.form.个文件')}`);
      return;
    }
    onAddItem();
    await nextTick();
    ruleFormRef.value && (await ruleFormRef.value.resetFields());
    open.value = false;
  };
</script>

<style lang="less">
  .upload-file {
    width: 100%;

    .header-upload {
      border-bottom: solid 1px #efefef;
      width: 100%;
      padding: 8px;
    }

    .form-item-h0 {
      margin-bottom: 0 !important;

      .ant-form-item {
        margin-bottom: 0 !important;
      }

      .ant-form-item-control-input {
        min-height: 0 !important;
      }
    }
  }
</style>
