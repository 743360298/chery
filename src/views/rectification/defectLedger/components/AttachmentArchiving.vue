<template>
  <CsTable :columns="columns" :data-source="baseFiles" :scroll-x="1500" :show-selection="false">
    <template #bodyCell="{ column, index, record }">
      <template v-if="column.key === 'stage'">
        {{ record.ownerType }}
      </template>
      <template v-if="column.key === 'fileType'">
        {{ getFileType(record.attachmentName) }}
      </template>
      <template v-if="column.key === 'operation'">
        <a-button size="small" type="link" @click.stop="preview(record.attachmentId)">{{ t('sys.btn.预览') }}</a-button>
        <a-button size="small" type="link" @click.stop="onDownload(record.attachmentId)">{{ t('sys.btn.下载') }}</a-button>
      </template>
    </template>
  </CsTable>
</template>

<script lang="ts" setup>
  import { computed } from 'vue';
  import CsTable from '@/components/CsTable/index.vue';
  import { preview } from '@/utils/file/preview';
  import { onDownload } from '@/utils/file/download';
  import { BasicColumn } from '@/components/Table';
  import { useI18n } from '@/hooks/web/useI18n';
  import { baseFileItem, FormData } from '@/views/rectification/defectLedger/type';

  const { t } = useI18n();

  interface Props {
    modelValue?: baseFileItem;
    disabled?: boolean;
    expanded?: boolean;
  }
  const props = withDefaults(defineProps<Props>(), {
    modelValue: Object.create(null),
    disabled: false,
    expanded: true,
  });

  const baseFiles = computed(() => {
    const { baseFiles1, baseFiles2, baseFiles3, baseFiles4, baseFiles5, baseFiles6 } = props.modelValue;

    // 合并所有 baseFiles 数组并过滤空值
    const allFiles = [
      ...(baseFiles1 || []),
      ...(baseFiles2 || []),
      ...(baseFiles3 || []),
      ...(baseFiles4 || []),
      ...(baseFiles5 || []),
      ...(baseFiles6 || []),
    ].filter((file) => file && file.attachmentId);

    return allFiles;
  });

  const columns: BasicColumn[] = [
    {
      title: t('main.rectification.附件阶段'),
      dataIndex: 'stage',
      width: 250,
      align: 'center',
      ellipsis: true,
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
      key: 'fileType',
      width: 150,
      align: 'center',
      ellipsis: true,
    },
    {
      title: t('layout.change.上传人'),
      width: 150,
      dataIndex: 'createBy',
      align: 'center',
      ellipsis: true,
    },
    {
      title: t('layout.change.上传时间'),
      width: 150,
      dataIndex: 'createTime',
      align: 'center',
      ellipsis: true,
    },

    {
      title: t('layout.change.操作'),
      width: 150,
      dataIndex: 'operation',
      align: 'center',
      ellipsis: true,
    },
  ];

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
</script>
