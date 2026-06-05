<template>
  <div class="document-item">
    <div class="title">
      <a-button type="link" size="middle" @click="onPreview(item.id)">{{ item.fileName }}</a-button>
    </div>

    <div class="content">
      <div class="content-item" :title="item.uploadBy"> {{ t('main.index.上传人') }}：{{ item.uploadBy || '-' }} </div>
      <div class="content-item" :title="item.suffix"> {{ t('main.index.文件格式') }}：{{ item.suffix || '-' }} </div>
      <div class="content-item" :title="item.fileSize"> {{ t('main.index.文件大小') }}：{{ item.fileSize || '-' }} </div>
      <div class="content-item" :title="item.uploadTime"> {{ t('main.index.上传时间') }}：{{ item.uploadTime || '-' }} </div>
      <div class="content-item" :title="item.browseCount"> {{ t('main.index.浏览量') }}：{{ item.browseCount || '-' }} </div>

      <div class="down">
        <a-button type="link" size="middle" @click="onDownload(item.id, item.fileName)"> <CloudDownloadOutlined />{{ t('sys.btn.下载') }} </a-button>
        {{ item.downCount || '-' }}
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { DocumentItem } from './type.d';
  import { CloudDownloadOutlined } from '@ant-design/icons-vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { downApi, previewApi } from '@/views/basic/documentRepository/api';
  import { downloadFile } from '@/api/common/api';
  import { preview } from '@/utils/file/preview';

  interface Props {
    item?: object;
  }
  const props = withDefaults(defineProps<Props>(), {
    item: () => new DocumentItem(),
  });

  const { t } = useI18n();
  const emit = defineEmits(['update']);

  const onDownload = async (id, attachmentName) => {
    const downloadUrl = `${downApi}?id=${id}`;
    await downloadFile(downloadUrl, attachmentName);
    await emit('update');
  };

  const onPreview = async (id) => {
    const res = await previewApi(id);
    await preview(res);
    await emit('update');
  };
</script>

<style lang="less" scoped>
  .document-item {
    width: 100%;
    .title {
      margin-bottom: 5px;
      font-size: 14px;
      .ant-btn {
        padding: 0;
      }
    }
    .content {
      width: 100%;
      display: flex;
      align-items: center;

      .content-item {
        margin-right: 40px;
        min-width: 100px;
        overflow: hidden; /* 添加：隐藏溢出内容 */
        text-overflow: ellipsis; /* 添加：文本溢出时显示省略号 */
        white-space: nowrap; /* 添加：防止换行 */
      }

      .content-item:nth-child(3) {
        min-width: 130px;
      }

      .content-item:nth-child(4) {
        min-width: 190px;
      }
    }
    .down {
      float: right;
    }
  }
</style>
