<!-- 内控 -->
<template>
  <a-layout class="company-cancellation-form">
    <a-spin tip="Loading..." :spinning="false">
      <a-layout-content>
        <CsCard :title="t(`main.index.${props.itemTitle}`)">
          <div class="internal-control-container">
            <!-- 关联按钮 -->
            <div class="action-bar" v-if="!props.disabled">
              <a-button type="primary" @click="handleAssociate">{{ t('sys.btn.关联') }}</a-button>
            </div>

            <!-- 内控文件表格 -->
            <a-table
              :columns="columns"
              :data-source="paginatedInternalControlDocs"
              :pagination="pagination"
              :scroll="{ x: 'max-content' }"
              row-key="id"
              bordered
              @change="handleTableChange"
            >
              <!-- 内控制度名称 -->
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'fileName'">
                  <!-- 悬浮提示 -->
                  <a-tooltip :title="record.fileName">
                    <a class="file-name-link" @click="handlePreview(record)">{{ record.fileName }}</a>
                  </a-tooltip>
                </template>

                <!-- 操作列 -->
                <template v-else-if="column.key === 'action'">
                  <a-space>
                    <!-- <a @click="handlePreview(record)">{{ t('sys.btn.预览') }}</a> -->
                    <a v-if="!props.disabled" @click="handleDelete(record)">{{ t('sys.btn.删除') }}</a>
                    <a @click="handleDownload(record)">{{ t('sys.btn.下载') }}</a>
                  </a-space>
                </template>
              </template>
            </a-table>

            <!-- 文件关联对话框 -->
            <a-modal
              v-model:open="associateVisible"
              :title="t('main.index.关联内控文件')"
              @ok="handleAssociateOk"
              @cancel="handleAssociateCancel"
              :width="1200"
              :bodyStyle="{ padding: '16px' }"
            >
              <!-- 文件列表表格 -->
              <BasicTable @register="registerFileTable" :rowSelection="fileRowSelection">
                <template #bodyCell="{ column, record }">
                  <template v-if="column.key === 'fileName'">
                    <!-- 悬浮提示 -->
                    <a-tooltip :title="record.fileName">
                      <a @click="handlePreview(record)">{{ record.fileName }}</a>
                    </a-tooltip>
                  </template>
                </template>
              </BasicTable>
            </a-modal>
          </div>
        </CsCard>
      </a-layout-content>
    </a-spin>
  </a-layout>
</template>

