<template>
  <a-layout class="saca-plan-form p-[16px]" :key="id">
    <a-spin tip="Loading..." :spinning="loading">
      <a-layout-content class="p-[10px] mh-[280px] m-0">
        <a-form ref="ruleFormRef" :model="formState" name="basic" layout="vertical" autocomplete="off" :disabled="disabled">
          <FraudCompliance :model-value="{ name: '' }" :title="t('main.saca.调查事项')" :show-remarks="false" />
        </a-form>

        <div class="form-footer">
          <a-space>
            <template v-if="!disabled">
              <a-button type="primary" @click="handleSave">{{ t('sys.btn.保存') }}</a-button>
              <a-button type="primary" @click="handleSubmit">{{ t('sys.btn.提交') }}</a-button>
            </template>
            <a-button @click="handleCancel">{{ t('sys.btn.关闭') }}</a-button>
          </a-space>
        </div>
      </a-layout-content>
    </a-spin>
  </a-layout>
</template>

<script lang="ts" name="SacaEvaluateForm" setup>
  import { computed, ref, reactive } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { useRoute } from 'vue-router';
  import { FormData } from './type.d';
  import microHelper from '@/utils/microHelper';
  import FraudCompliance from './components/FraudCompliance.vue';

  const { t } = useI18n();
  const route = useRoute();
  const id = route.params.id;
  const pageType = route.params.type;

  const formState = reactive(new FormData());
  const loading = ref(false);

  const disabled = computed(() => {
    return pageType === 'detail' ? true : false;
  });

  const handleSave = async () => {};

  const handleSubmit = async () => {};

  const handleCancel = async () => {
    await microHelper.closeAndPush({ name: 'SacaEvaluateList' });
  };
</script>
