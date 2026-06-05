<template>
  <a-layout class="company-cancellation-form p-[16px]" :key="id">
    <a-spin tip="Loading..." :spinning="loading">
      <a-layout-content class="p-[10px] mh-[280px] m-0">
        <a-form ref="ruleFormRef" name="basic" layout="vertical" autocomplete="off" :disabled="true">
          <template v-if="reviewRecordData && reviewRecordData.length > 0" v-for="(item, index) in reviewRecordData">
            <CtReviewRecordView :model-value="item" disabled :title="`${t('main.ct.复核记录')} ${reviewRecordData.length - index}`" />
          </template>
          <a-empty v-else />

          <div class="form-footer">
            <a-space>
              <a-button @click="handleCancel">{{ t('sys.btn.关闭') }}</a-button>
            </a-space>
          </div>
        </a-form>
      </a-layout-content>
    </a-spin>
  </a-layout>
</template>

<script lang="ts" setup>
  import { nextTick, onMounted, ref } from 'vue';
  import { reviewRecord } from './api';
  import { useRoute } from 'vue-router';
  import CtReviewRecordView from './components/CtReviewRecordView.vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import microHelper from '@/utils/microHelper';

  const route = useRoute();
  const { t } = useI18n();
  const id = route.params.id;
  const loading = ref(false);
  const reviewRecordData = ref([]);

  const getReviewRecord = async () => {
    loading.value = true;
    const res = await reviewRecord({ taskId: id });
    reviewRecordData.value = res;
    loading.value = false;
  };

  const handleCancel = async () => {
    // 显示取消确认提示
    await microHelper.closeCurrent();
  };

  onMounted(async () => {
    await nextTick();
    await getReviewRecord();
  });
</script>

<style scoped></style>
