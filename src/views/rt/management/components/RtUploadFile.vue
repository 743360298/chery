<template>
  <!-- 根据 showCard 属性决定是否渲染外层 CsCard 组件 -->
  <component :is="showCard ? CsCard : 'div'" v-bind="showCard ? { title, required } : {}">
    <div class="upload-file" :style="`margin-bottom: ${marginBottom}px;`">
      <div v-if="!disabled" class="header-upload">
        <div style="display: flex; align-items: center">
          <CsUploadBtn @uploads="addUploads" :max-count="limit ?? undefined" :uploaded-num="tableDataLength" layout="button" />
          <!-- <div style="color: #ed6f6f; margin-left: 8px"
            >{{ t('layout.company.单个文件最大：100M') }}；{{ t('layout.company.支持上传文件类型：xlsx,pdf,doc,ppt,jpg等') }}</div
          > -->
        </div>
        <a-form-item
          v-if="required"
          :name="prop"
          :rules="[{ required: required, message: `${t('sys.form.请上传')}${title}`, trigger: 'change' }]"
          class="form-item-h0"
        />
      </div>
      <BasicTable @register="registerTable">
        <!--字段回显插槽-->
        <!-- <template v-slot:bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'index'">
            {{ record.index }}
          </template>
<template v-if="column.dataIndex === 'uploadDepartment'">
            {{ record.uploadDepartmentDictText || record.sysOrgCode_dictText || record.uploadDepartment }}
          </template>
