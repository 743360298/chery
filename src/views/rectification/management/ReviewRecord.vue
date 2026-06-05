<template>
  <a-layout class="p-[16px]" :key="id">
    <a-spin tip="Loading..." :spinning="loading">
      <a-layout-content class="mh-[280px] m-0">
        <a-form ref="ruleFormRef" name="basic" layout="vertical" autocomplete="off" :disabled="true">
          <template v-for="(reviewRecordItem, reviewRecordIndex) in reviewRecordData">
            <RectificationIssues
              v-if="+type === 1"
              :title="`${t('main.rectification.复核记录')} ${reviewRecordData.length - reviewRecordIndex}`"
              :model-value="{
                ...reviewRecordItem,
                rectifyIssues: reviewRecordItem.child,
                infoParams: reviewRecordItem.child.map((item) => item.infoResults),
              }"
              :specified-step="3"
              disabled
            />
            <RectificationIssues
              v-if="+type === 2"
              :title="`${t('main.rectification.验收记录')} ${reviewRecordData.length - reviewRecordIndex}`"
              :model-value="{
                ...reviewRecordItem,
                rectifyIssues: reviewRecordItem.child,
                reviewParams5: reviewRecordItem.child.map((item) => item.infoResults),
              }"
              :specified-step="5"
              isReviewRecord
              disabled
            />
            <RectificationIssues
              v-if="+type === 3"
              :title="`${t('main.rectification.验收记录')} ${reviewRecordData.length - reviewRecordIndex}`"
              :model-value="{
                ...reviewRecordItem,
                rectifyIssues: reviewRecordItem.child,
                reviewParams6: reviewRecordItem.child.map((item) => item.infoResults),
              }"
              :specified-step="6"
              isReviewRecord
              disabled
            />
          </template>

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

<script lang="ts" name="RectificationReviewRecord" setup>
  import { defineAsyncComponent, nextTick, onMounted, ref } from 'vue';
  import { useRoute } from 'vue-router';
  import { useI18n } from '@/hooks/web/useI18n';
  import microHelper from '@/utils/microHelper';
  import { reviewRecord } from './api';

  const RectificationIssues = defineAsyncComponent(() => import('@/views/rectification/defectLedger/components/RectificationIssues.vue'));

  const route = useRoute();
  const { t } = useI18n();
  const id = route.params.id.toString();
  const type = route.params.type.toString();
  const loading = ref(false);
  const reviewRecordData = ref([]);

  const getReviewRecord = async () => {
    loading.value = true;
    try {
      const res = await reviewRecord(id, type);

      // 获取最大的 infoResults 长度
      const maxInfoResultsLength = Math.max(...res.map((item) => item.infoResults.length));

      // 按照索引位置重新组织数据
      const transformedData = [];

      for (let i = 0; i < maxInfoResultsLength; i++) {
        const group = {
          child: [],
        };

        res.forEach((item) => {
          const { name, id, coding, infoResults } = item;

          // 如果当前索引存在对应的 infoResult，则添加到 child 数组中
          if (infoResults[i]) {
            group.child.push({
              name,
              id,
              coding,
              infoResults: infoResults[i],
            });
          }
        });

        // 只有当 child 不为空时才添加到结果中
        if (group.child.length > 0) {
          transformedData.push(group);
        }
      }

      reviewRecordData.value = transformedData.reverse();
    } catch (error) {
      loading.value = false;
    } finally {
      loading.value = false;
    }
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
