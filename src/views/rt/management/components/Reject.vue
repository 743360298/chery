<!-- 驳回记录 -->
<template>
  <a-layout class="company-cancellation-form p-[16px]" :key="id">
    <a-layout-content class="p-[10px] mh-[280px] m-0">
      <a-form ref="formRef" layout="vertical">
        <CsCard
          v-for="(item, index) in rejectInfos"
          :key="index"
          :title="`${t('main.rt.驳回记录')} ${rejectInfos.length > 1 ? index + 1 : ''}`"
          class="reject-card"
        >
          <a-row :gutter="32">
            <CsFormItem
              :span="3"
              :label="t('main.rt.缺陷是否关闭')"
              :prop="['flawIsClose']"
              form-type="radio"
              :options="yesNoOptions"
              v-model="item.flawIsClose"
              required
              :disabled-item="true"
            />
            <CsFormItem
              :span="3"
              :label="t('main.rt.复核人')"
              prop="createBy_dictText"
              v-model="item.createBy_dictText"
              required
              :disabled-item="true"
            />
            <CsFormItem :span="3" :label="t('main.rt.复核时间')" prop="acceptanceTime" v-model="item.acceptanceTime" required :disabled-item="true" />
            <CsFormItem :span="1" :label="t('main.rt.驳回原因')" prop="msg" form-type="textarea" v-model="item.msg" required :disabled-item="true" />
          </a-row>
        </CsCard>
      </a-form>
      <div class="form-footer">
        <a-button @click="handleCancel">{{ t('sys.btn.关闭') }}</a-button>
      </div>
    </a-layout-content>
  </a-layout>
</template>

<script lang="ts" setup>
  import { onMounted, ref } from 'vue';
  import CsCard from '@/components/CsCard/index.vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { useRoute } from 'vue-router';
  import { message } from 'ant-design-vue';
  import { getRejectInfo } from '../api';
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import microHelper from '@/utils/microHelper';

  const { t } = useI18n();
  const route = useRoute();
  const id = route.query.rtId;

  // 定义是否选项
  const yesNoOptions = [
    { text: t('main.index.是'), value: '1' },
    { text: t('main.index.否'), value: '2' },
  ];

  interface RejectInfo {
    flawIsClose?: string;
    createBy_dictText?: string;
    acceptanceTime?: string;
    msg?: string;
  }

  const loading = ref(false);
  const rejectInfos = ref<RejectInfo[]>([]);

  // 获取驳回记录数据
  const fetchRejectInfo = async () => {
    try {
      loading.value = true;
      // 从路由参数中获取rtId
      const rtId = id;

      if (!rtId) {
        rejectInfos.value = [];
        return;
      }

      // 调用API获取驳回记录，使用正确的参数名'id'
      const response = await getRejectInfo({ id: rtId });

      rejectInfos.value = response ? response.reverse() : [];
    } catch (error) {
      rejectInfos.value = [];
      message.error(t('main.rt.获取驳回记录失败'));
    } finally {
      loading.value = false;
    }
  };

  onMounted(() => {
    // 获取驳回记录数据
    fetchRejectInfo();
  });

  const handleCancel = async () => {
    await microHelper.closeCurrent({ name: 'RTForm' });
  };
</script>

<style scoped lang="less"></style>
