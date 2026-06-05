<template>
  <a-modal v-model:open="visible" :title="t('main.rt.导出PDF配置')" width="1600px" @cancel="handleCancel">
    <div class="pdf-export-modal">
      <a-row :gutter="16">
        <!-- 左侧：配置区域 -->
        <a-col :span="8">
          <a-card :title="t('main.rt.导出参数')" size="small">
            <!-- 页面尺寸 -->
            <a-form-item :label="t('main.rt.页面尺寸')">
              <a-select v-model:value="exportConfig.pageSize" @change="handlePageSizeChange">
                <a-select-option value="A4">A4 (210 × 297 mm)</a-select-option>
                <a-select-option value="A3">A3 (297 × 420 mm)</a-select-option>
                <a-select-option value="custom">{{ t('main.rt.自定义') }}</a-select-option>
              </a-select>
            </a-form-item>

            <!-- 自定义尺寸 -->
            <template v-if="exportConfig.pageSize === 'custom'">
              <a-form-item :label="t('main.rt.宽度')">
                <a-input-number v-model:value="exportConfig.width" :min="50" :max="500" :step="1" @change="handleConfigChange" />
                <span class="ml-2">mm</span>
              </a-form-item>
              <a-form-item :label="t('main.rt.高度')">
                <a-input-number v-model:value="exportConfig.height" :min="50" :max="500" :step="1" @change="handleConfigChange" />
                <span class="ml-2">mm</span>
              </a-form-item>
            </template>

            <!-- 页面边距 -->
            <a-form-item :label="t('main.rt.页面边距')">
              <div class="flex gap-2">
                <a-input-number
                  v-model:value="exportConfig.margin[0]"
                  :min="0"
                  :max="50"
                  :step="1"
                  :placeholder="t('main.rt.上边距')"
                  style="width: 80px"
                  @change="handleConfigChange"
                />
                <a-input-number
                  v-model:value="exportConfig.margin[1]"
                  :min="0"
                  :max="50"
                  :step="1"
                  :placeholder="t('main.rt.右边距')"
                  style="width: 80px"
                  @change="handleConfigChange"
                />
                <a-input-number
                  v-model:value="exportConfig.margin[2]"
                  :min="0"
                  :max="50"
                  :step="1"
                  :placeholder="t('main.rt.下边距')"
                  style="width: 80px"
                  @change="handleConfigChange"
                />
                <a-input-number
                  v-model:value="exportConfig.margin[3]"
                  :min="0"
                  :max="50"
                  :step="1"
                  :placeholder="t('main.rt.左边距')"
                  style="width: 80px"
                  @change="handleConfigChange"
                />
              </div>
            </a-form-item>

            <!-- 图片质量 -->
            <!-- <a-form-item :label="t('main.rt.图片质量')">
              <a-slider v-model:value="exportConfig.quality" :min="0.1" :max="1" :step="0.1" @change="handleConfigChange" />
              <span>{{ exportConfig.quality }}</span>
            </a-form-item> -->

            <!-- 缩放比例 -->
            <a-form-item :label="t('main.rt.缩放比例')">
              <a-input-number v-model:value="exportConfig.scale" :min="1" :max="5" :step="1" @change="handleConfigChange" />
            </a-form-item>

            <!-- 自动分页 -->
            <a-form-item :label="t('main.rt.自动分页')">
              <a-switch v-model:checked="exportConfig.enablePagination" @change="handleConfigChange" />
            </a-form-item>

            <!-- 模块分页配置 -->
            <template v-if="exportConfig.enablePagination">
              <a-divider />
              <a-form-item :label="t('main.rt.模块分页配置')">
                <div class="module-page-breaks">
                  <div v-for="module in moduleList" :key="module.key" class="mb-2">
                    <a-checkbox
                      :checked="exportConfig.modulePageBreaks.includes(module.key)"
                      @change="(e) => handleModulePageBreakChange(module.key, e.target.checked)"
                    >
                      {{ module.label }}
                    </a-checkbox>
                  </div>
                </div>
              </a-form-item>
            </template>

            <!-- 操作按钮 -->
            <a-divider />
            <div class="flex gap-2">
              <a-button type="primary" @click="handlePreview" :loading="previewLoading">
                <template #icon>
                  <EyeOutlined />
                </template>
                {{ t('main.rt.生成预览') }}
              </a-button>
              <a-button @click="handleReset">{{ t('main.rt.重置参数') }}</a-button>
            </div>
          </a-card>
        </a-col>

        <!-- 右侧：预览区域 -->
        <a-col :span="16">
          <a-card :title="t('main.rt.预览效果')" size="small">
            <a-spin :spinning="previewLoading">
              <div v-if="previewImages.length > 0" class="preview-container">
                <!-- 预览信息 -->
                <div class="preview-info mb-4">
                  <a-typography-text> {{ t('main.rt.预览尺寸') }}: {{ exportConfig.width }} × {{ exportConfig.height }} mm </a-typography-text>
                  <a-typography-text class="ml-4"> {{ t('main.rt.边距') }}: {{ exportConfig.margin.join(' × ') }} mm </a-typography-text>
                  <a-typography-text class="ml-4"> {{ t('main.rt.图片质量') }}: {{ exportConfig.quality }} </a-typography-text>
                  <a-typography-text class="ml-4"> {{ t('main.rt.缩放比例') }}: {{ exportConfig.scale }} </a-typography-text>
                  <a-typography-text v-if="previewInfo.isPagination" class="ml-4">
                    {{ t('main.rt.第') }} {{ currentPage }} {{ t('main.rt.页') }} / {{ t('main.rt.共') }} {{ previewInfo.totalPages }}
                    {{ t('main.rt.页') }}
                  </a-typography-text>
                </div>

                <!-- 预览图片 -->
                <div class="preview-image-container">
                  <img
                    :src="previewImages[currentPage - 1]"
                    alt="PDF Preview"
                    class="preview-image"
                    style="width: 100%; height: auto; display: block; min-width: 100%"
                  />
                </div>

                <!-- 分页导航 -->
                <div v-if="previewInfo.isPagination && previewInfo.totalPages > 1" class="preview-navigation mt-4">
                  <a-button :disabled="currentPage === 1" @click="handlePageChange(currentPage - 1)">
                    <template #icon>
                      <LeftOutlined />
                    </template>
                    上一页
                  </a-button>
                  <span class="mx-4"> {{ currentPage }} / {{ previewInfo.totalPages }} </span>
                  <a-button :disabled="currentPage === previewInfo.totalPages" @click="handlePageChange(currentPage + 1)">
                    下一页
                    <template #icon>
                      <RightOutlined />
                    </template>
                  </a-button>
                </div>
              </div>
              <a-empty v-else :description="t('main.rt.点击生成预览查看效果')" />
            </a-spin>
          </a-card>
        </a-col>
      </a-row>
    </div>

    <template #footer>
      <a-button @click="handleCancel">{{ t('sys.btn.取消') }}</a-button>
      <a-button type="primary" @click="handleExport" :loading="exporting" :disabled="previewImages.length === 0">
        <template #icon>
          <DownloadOutlined />
        </template>
        {{ t('main.rt.确认导出') }}
      </a-button>
    </template>
  </a-modal>
