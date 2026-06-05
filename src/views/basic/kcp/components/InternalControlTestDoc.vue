<!-- 内控测试文档说明 -->
<template>
  <a-layout class="company-cancellation-form">
    <a-spin tip="Loading..." :spinning="false">
      <a-layout-content>
        <CsCard :title="t(`main.index.${props.itemTitle}`)">
          <a-form ref="formRef" :model="props.formState" layout="vertical" :wrapper-col="{ span: 24 }">
            <a-row :gutter="32">
              <CsFormItem
                :span="1"
                :rows="4"
                :maxRows="4"
                :label="t('main.index.内控测试说明')"
                v-model="props.formState.internalControlDesc"
                prop="internalControlDesc"
                form-type="textarea"
                :disabled-item="props.disabled"
                :maxlength="800"
              />
            </a-row>
          </a-form>
        </CsCard>
      </a-layout-content>
    </a-spin>
  </a-layout>
</template>

<script lang="ts" name="InternalControlTestDoc" setup>
  import CsCard from '@/components/CsCard/index.vue';
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import { KcpFormData } from '../type';
  import { useI18n } from '@/hooks/web/useI18n';
  const { t } = useI18n();
  const props = defineProps<{
    disabled: boolean;
    itemTitle: string;
    formState: KcpFormData;
  }>();
</script>

<style scoped>
  :deep(.ant-form-item) {
    margin-bottom: 16px;
  }
</style>