</template> -->
        <!--操作栏回显插槽-->
        <template #action="{ record }">
          <TableAction :actions="getTableAction(record)" :dropDownActions="getDropDownAction(record)" />
        </template>
      </BasicTable>
    </div>
  </component>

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
            <!-- <template #title>{{ t('layout.company.最多上传') }} {{ limit }} {{ t('layout.company.个文件') }}</template>
      -->
            <span style="margin: 0 3px">
              <ExclamationCircleOutlined />
            </span>
          </a-tooltip>
        </template>
        <CsUploadBtn :key="open ? 1 : 0" @uploads="handleUploads" :max-count="limit ?? undefined" show-upload-list :uploaded-num="tableData.length" />
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup lang="ts">
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import CsUploadBtn from '@/components/CsForm/CsUploadBtn.vue';
  import { ref, reactive, watch, computed, nextTick, h } from 'vue';
  import { ExclamationCircleOutlined } from '@ant-design/icons-vue';
  import { cloneDeep } from 'lodash-es';
  import { useUserStore } from '@/store/modules/user';
  import dayjs from 'dayjs';
  import { Form, message, Modal, Tooltip } from 'ant-design-vue';
  import { preview } from '@/utils/file/preview';
  import { onDownload } from '@/utils/file/download';
  import { useI18n } from '@/hooks/web/useI18n';
  import CsCard from '@/components/CsCard/index.vue';
  import { BasicTable, TableAction, ActionItem, BasicColumn } from '@/components/Table';
  import { useListPage } from '@/hooks/system/useListPage';

  const { t } = useI18n();

  interface Props {
    addTitle?: string;
    title: string;
    required?: boolean;
    disabled?: boolean;
    showAdd?: boolean;
    isCard?: boolean;
    limit?: number; // undefined 表示不限制
    marginBottom?: number;
    bizPath?: string;
    prop?: string;
    modelValue: any;
    stage?: string; // 阶段标识，用于标记附件所属阶段
    hideOperationColumn?: boolean; // 是否隐藏操作列
    showCard?: boolean; // 是否显示外层 CsCard
    columns?: BasicColumn[];
  }
  const props = withDefaults(defineProps<Props>(), {
    addTitle: '新增',
    limit: undefined, // 默认为不限制
    marginBottom: 0,
    bizPath: 'temp',
    showAdd: true,
    isCard: true,
    disabled: false,
    prop: '',
    stage: undefined,
    hideOperationColumn: false,
    showCard: true, // 默认显示
    columns: undefined,
  });

  const ruleFormRef = ref<typeof Form>();
  const userStore = useUserStore();
  const open = ref<boolean>(false);
  const editIndex = ref<number>(-1);

  interface FormState {
    attachmentId: string;
    attachmentName: string;
    uploadDepartment: string;
    uploadDepartmentDictText: string;
    fileType: string;
    createBy: string;
    createTime: string;
    attachments: any[];
  }

  const formState = reactive<FormState>({
    attachmentId: '',
    attachmentName: '',
    uploadDepartment: '',
    uploadDepartmentDictText: '',
    fileType: '',
    createBy: '',
    createTime: '',
    attachments: [],
  });

  // Process table data to add index
  const processedTableData = computed(() => {
    return tableData.value.map((item, index) => ({
      ...item,
      index: index + 1,
    }));
  });

  const rtManagementColumns: BasicColumn[] = [
    {
      title: t('main.rt.序号'),
      dataIndex: 'index',
      width: 60,
      align: 'center',
      ellipsis: true,
      customRender: ({ index }: { index: number }) => index + 1,
    },
    {
      title: t('layout.change.附件名称'),
      dataIndex: 'attachmentName',
      width: 250,
      align: 'center',
      ellipsis: true,
    },
    {
      title: t('layout.change.附件类型'),
      dataIndex: 'fileType',
      width: 150,
      align: 'center',
      ellipsis: true,
    },
    // {
    //   title: t('layout.change.上传部门'),
    //   dataIndex: 'uploadDepartment',
    //   width: 150,
    //   align: 'center',
    //   ellipsis: true,
    // },

    {
      title: t('layout.change.上传人'),
      width: 150,
      dataIndex: 'createBy',
      align: 'center',
      ellipsis: true,
    },
    {
      title: t('layout.change.上传时间'),
      width: 180,
      dataIndex: 'createTime',
      align: 'center',
      ellipsis: true,
    },
  ];

  const actionColumn = {
    width: 160,
    fixed: 'right',
    title: t('layout.company.操作'),
    dataIndex: 'action',
    slots: { customRender: 'action' },
    align: 'center', // ✅ 在这里设置对齐方式
    customHeaderCell: () => ({
      class: 'rt-table-action-header',
    }),
  };

  /**
   * 表格上下文
   */
  const tableColumns = computed<BasicColumn[]>(() => {
    if (props.columns && props.columns.length > 0) {
      return props.columns;
    }
    return rtManagementColumns;
  });

  const { tableContext } = useListPage({
    tableProps: {
      columns: tableColumns,
      dataSource: processedTableData, //
      canResize: true,
      showTableSetting: false,
      actionColumn: actionColumn,
      showActionColumn: !props.hideOperationColumn,
      maxHeight: 230,
    },
  });

  const [registerTable, { setProps }] = tableContext;

  // 监听 hideOperationColumn 属性变化，动态更新操作列
  watch(
    () => props.hideOperationColumn,
    (val) => {
      setProps({
        showActionColumn: !val,
      });
    }
  );

  /**
   * 操作栏
   */
  function buildActionList(record) {
    const actions: ActionItem[] = [];

    // 预览按钮
    actions.push({
      label: t('sys.btn.预览'),
      onClick: () => preview(record.attachmentId),
    });

    // 下载按钮
    actions.push({
      label: t('sys.btn.下载'),
      onClick: () => onDownload(record.attachmentId, record.attachmentName),
    });

    // 删除按钮（仅在非禁用状态下显示）
    if (!props.disabled) {
      actions.push({
        label: t('sys.btn.删除'),
        onClick: () => {
          Modal.confirm({
            title: t('main.index.提示'),
            content: t('main.index.删除后无法恢复！确定删除该文件吗？'),
            onOk: () => del(record),
          });
        },
      });
    }

    return actions;
  }

  function splitActions(actions: ActionItem[]) {
    if (actions.length <= 3) {
      return {
        actions,
        dropDownActions: [],
      };
    }
    return {
      actions: actions.slice(0, 1),
      dropDownActions: actions.slice(1),
    };
  }

  function getTableAction(record): ActionItem[] {
    const allActions = buildActionList(record);
    return splitActions(allActions).actions;
  }

  /**
   * 下拉操作栏
   */
  function getDropDownAction(record): ActionItem[] {
    const allActions = buildActionList(record);
    return splitActions(allActions).dropDownActions;
  }

  interface DataItem {
    key?: string | number;
    createBy: string;
    createTime: string;
    uploadDepartment: string;
    uploadDepartmentDictText?: string;
    attachmentName: string;
    attachmentId: string;
    fileType?: string;
    stage?: string; // 阶段标识
  }

  const tableData = ref<DataItem[]>([]);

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

  // 标志位，防止循环更新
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
      // 如果是从 props 更新来的，不 emit，避免循环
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
      for (const item of formState.attachments) {
        const userInfo = userStore.userInfo;
        const dataItem: any = {
          key: `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
          attachmentName: item.attachmentName,
          attachmentId: item.attachmentId,
          fileType: item.fileType || getFileType(item.attachmentName),
          fileSize: item.fileSize || '', // 添加 fileSize 字段
          createBy: formState.createBy || userInfo?.realname || '',
          createTime: formState.createTime || dayjs().format('YYYY-MM-DD HH:mm:ss'),
          uploadDepartmentDictText: formState.uploadDepartmentDictText || userInfo?.orgCodeDictText || '',
          uploadDepartment: formState.uploadDepartment || userInfo?.orgCodeDictText || '',
        };

        // 如果传入了 stage prop，给新上传的附件添加 stage 字段
        if (props.stage) {
          dataItem.stage = props.stage;
        }

        // 如果 limit 为 undefined，表示不限制上传数量
        if (props.limit === undefined || tableData.value.length < props.limit) {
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
      // 从文件名中提取文件类型
      const fileName = item.name || item.response.result.name;
      const fileType = fileName.substring(fileName.lastIndexOf('.') + 1).toLowerCase();

      const attachment = {
        attachmentName: fileName,
        attachmentId: item.url || item.response.result.url,
        fileType: fileType, // 添加 fileType 字段
        fileSize: item.response?.result?.fileSize || '', // 使用后端返回的 fileSize
      };

      // 如果传入了 stage prop，给新上传的附件添加 stage 字段
      if (props.stage) {
        (attachment as any).stage = props.stage;
      }

      return attachment;
    });
    onAddItem();
  };

  const handleUploads = async (fileList) => {
    const uploadCompleted = fileList.every((item) => item.status === 'done');
    if (!uploadCompleted) {
      return;
    }
    formState.attachments = fileList.map((item) => {
      // 从文件名中提取文件类型
      const fileName = item.name || item.response.result.name;
      const fileType = fileName.substring(fileName.lastIndexOf('.') + 1).toLowerCase();

      const attachment = {
        attachmentName: fileName,
        attachmentId: item.url || item.response.result.url,
        fileType: fileType,
        fileSize: item.response?.result?.fileSize || '',
      };

      // 如果传入了 stage prop，给新上传的附件添加 stage 字段
      if (props.stage) {
        (attachment as any).stage = props.stage;
      }

      return attachment;
    });
  };

  const del = (_row: DataItem) => {
    const rowIndex = tableData.value.findIndex((r) => r.attachmentId === _row.attachmentId);
    if (rowIndex !== -1) {
      tableData.value.splice(rowIndex, 1);
    }
  };

  const handleOk = async () => {
    // 如果 limit 为 undefined，表示不限制上传数量
    if (props.limit !== undefined && formState.attachments.length + tableData.value.length > props.limit) {
      message.info(`${t('sys.form.最多上传')} ${props.limit} ${t('sys.form.个文件')}`);
      return;
    }
    onAddItem();
    await nextTick();
    if (ruleFormRef.value) {
      await ruleFormRef.value.resetFields();
    }
    open.value = false;
  };
</script>

<style lang="less" scoped>
  .upload-file {
    width: 100%;

    .header-upload {
      width: 100%;
      margin-bottom: 10px;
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

  :deep(.ant-table-thead th.rt-table-action-header) {
    text-align: center !important;
  }
  :deep(.cssz-basic-table-form-container) {
    padding: 0;
  }
  :deep(.ant-table-wrapper) {
    padding: 0;
  }
</style>