</template>

<script lang="ts" setup>
  import { ref, reactive, watch, nextTick } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { useExportPDF } from '@/hooks/web/useExportPDF';
  import { useMessage } from '@/hooks/web/useMessage';
  import { DownloadOutlined, EyeOutlined, LeftOutlined, RightOutlined } from '@ant-design/icons-vue';

  interface Props {
    open: boolean;
    element: string | HTMLElement;
    filename?: string;
  }

  interface Emits {
    (e: 'update:open', value: boolean): void;
    (e: 'export', options: any): void;
    (e: 'before-preview'): void;
    (e: 'after-preview'): void;
    (e: 'before-export'): void;
    (e: 'after-export'): void;
  }

  const props = withDefaults(defineProps<Props>(), {
    open: false,
    filename: '',
  });

  const emit = defineEmits<Emits>();

  const { t } = useI18n();
  const { previewPDF, exportToPDF } = useExportPDF();
  const { createMessage } = useMessage();

  const visible = ref(false);
  const previewLoading = ref(false);
  const exporting = ref(false);
  const previewImages = ref<string[]>([]);
  const currentPage = ref(1);
  const previewInfo = reactive({
    width: 0,
    height: 0,
    totalPages: 1,
    isPagination: false,
  });

  const moduleList = [
    { key: 'basicInfo', label: t('main.rt.基本信息') },
    { key: 'rectifyScope', label: t('main.rt.整改范围') },
    { key: 'rootCause', label: t('main.rt.根因分析') },
    { key: 'rectificationMeasures', label: t('main.rt.整改措施') },
    { key: 'subsequentMeasures', label: t('main.rt.后续举措说明') },
    { key: 'rectificationProgress', label: t('main.rt.整改进展') },
    { key: 'attachmentList', label: t('main.rt.附件清单') },
  ];

  const exportConfig = reactive({
    pageSize: 'A4',
    width: 210,
    height: 297,
    margin: [10, 10, 10, 10] as [number, number, number, number],
    quality: 1,
    scale: 2,
    enablePagination: false,
    modulePageBreaks: [] as string[],
  });

  const defaultConfig = {
    pageSize: 'A4',
    width: 210,
    height: 297,
    margin: [10, 10, 10, 10] as [number, number, number, number],
    quality: 1,
    scale: 2,
    enablePagination: false,
    modulePageBreaks: [] as string[],
  };

  watch(
    () => props.open,
    (val) => {
      visible.value = val;
      if (val) {
        Object.assign(exportConfig, defaultConfig);
        previewImages.value = [];
        currentPage.value = 1;
      }
    }
  );

  watch(visible, (val) => {
    emit('update:open', val);
  });

  const handlePageSizeChange = (value: string) => {
    if (value === 'A4') {
      exportConfig.width = 210;
      exportConfig.height = 297;
    } else if (value === 'A3') {
      exportConfig.width = 297;
      exportConfig.height = 420;
    }
    handleConfigChange();
  };

  const handleConfigChange = () => {
    // 当配置改变时，清空预览，提示用户需要重新生成预览
    if (previewImages.value.length > 0) {
      previewImages.value = [];
      currentPage.value = 1;
    }
  };

  const handleReset = () => {
    Object.assign(exportConfig, defaultConfig);
    previewImages.value = [];
    currentPage.value = 1;
    createMessage.success(t('main.rt.参数已重置') || '参数已重置');
  };

  const handleModulePageBreakChange = (moduleKey: string, checked: boolean) => {
    if (checked) {
      if (!exportConfig.modulePageBreaks.includes(moduleKey)) {
        exportConfig.modulePageBreaks.push(moduleKey);
      }
    } else {
      const index = exportConfig.modulePageBreaks.indexOf(moduleKey);
      if (index > -1) {
        exportConfig.modulePageBreaks.splice(index, 1);
      }
    }
    handleConfigChange();
  };

  const handlePreview = async () => {
    try {
      previewLoading.value = true;
      emit('before-preview');
      // 等待父组件更新 DOM
      await nextTick();
      // 增加延时确保表格重新渲染完成
      await new Promise((resolve) => setTimeout(resolve, 300));

      const result = await previewPDF({
        element: props.element,
        width: exportConfig.width,
        height: exportConfig.height,
        quality: exportConfig.quality,
        margin: exportConfig.margin,
        scale: exportConfig.scale,
        enablePagination: exportConfig.enablePagination,
        modulePageBreaks: exportConfig.modulePageBreaks,
      });

      previewImages.value = result.images;
      previewInfo.width = result.width;
      previewInfo.height = result.height;
      previewInfo.totalPages = result.totalPages;
      previewInfo.isPagination = result.isPagination;
      currentPage.value = 1;
    } catch (error) {
      createMessage.error(t('main.rt.预览生成失败') || '预览生成失败');
    } finally {
      emit('after-preview');
      previewLoading.value = false;
    }
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= previewInfo.totalPages) {
      currentPage.value = page;
    }
  };

  const handleExport = async () => {
    try {
      exporting.value = true;
      emit('before-export');
      // 等待父组件更新 DOM
      await nextTick();
      // 增加延时确保表格重新渲染完成
      await new Promise((resolve) => setTimeout(resolve, 300));

      await exportToPDF({
        element: props.element,
        filename: props.filename,
        width: exportConfig.width,
        height: exportConfig.height,
        quality: exportConfig.quality,
        margin: exportConfig.margin,
        scale: exportConfig.scale,
        enablePagination: exportConfig.enablePagination,
        modulePageBreaks: exportConfig.modulePageBreaks,
      });

      createMessage.success(t('main.rt.导出成功') || '导出成功');
      visible.value = false;
    } catch (error) {
      createMessage.error(t('main.rt.导出失败') || '导出失败');
    } finally {
      emit('after-export');
      exporting.value = false;
    }
  };

  const handleCancel = () => {
    visible.value = false;
  };
