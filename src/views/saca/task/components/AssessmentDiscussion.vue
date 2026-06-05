<!-- 流程内控评估 -->
<template>
  <CsCard :title="title">
    <div class="pgls-container">
      <a-row :gutter="32" style="padding: 0 16px">
        <a-col :span="24">
          <a-form-item :label="t('main.saca.业务介绍')" name="assessIntroduce" :rules="[{ required: true, message: t('sys.form.请输入') }]">
            <a-textarea
              v-model:value="formData.assessIntroduce"
              :disabled="disabled"
              :auto-size="{ minRows: 3, maxRows: 5 }"
              show-count
              :maxlength="2000"
            />
          </a-form-item>
        </a-col>
        <a-col :span="24">
          <a-form-item :label="t('main.saca.当前不足与改进措施')" name="assessMeasure" :rules="[{ required: true, message: t('sys.form.请输入') }]">
            <a-textarea
              v-model:value="formData.assessMeasure"
              :disabled="disabled"
              :auto-size="{ minRows: 3, maxRows: 5 }"
              show-count
              :maxlength="2000"
            />
          </a-form-item>
        </a-col>
        <a-col :span="24">
          <a-form-item :label="t('main.saca.下一步重点工作')" name="assessPriority" :rules="[{ required: true, message: t('sys.form.请输入') }]">
            <a-textarea
              v-model:value="formData.assessPriority"
              :disabled="disabled"
              :auto-size="{ minRows: 3, maxRows: 5 }"
              show-count
              :maxlength="2000"
            />
          </a-form-item>
        </a-col>
        <a-col :span="24">
          <a-form-item :label="t('main.saca.评估结论')" name="assessConclusion" :rules="[{ required: true, message: t('sys.form.请输入') }]">
            <a-textarea
              v-model:value="formData.assessConclusion"
              :disabled="disabled"
              :auto-size="{ minRows: 3, maxRows: 5 }"
              show-count
              :maxlength="2000"
            />
          </a-form-item>
        </a-col>
      </a-row>

      <RtUploadFile :title="t('main.rt.附件信息')" v-model="baseFiles" :disabled="disabled" :showCard="false" stage="业务评估" />
    </div>
  </CsCard>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue';
  import type { PropType } from 'vue';
  import CsCard from '@/components/CsCard/index.vue';
  import RtUploadFile from '@/views/rt/management/components/RtUploadFile.vue';
  import { useI18n } from '@/hooks/web/useI18n';

  const { t } = useI18n();

  // 定义 Props
  const props = defineProps({
    title: {
      type: String,
      default: '',
    },
    formData: {
      type: Object as PropType<Record<string, any>>,
      default: () => ({}),
    },
    baseFiles: {
      type: Array as PropType<any[]>,
      default: () => [],
    },
    fieldPrefix: {
      type: String,
      default: 'pglsInfo',
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  });

  // 定义 Emits
  const emit = defineEmits(['update:baseFiles', 'update:formData']);

  // 定义 FormData
  const formData = computed({
    get: () => props.formData || {},
    set: (val) => emit('update:formData', val),
  });

  const baseFiles = computed({
    get: () => props.baseFiles || [],
    set: (val) => emit('update:baseFiles', val),
  });
</script>

<style scoped>
  .pgls-container {
    width: 100%;
  }
</style>
