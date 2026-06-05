<!-- SOD管理表单 -->
<template>
  <a-layout class="company-cancellation-form p-[16px]" :key="id">
    <a-spin tip="Loading..." :spinning="loading">
      <a-layout-content class="mh-[280px] m-0">
        <BaseInfo ref="baseInfoRef" v-model:formState="formState" :item-title="t('main.index.基本信息')" :disabled="disabled" />

        <DutyInfo ref="dutyInfoRef" v-model:formState="formState" :item-title="t('main.index.职责信息')" :disabled="disabled" />

        <ConflictMatrix v-model:formState="formState" :item-title="t('main.index.职责兼容维护')" :disabled="disabled" />

        <div class="form-footer">
          <a-space>
            <a-button v-if="!disabled && formState.status === SodState.DRAFT" @click="handleSave">{{ t('sys.btn.保存') }}</a-button>
            <a-button v-if="!disabled" type="primary" @click="handleSubmit">{{ t('sys.btn.提交') }}</a-button>
            <a-button @click="closeCurrent">{{ t('sys.btn.取消') }}</a-button>
          </a-space>
        </div>
      </a-layout-content>
    </a-spin>
  </a-layout>
</template>

<script lang="ts" name="SODForm" setup>
  import { useRoute, useRouter } from 'vue-router';
  import { useI18n } from '@/hooks/web/useI18n';
  import { useUserStoreWithOut } from '@/store/modules/user';
  import { useFormState } from './data';
  import { computed, nextTick, onMounted, ref } from 'vue';
  import { getSodDetail, saveOrUpdateSod } from './api';
  import BaseInfo from './components/BaseInfo.vue';
  import DutyInfo from './components/DutyInfo.vue';
  import ConflictMatrix from './components/ConflictMatrix.vue';
  import { message } from 'ant-design-vue';
  import microHelper from '@/utils/microHelper';
  import microConfirm from '@/utils/microConfirm';
  import { SodState } from './enum';

  const { t } = useI18n();
  const route = useRoute();
  const router = useRouter();
  const userStore = useUserStoreWithOut();
  const id = route.params.id;
  const pageType = route.params.type;
  const loading = ref(false);

  // 获取各个子组件的ref
  const baseInfoRef = ref();
  const dutyInfoRef = ref();

  const disabled = computed(() => {
    return pageType === 'detail' ? true : false;
  });

  const formState = useFormState();

  /**
   * 验证所有表单
   */
  const validateAllForms = async () => {
    try {
      const promises: Promise<any>[] = [];

      // 基本信息验证
      if (baseInfoRef.value?.validate) {
        promises.push(baseInfoRef.value.validate());
      }

      // 职责信息验证
      if (dutyInfoRef.value?.validate) {
        promises.push(dutyInfoRef.value.validate());
      }

      await Promise.all(promises);
      return true;
    } catch (error) {
      message.error(t('main.index.请填写所有必填项'));
      return false;
    }
  };
  const scrollToFirstError = async () => {
    await nextTick();
    await new Promise((r) => setTimeout(r, 30));
    const errorElements = document.querySelectorAll('.error-text');
    if (errorElements.length > 0) {
      errorElements[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const populateFormFromDetail = (detail: Record<string, any>) => {
    if (!detail) {
      return;
    }

    Object.assign(formState, detail);
    if (formState.duties && Array.isArray(formState.duties)) {
      sortDuties(formState.duties);
    }
  };

  const fetchDetail = async (detailId?: string | number) => {
    const rawId = detailId ?? formState.id ?? id;
    const targetId = Array.isArray(rawId) ? rawId[0] : rawId;
    if (!targetId) {
      return;
    }
    const res = await getSodDetail({ id: targetId });
    populateFormFromDetail(res);
  };

  /**
   * 通用保存方法
   * @param status 状态：1-启用 2-禁用 3-草稿，null表示不改变状态
   * @param needValidate 是否需要验证，默认为true
   * @returns 返回 true 表示成功，false 表示失败
   */
  const saveData = async (status: number | null): Promise<boolean> => {
    try {
      loading.value = true;

      if (status !== null) {
        formState.status = status;
      }

      const res = await saveOrUpdateSod(formState, pageType !== 'add');
      message.success(status === SodState.ENABLED ? t('main.index.提交成功') : t('main.index.保存成功'));
      await microHelper.reloadPage('SOD');

      const createdId = res as string | number | undefined;
      const formId = formState.id as string | number | undefined;
      const routeId = (Array.isArray(id) ? id[0] : id) as string | number | undefined;

      if (status === SodState.ENABLED) {
        await microHelper.closeCurrent({ name: 'SODIndex' });
        return true;
      }

      if (pageType === 'add') {
        const targetId = createdId ?? formId ?? routeId;
        if (targetId) {
          await microHelper.closeCurrent();
          await router.push({
            name: 'SODForm',
            params: { type: 'edit', id: String(targetId) },
            query: { tab: `${t('main.index.SOD管理')}-${t('main.index.编辑')}` },
          });
        }
        return true;
      }

      const detailId = formId ?? routeId;
      await fetchDetail(detailId);
      return true;
    } catch (error) {
      return false;
    } finally {
      loading.value = false;
    }
  };

  // 保存（草稿状态，不需要验证）
  const handleSave = async () => {
    const confirm = await microConfirm.confirmSave();
    if (!confirm) {
      return false;
    }
    await saveData(null);
  };

  // 提交（启用状态，需要验证）
  const handleSubmit = async () => {
    const valid = await validateAllForms();
    if (!valid) {
      await scrollToFirstError();
      return false;
    }
    const confirm = await microConfirm.confirmSubmission();
    if (!confirm) {
      return false;
    }
    await saveData(SodState.ENABLED);
  };

  // const closeCurrent = async (): Promise<boolean> => {
  //   const confirm = await microConfirm.confirmClose(true, { name: 'SODIndex' });
  //   if (confirm) {
  //     await router.push({ name: 'SODIndex' });
  //     return true;
  //   }
  //   return false;
  // };
  const closeCurrent = async () => {
    if (pageType === 'detail') {
      await microHelper.closeAndPush({ name: 'SODIndex' });
    } else {
      await microConfirm.confirmClose(true, { name: 'SODIndex' });
    }
  };

  // 对职责代码进行排序（A-Z, AA-AZ, BA-BZ...）
  const sortDuties = (duties: any[]) => {
    if (!duties || duties.length === 0) return;

    duties.sort((a, b) => {
      const codeA = a.code;
      const codeB = b.code;

      // 先按长度排序
      if (codeA.length !== codeB.length) {
        return codeA.length - codeB.length;
      }

      // 长度相同，按字母顺序排序
      return codeA.localeCompare(codeB);
    });
  };

  onMounted(async () => {
    if (pageType === 'add') {
      const userInfo = await userStore.getUserInfoAction();
      if (userInfo) {
        formState.createBy_dictText = userInfo.realname || userInfo.username || '';
        formState.sysOrgCode_dictText = userInfo.orgCodeDictText || userInfo.orgCode || '';
      }
    } else {
      const routeId = Array.isArray(id) ? id[0] : id;
      await fetchDetail(routeId);
    }
  });
</script>

<style scoped>
  .footer-buttons {
    margin-top: 24px;
    padding: 16px 0;
    text-align: center;
    border-top: 1px solid #f0f0f0;
  }
</style>