</script>

<style scoped lang="less">
  .pdf-export-modal {
    .preview-container {
      .preview-info {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
      }

      .preview-image-container {
        border: 1px solid #d9d9d9;
        border-radius: 4px;
        overflow: auto;
        max-height: 800px;
        min-height: 600px;
        background: #f5f5f5;
        text-align: center;
        display: block;
        padding: 20px;
        width: 100%;
        box-sizing: border-box;

        .preview-image {
          width: 100%;
          max-width: 100%;
          min-width: 100%;
          height: auto;
          display: block;
          object-fit: contain;
          /* 确保图片以原始尺寸显示，不被压缩 */
          image-rendering: -webkit-optimize-contrast;
          image-rendering: crisp-edges;
          /* 防止浏览器对高分辨率图片进行优化压缩 */
          -ms-interpolation-mode: nearest-neighbor;
        }
      }

      .preview-navigation {
        display: flex;
        justify-content: center;
        align-items: center;
      }
    }

    .module-page-breaks,
    .item-page-breaks {
      max-height: 200px;
      overflow-y: auto;
    }
    .margin-inputs-container {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;

      // 在小屏幕上每行显示2个输入框
      @media (max-width: 576px) {
        .ant-input-number {
          flex: 1 1 calc(50% - 4px);
          min-width: 100px;
        }
      }

      // 在超小屏幕上每行显示1个输入框
      @media (max-width: 400px) {
        .ant-input-number {
          flex: 1 1 100%;
          min-width: auto;
        }
      }
    }
  }
</style>
