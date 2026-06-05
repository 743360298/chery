<!-- 评估完成 -->
<template>
  <div class="step-assessment-completion">
    <a-form ref="formRef" :model="stepData" layout="vertical">
      <RtUploadFile :title="t('main.ct.附件归档')" :columns="sacaManagementColumns" v-model="stepData.allFiles" :disabled="true" stage="评估完成" />
    </a-form>
  </div>
</template>

<script lang="ts" setup>
  import { computed, inject, ref } from 'vue';
  import { riskStepInjectionKey } from './context';
  import type { FormInstance } from 'ant-design-vue';
  import RtUploadFile from '@/views/rt/management/components/RtUploadFile.vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { BasicColumn } from '/@/components/Table';
  import { render } from '@/utils/common/renderUtils';
  import { getDictItemsFromCache } from '@/utils/dict';

  const { t } = useI18n();

  const formRef = ref<FormInstance>();
  const context = inject(riskStepInjectionKey);
  const disabled = computed(() => {
    const baseDisabled = context?.disabled || false;
    const stepDisabled = context?.isStepDisabled?.('assessmentCompletion') || false;
    return baseDisabled || stepDisabled;
  });

  const sacaManagementColumns: BasicColumn[] = [
    {
      title: t('main.rt.序号'),
      dataIndex: 'index',
      width: 60,
      align: 'center',
      ellipsis: true,
      customRender: ({ index }: { index: number }) => index + 1,
    },
    {
      title: t('main.saca.SACA阶段'),
      dataIndex: 'stage',
      width: 250,
      align: 'center',
      ellipsis: true,
      customRender: ({ text }) => {
        return text ? t(`main.saca.${text}`) : '';
      },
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

  const stepData = computed({
    get: () => context?.formState.assessmentCompletion || {},
    set: (val) => context?.updateStepData('assessmentCompletion', val),
  });

  defineExpose({
    validate: () => formRef.value?.validate(),
    clearValidate: () => formRef.value?.clearValidate(),
  });
</script>
