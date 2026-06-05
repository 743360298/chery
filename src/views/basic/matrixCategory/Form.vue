<!-- Matrix Category 表单 -->
<template>
  <a-layout class="company-cancellation-form p-[16px]" :key="formKey">
    <a-spin tip="Loading..." :spinning="loading">
      <a-layout-content class="mh-[280px] m-0">
        <BaseInfo ref="baseInfoRef" :form-state="formState" :disabled="disabled" :is-add="pageType === 'add'" />

        <div class="form-footer">
          <a-space>
            <a-button v-if="!disabled" type="primary" @click="handleConfirm" :loading="loading">{{ t('sys.btn.保存') }}</a-button>
            <a-button @click="handleCancel">{{ disabled ? t('sys.btn.关闭') : t('sys.btn.取消') }}</a-button>
          </a-space>
        </div>
      </a-layout-content>
    </a-spin>
  </a-layout>
</template>

<script lang="ts" name="MatrixCategoryForm" setup>
  import { computed, onMounted, onUnmounted, ref } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import { useI18n } from '@/hooks/web/useI18n';
  import { message } from 'ant-design-vue';
  import BaseInfo from './components/BaseInfo.vue';
  import { useFormState } from './data';
  import { getMatrixCategoryDetail, saveOrUpdateMatrixCategory } from './api';
  import microHelper from '@/utils/microHelper';
  import microConfirm from '@/utils/microConfirm';
  import { useUserStoreWithOut } from '@/store/modules/user';

  const { t } = useI18n();
  const LIST_ROUTE_NAME = 'MatrixCategory';
  const skipRedirectOnUnmount = ref(false);
  const route = useRoute();
  const router = useRouter();
  const userStore = useUserStoreWithOut();
  const id = route.params.id;
  const pageType = route.params.type as string;

  const formState = useFormState();
  const loading = ref(false);
  const baseInfoRef = ref();
  const formKey = ref<string>(Array.isArray(id) ? (id[0] ?? 'new') : (id ?? 'new'));

  const disabled = computed(() => pageType === 'detail');

  const validate = async () => {
    if (baseInfoRef.value?.validate) {
      await baseInfoRef.value.validate();
    }
  };

  const handleConfirm = async () => {
    try {
      await validate();
    } catch {
      return;
    }

    const confirm = await microConfirm.confirmSubmission();
    if (!confirm) {
      return;
    }

    try {
      loading.value = true;
      const params: Record<string, any> = {
        id: formState.id,
        categoryName: formState.categoryName,
        categoryCode: formState.categoryCode,
        ruleId: formState.ruleId,
        sodId: formState.sodId,
      };
      if (!params.id) {
        delete params.id;
      }
      if (params.ruleId === '' || params.ruleId === undefined || params.ruleId === null) {
        delete params.ruleId;
      }
      if (params.sodId === '' || params.sodId === undefined || params.sodId === null) {
        delete params.sodId;
      }
      const isUpdate = pageType !== 'add';
      const res = await saveOrUpdateMatrixCategory(params, isUpdate);
      message.success(t('main.index.保存成功'));
      await microHelper.reloadPage('MatrixCategory');

      if (pageType === 'add') {
        const createdId = res as string | number | undefined;
        const targetId = createdId ?? formState.id ?? (Array.isArray(id) ? id[0] : id);
        if (targetId) {
          skipRedirectOnUnmount.value = true;
          await microHelper.closeCurrent({ name: 'MatrixCategory' });

          // 跳转，后端返回id跳转详情页
          // await router.push({
          //   name: 'MatrixCategoryForm',
          //   params: { type: 'edit', id: String(targetId) },
          //   query: { tab: `${t('main.index.内控矩阵分类')}-${t('main.index.编辑')}` },
          // });
        } else {
          await microHelper.closeCurrent({ name: 'MatrixCategory' });
        }
        return;
      }

      await microHelper.closeCurrent({ name: 'MatrixCategory' });
      // await fetchDetail();
      return;
    } finally {
      loading.value = false;
    }
  };

  const handleCancel = async () => {
    if (pageType === 'detail') {
      const confirm = await microHelper.closeAndPush({ name: 'MatrixCategory' });
      if (!confirm) {
        return;
      }
    } else {
      const confirm = await microConfirm.confirmClose(true, { name: 'MatrixCategory' });
      if (!confirm) {
        return;
      }
    }
  };

  const fetchDetail = async () => {
    const targetId = Array.isArray(id) ? id[0] : id;
    if (!targetId) {
      return;
    }
    loading.value = true;
    try {
      const detail = await getMatrixCategoryDetail({ id: targetId });
      if (detail) {
        Object.assign(formState, detail);
        const rawFlag = detail.flag;
        formState.flag = rawFlag === true || rawFlag === 1 || rawFlag === '1';
        formKey.value = String(targetId);
        if (detail.ruleId !== undefined && detail.ruleId !== null && detail.ruleId !== '') {
          formState.ruleId = String(detail.ruleId);
        }
        if (detail.sodId !== undefined && detail.sodId !== null && detail.sodId !== '') {
          formState.sodId = String(detail.sodId);
        }
        formState.ruleName = detail.ruleName ?? formState.ruleName ?? '';
        formState.sodName = detail.sodName ?? formState.sodName ?? '';
      }
    } finally {
      loading.value = false;
    }
  };

  onMounted(async () => {
    if (pageType === 'add') {
      const userInfo = await userStore.getUserInfoAction();
      if (userInfo) {
        formState.createBy_dictText = userInfo.realname || userInfo.username || '';
        formState.sysOrgCode_dictText = userInfo.orgCodeDictText || userInfo.orgCode || '';
        formState.flag = false;
      }
    } else {
      await fetchDetail();
    }
  });
</script>

<style scoped></style>
