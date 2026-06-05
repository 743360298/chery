<!-- 自我管理机制 -->
<template>
  <cs-card :title="title" :showExtra="true">
    <!-- <template #extra>
      <cs-button type="primary" size="small">查看详情</cs-button>
    </template> -->
    <div>
      <ConnectionPrRt :title="t('main.saca.关联PR')" :modelValue="formData" :dataTypes="true" :disabled="disabled" />
      <ConnectionPrRt :title="t('main.saca.关联RT')" :modelValue="formData" :dataTypes="false" :disabled="disabled" />
      <span style="margin-left: 10px; line-height: 32px">{{ t('main.saca.培训赋能') }}</span>
      <a-row :gutter="32" style="padding: 0 16px">
        <a-col :span="24">
          <a-form-item name="saScore" :rules="[{ required: true, message: t('sys.form.请输入') }]">
            <template #label>
              <span>
                {{ t('main.saca.自评得分') }}
                <a-tooltip :title="t('main.saca.最高分为1分')">
                  <QuestionCircleOutlined style="margin-left: 4px" />
                </a-tooltip>
              </span>
            </template>
            <a-select style="width: 200px" v-model:value="formData.saScore" :options="saScoreOptions" :disabled="disabled" />
          </a-form-item>
        </a-col>
        <a-col :span="24">
          <a-form-item :label="t('main.saca.培训与赋能')" name="saMsg" :rules="[{ required: true, message: t('sys.form.请输入') }]">
            <a-textarea v-model:value="formData.saMsg" :disabled="disabled" :auto-size="{ minRows: 3, maxRows: 5 }" show-count :maxlength="2000" />
          </a-form-item>
        </a-col>
        <a-col :span="24">
          <RtUploadFile
            v-if="type === 'businessAssessment'"
            :title="t('main.ct.附件信息')"
            :showCard="false"
            v-model="formData.trainingFiles"
            :disabled="disabled"
            stage="业务评估"
          />
          <RtUploadFile
            v-else
            :title="t('main.ct.附件信息')"
            :showCard="false"
            v-model="formData.trainingFiles"
            :disabled="disabled"
            stage="评估验收"
          />
        </a-col>
        <a-col :span="24">
          <a-form-item
            :label="t('main.saca.自我管理机制综合得分')"
            name="saSynthesizeScore"
            :rules="[{ required: true, message: t('sys.form.请输入') }]"
          >
            <a-input style="width: 200px" v-model:value="formData.saSynthesizeScore" :disabled="true" />
          </a-form-item>
        </a-col>
      </a-row>
    </div>
  </cs-card>
</template>

<script lang="ts" setup>
  import CsCard from '@/components/CsCard/index.vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { computed, watch } from 'vue';
  import ConnectionPrRt from './ConnectionPrRt.vue';
  import { QuestionCircleOutlined } from '@ant-design/icons-vue';
  import RtUploadFile from '@/views/rt/management/components/RtUploadFile.vue';

  const { t } = useI18n();

  const props = defineProps({
    title: {
      type: String,
      default: '',
    },
    modelValue: {
      type: Object,
      default: () => {},
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    type: {
      type: String,
      default: 'businessAssessment',
    },
  });

  // 定义 Emits
  const emit = defineEmits(['update:modelValue']);

  const formData = computed({
    get: () => props.modelValue || {},
    set: (val) => emit('update:modelValue', val),
  });

  const saScoreOptions = computed(() => [
    {
      label: t('main.saca.1分'),
      value: '1',
    },
    {
      label: t('main.saca.2分'),
      value: '2',
    },
    {
      label: t('main.saca.3分'),
      value: '3',
    },
    {
      label: t('main.saca.4分'),
      value: '4',
    },
    {
      label: t('main.saca.5分'),
      value: '5',
    },
  ]);

  const handleDetails = (record) => {
    // router.push({
    //   name: 'CTDetail',
    //   params: {
    //     id: record.ctTaskCoding,
    //   },
    // });
  };

  watch(
    () => formData.value.saScore,
    (newVal, oldVal) => {
      if (newVal !== oldVal) {
        formData.value.saSynthesizeScore = Math.round((Number(newVal) + Number(formData.value.prScore) + Number(formData.value.rtScore)) / 3);
      }
    }
  );
</script>

<style scoped></style>
