<template>
  <a-table bordered :columns="columns" :data-source="tableData" :pagination="false" class="doc-tabel">
    <template #bodyCell="{ column, index, record }">
      <template v-if="column.key === 'index'">
        {{ index + 1 }}
      </template>
      <template v-if="column.key === 'fileName'">
        <div class="file-name-cell">
          <a-tooltip>
            <template #title>{{ record.fileName }}</template>
            <a-button type="link" size="middle" @click="onPreview(record.id)">{{ record.fileName }}</a-button>
          </a-tooltip>
        </div>
      </template>
      <template v-if="column.key === 'operation'">
        <a-button type="link" size="small" v-if="!disabled" @click="del(record.id, index)" style="margin-right: 5px"
          >{{ t('sys.btn.删除') }}
        </a-button>
        <a-button type="link" size="small" @click="onDownload(record.id, record.fileName)">{{ t('sys.btn.下载') }} </a-button>
      </template>
    </template>
  </a-table>
</template>

<script lang="ts" setup>
  import { useI18n } from '@/hooks/web/useI18n';
  import { TableColumnsType } from 'ant-design-vue';
  import { DocsItem } from '@/views/basic/businessProcess/type';
  import { downApi, previewApi } from '@/views/basic/documentRepository/api';
  import { downloadFile } from '@/api/common/api';
  import { preview } from '@/utils/file/preview';

  interface Props {
    tableData?: DocsItem[];
    disabled?: boolean;
  }
  const props = withDefaults(defineProps<Props>(), {
    tableData: () => [],
    disabled: false,
  });

  const { t } = useI18n();

  const columns: TableColumnsType = [
    { title: t('main.index.文件名称'), dataIndex: 'fileName', key: 'fileName', width: 400 },
    { title: t('main.index.文件类型'), dataIndex: 'suffix', key: 'fileType', width: 100 },
    { title: t('main.index.文件大小'), dataIndex: 'fileSize', key: 'fileSize', width: 100 },
    { title: t('main.index.关联人'), dataIndex: 'associatePerson_dictText', key: 'associatePerson', width: 100 },
    { title: t('main.index.关联时间'), dataIndex: 'associateTime', key: 'associateTime' },
    { title: t('main.index.操作'), dataIndex: 'operation', key: 'operation', width: 100, align: 'center' },
  ];

  const del = (id, index) => {
    props.tableData.splice(index, 1);
  };

  const onDownload = async (id, attachmentName) => {
    const downloadUrl = `${downApi}?id=${id}`;
    await downloadFile(downloadUrl, attachmentName);
  };

  const onPreview = async (id) => {
    const res = await previewApi(id);
    await preview(res);
  };
</script>

<style lang="less" scoped>
  .doc-tabel {
    .ant-btn {
      padding: 0;
    }

    .file-name-cell {
      width: 400px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;

      .ant-btn-link {
        display: block;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        text-align: left;
      }
    }
  }
</style>