<script lang="ts" name="InternalControl" setup>
  import CsCard from '@/components/CsCard/index.vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { computed, reactive, ref, watch } from 'vue';
  import { BasicTable, useTable } from '@/components/Table';
  import type { BasicColumn, FormSchema } from '@/components/Table';
  import { KcpFormData, InternalControlFile } from '../type';
  import { preview } from '@/utils/file/preview';
  import { message } from 'ant-design-vue';
  import { useUserStore } from '@/store/modules/user';
  import { getInternalFileList } from '../api';
  import { previewApi } from '../api';

  const { t } = useI18n();
  const userStore = useUserStore();

  const props = defineProps<{
    disabled: boolean;
    itemTitle: string;
    formState: KcpFormData;
  }>();

  // 表格列配置
  const columns = [
    {
      title: t('main.index.文件名称'),
      dataIndex: 'fileName',
      key: 'fileName',
      width: 250,
      align: 'center',
      ellipsis: true,
    },
    {
      title: t('main.index.文件类型'),
      dataIndex: 'suffix',
      key: 'suffix',
      width: 120,
      align: 'center',
      ellipsis: true,
    },
    {
      title: t('main.index.文件大小'),
      dataIndex: 'fileSize',
      key: 'fileSize',
      width: 120,
      align: 'center',
      ellipsis: true,
    },
    {
      title: t('main.index.关联人'),
      dataIndex: 'associatedBy',
      key: 'associatedBy',
      width: 120,
      align: 'center',
      ellipsis: true,
    },
    {
      title: t('main.index.关联时间'),
      dataIndex: 'associatedTime',
      key: 'associatedTime',
      width: 180,
      align: 'center',
      ellipsis: true,
    },
    {
      title: t('main.index.操作'),
      key: 'action',
      width: 180,
      align: 'center',
      fixed: 'right',
      ellipsis: true,
    },
  ];

  // 文件关联对话框控制
  const associateVisible = ref(false);
  const selectedRows = ref<any[]>([]);

  // 内控文件表格分页配置
  const pagination = reactive({
    current: 1,
    pageSize: 10,
    total: 0,
    showSizeChanger: true,
    showQuickJumper: true,
    pageSizeOptions: ['10', '20', '50'],
  });

  const ensureValidCurrent = () => {
    if (!pagination.total) {
      pagination.current = 1;
      return;
    }
    const maxPage = Math.max(1, Math.ceil(pagination.total / pagination.pageSize));
    if (pagination.current > maxPage) {
      pagination.current = maxPage;
    }
    if (pagination.current < 1) {
      pagination.current = 1;
    }
  };

  const paginatedInternalControlDocs = computed(() => {
    const docs = props.formState.internalControlDocs || [];
    const start = (pagination.current - 1) * pagination.pageSize;
    return docs.slice(start, start + pagination.pageSize);
  });

  const handleTableChange = (pag: { current?: number; pageSize?: number }) => {
    pagination.current = pag.current ?? 1;
    pagination.pageSize = pag.pageSize ?? pagination.pageSize;
    ensureValidCurrent();
  };

  watch(
    () => props.formState.internalControlDocs,
    (docs) => {
      pagination.total = docs?.length ?? 0;
      ensureValidCurrent();
    },
    { immediate: true, deep: true }
  );

  // 文件列表表格列配置（弹窗中的文件列表，API返回的是suffix字段）
  const fileListColumns: BasicColumn[] = [
    {
      title: t('main.index.文件名称'),
      dataIndex: 'fileName',
      key: 'fileName',
      width: 250,
    },
    {
      title: t('main.index.文件类型'),
      dataIndex: 'suffix', // 文件列表API返回的是suffix
      key: 'suffix',
      width: 120,
    },
    {
      title: t('main.index.文件大小'),
      dataIndex: 'fileSize',
      key: 'fileSize',
      width: 120,
    },
    {
      title: t('main.index.上传人'),
      dataIndex: 'uploadBy',
      key: 'uploadBy',
      width: 120,
    },
    {
      title: t('main.index.上传时间'),
      dataIndex: 'uploadTime',
      key: 'uploadTime',
      width: 180,
    },
  ];

  // 文件列表表格搜索配置
  const fileSearchSchemas: FormSchema[] = [
    {
      field: 'fileName',
      label: t('main.index.文件名称'),
      component: 'Input',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.index.请输入'),
      },
    },
  ];

  // 注册文件列表表格
  const [registerFileTable, { getSelectRows, setSelectedRowKeys }] = useTable({
    api: getInternalFileList,
    columns: fileListColumns,
    rowKey: 'id', // ✅ 设置行唯一标识
    useSearchForm: true,
    formConfig: {
      schemas: fileSearchSchemas,
      labelWidth: 100,
      autoSubmitOnEnter: true,
    },
    pagination: {
      pageSize: 10,
    },
    showIndexColumn: false,
    canResize: false,
  });

  // 行选择配置
  const fileRowSelection = {
    type: 'checkbox' as const,
    onChange: (_keys: number[], rows: any[]) => {
      selectedRows.value = rows;
    },
  };

  // 打开关联对话框
  const handleAssociate = () => {
    associateVisible.value = true;
    // 根据已关联的文件设置预选中状态
    if (props.formState.internalControlDocs && props.formState.internalControlDocs.length > 0) {
      const existingIds = props.formState.internalControlDocs.map((f) => f.id).filter((id): id is number => id !== undefined);
      setTimeout(() => {
        setSelectedRowKeys(existingIds);
      }, 100);
    }
  };

  // 确认关联
  const handleAssociateOk = () => {
    const rows = getSelectRows();
    if (rows.length === 0) {
      message.warning(t('sys.msg.请选择要关联的文件'));
      return;
    }

    // 获取当前登录用户信息
    const userInfo = userStore.getUserInfo;
    const associatedBy = userInfo?.realname || userInfo?.username || '';

    // 创建已存在文件的映射（用于保留原有的关联信息）
    const existingFilesMap = new Map<number, InternalControlFile>();
    if (props.formState.internalControlDocs) {
      props.formState.internalControlDocs.forEach((f) => {
        if (f.id) {
          existingFilesMap.set(f.id, f);
        }
      });
    }

    // 将选中的文件转换为内控文件格式
    const newFiles: InternalControlFile[] = rows.map((file: any) => {
      const existing = existingFilesMap.get(file.id);
      // 如果文件已存在，保留原有的关联信息
      if (existing) {
        return existing;
      }
      // 新文件，使用当前用户和时间
      return {
        id: file.id,
        fileId: file.id, // 文件ID（提交给后端用）
        fileName: file.fileName,
        fileUrl: file.url,
        suffix: file.suffix || '',
        fileSize: file.fileSize || '-',
        associatedBy: associatedBy,
        associatedTime: new Date().toLocaleString('zh-CN'),
      };
    });

    // 直接替换整个列表
    props.formState.internalControlDocs = newFiles;

    associateVisible.value = false;
    message.success(`${t('sys.msg.关联成功')} ${newFiles.length} ${t('sys.form.个文件')}`);
  };

  // 取消关联
  const handleAssociateCancel = () => {
    associateVisible.value = false;
  };

  // 预览已关联文件
  const handlePreview = async (record: InternalControlFile) => {
    try {
      const res = await previewApi(record.id);
      await preview(res);
    } catch (error) {
      message.error(t('sys.msg.预览失败'));
    }
  };

  // 删除已关联文件
  const handleDelete = (record: InternalControlFile) => {
    if (!props.formState.internalControlDocs) return;
    const index = props.formState.internalControlDocs.findIndex((item) => item.fileUrl === record.fileUrl);
    if (index > -1) {
      props.formState.internalControlDocs.splice(index, 1);
      message.success(t('sys.msg.删除成功'));
    }
  };

  // 下载文件
  const handleDownload = (record: InternalControlFile) => {
    const link = document.createElement('a');
    link.href = record.fileUrl;
    link.download = record.fileName;
    link.click();
  };
</script>

<style scoped>
  .internal-control-container {
    padding: 16px 0;
  }

  .action-bar {
    margin-bottom: 16px;
    text-align: right;
  }

  .file-name-link {
    color: #1890ff;
    cursor: pointer;
  }

  .file-name-link:hover {
    text-decoration: underline;
  }

  :deep(.ant-table) {
    font-size: 14px;
  }

  :deep(.ant-table-thead > tr > th) {
    font-weight: 600;
  }
</style>
