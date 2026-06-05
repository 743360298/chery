<!-- KCP管理表单 -->
<template>
  <a-layout class="company-cancellation-form p-[16px]" :key="id">
    <a-spin tip="Loading..." :spinning="loading">
      <a-layout-content class="mh-[280px] m-0">
        <BaseInfo ref="baseInfoRef" v-model:formState="formState" item-title="基本信息" :disabled="disabled" :matrix-options="matrixOptions" />

        <ProcessInfo ref="processInfoRef" v-model:formState="formState" item-title="流程信息" :disabled="disabled" />

        <RiskInfo ref="riskInfoRef" v-model:formState="formState" item-title="风险信息" :disabled="disabled" />

        <InternalControl v-model:formState="formState" item-title="内控制度" :disabled="disabled" />

        <ControlDoc v-model:formState="formState" item-title="控制文档" :disabled="disabled" />

        <InternalControlTestDoc v-model:formState="formState" item-title="内控测试文档" :disabled="disabled" />

        <div class="form-footer">
          <a-space>
            <a-button v-if="formState.status === KcpStatus.DRAFT && !disabled" type="primary" @click="handleSave">{{ t('sys.btn.保存') }}</a-button>
            <a-button v-if="!disabled" type="primary" @click="handleSubmit">{{ t('sys.btn.提交') }}</a-button>
            <a-button @click="handleCancel">{{ t('sys.btn.取消') }}</a-button>
          </a-space>
        </div>
      </a-layout-content>
    </a-spin>
  </a-layout>
</template>

<script lang="ts" name="KCPForm" setup>
  import { computed, nextTick, onMounted, ref, watch } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import { getKcpDetail, saveOrUpdateKcp, getProcessMatrixList, riskInfoByIds } from './api';
  import { useI18n } from '@/hooks/web/useI18n';
  import { useUserStoreWithOut } from '@/store/modules/user';
  import { message } from 'ant-design-vue';
  import BaseInfo from './components/BaseInfo.vue';
  import ProcessInfo from './components/ProcessInfo.vue';
  import RiskInfo from './components/RiskInfo.vue';
  import { useFormState } from './data';
  import InternalControl from './components/InternalControl.vue';
  import ControlDoc from './components/ControlDoc.vue';
  import InternalControlTestDoc from './components/InternalControlTestDoc.vue';
  import microHelper from '@/utils/microHelper';
  import microConfirm from '@/utils/microConfirm';
  import { KcpStatus } from './enum';
  import { RiskItem } from '@/views/basic/kcp/type';
  const { t } = useI18n();
  const route = useRoute();
  const router = useRouter();
  const userStore = useUserStoreWithOut();
  const id = route.params.id;
  const pageType = route.params.type;
  const loading = ref(false);

  const disabled = computed(() => {
    return pageType === 'detail' ? true : false;
  });

  const formState = useFormState();
  interface MatrixOption {
    label: string;
    value: string;
  }
  const matrixOptions = ref<MatrixOption[]>([]);
  const matrixOptionMap = ref<Record<string, string>>({});

  // 获取各个子组件的ref
  const baseInfoRef = ref();
  const processInfoRef = ref();
  const riskInfoRef = ref();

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

      // 流程信息验证
      if (processInfoRef.value?.validate) {
        promises.push(processInfoRef.value.validate());
      }

      // 风险信息验证
      if (riskInfoRef.value?.validate) {
        promises.push(riskInfoRef.value.validate());
      }

      await Promise.all(promises);
      return true;
    } catch (error) {
      const errorMessage =
        error && typeof error === 'object' && 'message' in error && typeof (error as any).message === 'string'
          ? (error as any).message
          : t('main.index.请填写所有必填项');
      message.error(errorMessage);
      return false;
    }
  };

  /**
   * 通用保存方法
   * @param status 状态：1-启用 2-禁用 3-草稿，null表示不改变状态
   * @param needValidate 是否需要验证，默认为true
   * @returns 返回 true 表示成功，false 表示失败
   */
  const saveData = async (status: number | null = null): Promise<boolean> => {
    try {
      loading.value = true;

      // 1. 将内控制度文件列表转换为ID数组
      if (formState.internalControlDocs && formState.internalControlDocs.length > 0) {
        const ids = formState.internalControlDocs.map((f) => f.fileId || f.id).filter((id): id is number => id !== undefined);
        formState.internalControlDocIds = Array.from(new Set(ids));
      } else {
        formState.internalControlDocIds = [];
      }

      // 2. 将控制文档列表转换为ID数组
      if (formState.controlDocs && formState.controlDocs.length > 0) {
        const ids = formState.controlDocs.map((f) => f.fileId || f.id).filter((id): id is number => id !== undefined);
        formState.controlDocIds = Array.from(new Set(ids));
      } else {
        formState.controlDocIds = [];
      }

      // 3. 创建提交数据（排除前端展示用的字段）
      const { internalControlDocs, businessDomain, processLevel, controlDocs, riskLevel, riskDescription, ...submitData } = formState;

      // 4. 设置状态（如果传入了status，则更新状态；否则保持原状态）
      if (status !== null) {
        submitData.status = status;
      }

      if (submitData.riskList.length > 0) {
        submitData.riskIds = submitData.riskList.map((r) => r.id).join(',');
      } else {
        submitData.riskIds = '';
      }

      // 处理 responsibleDepartmentId 的格式（支持字符串和数组）
      if (Array.isArray(formState.responsibleDepartmentId)) {
        // 如果是数组，取第一个元素
        submitData.responsibleDepartmentId = formState.responsibleDepartmentId[0] || '';
      } else if (formState.responsibleDepartmentId) {
        // 如果是字符串或数字，直接使用
        submitData.responsibleDepartmentId = formState.responsibleDepartmentId;
      } else {
        // 否则为空
        submitData.responsibleDepartmentId = '';
      }

      if (formState.matrixId) {
        submitData.matrixName = matrixOptionMap.value[formState.matrixId] || formState.matrixId;
      } else {
        submitData.matrixName = '';
      }

      // 5. 提交数据
      const res = await saveOrUpdateKcp(submitData, pageType === 'add' ? false : true);
      message.success(status === KcpStatus.ENABLED ? t('main.index.提交成功') : t('main.index.保存成功'));
      await microHelper.reloadPage('KCP');

      const createdId = res as string | number | undefined;
      const editPageId = (Array.isArray(id) ? id[0] : id) as string | number | undefined;
      const formId = formState.id as string | number | undefined;

      if (status === KcpStatus.ENABLED) {
        await microHelper.closeCurrent({ name: 'KCPIndex' });
        return true;
      }

      if (pageType === 'add') {
        const targetId = createdId ?? submitData.id ?? formId ?? editPageId;
        if (targetId) {
          await microHelper.closeCurrent();
          await router.push({
            name: 'KCPForm',
            params: { type: 'edit', id: String(targetId) },
            query: { tab: `${t('main.index.KCP管理')}-${t('main.index.编辑')}` },
          });
        }
        return true;
      }

      const targetId = formId ?? editPageId;
      await fetchDetail(targetId);
      return true;
    } catch (error) {
      // 错误已由接口统一处理
      return false;
    } finally {
      loading.value = false;
    }
  };

  // 保存（保持原状态不变，不需要验证）
  const handleSave = async () => {
    const confirm = await microConfirm.confirmSave();
    if (!confirm) {
      return false;
    }
    saveData(null);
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
    await saveData(KcpStatus.ENABLED);
  };

  // 取消
  const handleCancel = async () => {
    if (pageType === 'detail') {
      await microHelper.closeAndPush({ name: 'KCPIndex' });
    } else {
      await microConfirm.confirmClose(true, { name: 'KCPIndex' });
    }
  };

  const loadMatrixOptions = async () => {
    try {
      const result = await getProcessMatrixList({ pageSize: 9999998, pageNo: 1 });
      let data: any[] = [];
      if (Array.isArray(result)) {
        data = result;
      } else if (result?.records) {
        data = result.records;
      }
      const optionMap: Record<string, string> = {};
      matrixOptions.value = data
        .map((item) => {
          const label = item.categoryName || item.name || item.processName || item.title || '-';
          const rawValue = item.id ?? item.processNodeId ?? item.categoryName;
          if (rawValue === undefined || rawValue === null || rawValue === '') {
            return null;
          }
          const value = String(rawValue);
          optionMap[value] = label;
          return {
            label,
            value,
          };
        })
        .filter((item): item is MatrixOption => !!item);
      matrixOptionMap.value = optionMap;
    } catch (error) {
      matrixOptions.value = [];
      matrixOptionMap.value = {};
    }
  };

  const populateFormFromDetail = async (detail: Record<string, any>) => {
    if (!detail) {
      return;
    }

    Object.assign(formState, detail);

    const matrixValueRaw =
      detail.matrixId !== undefined && detail.matrixId !== null && detail.matrixId !== ''
        ? detail.matrixId
        : detail.matrixCategoryName || detail.categoryName || formState.matrixId || '';
    const matrixValue = matrixValueRaw !== undefined && matrixValueRaw !== null ? String(matrixValueRaw) : '';

    formState.matrixId = matrixValue;
    formState.matrixName =
      matrixOptionMap.value[matrixValue] || detail.matrixName || detail.matrixCategoryName || detail.categoryName || formState.matrixName || '';

    if (detail.responsibleDepartmentId !== undefined && detail.responsibleDepartmentId !== null && detail.responsibleDepartmentId !== '') {
      if (Array.isArray(detail.responsibleDepartmentId)) {
        formState.responsibleDepartmentId = detail.responsibleDepartmentId.join(',');
      } else {
        formState.responsibleDepartmentId = String(detail.responsibleDepartmentId);
      }
    } else {
      formState.responsibleDepartmentId = '';
    }

    if (detail.responsibleDepartment_dictText) {
      formState.responsibleDepartment_dictText = detail.responsibleDepartment_dictText;
    }
    if (detail.responsibleDepartment) {
      formState.responsibleDepartment = detail.responsibleDepartment;
    }

    if (detail.internalControlDocs && Array.isArray(detail.internalControlDocs)) {
      formState.internalControlDocs = detail.internalControlDocs.map((file: any) => ({
        id: file.fileId,
        fileId: file.fileId,
        fileName: file.fileName,
        fileUrl: file.fileId,
        suffix: file.suffix || file.fileType || '',
        fileSize: file.fileSize || '-',
        associatedBy: file.associatePerson_dictText || file.associatePerson || '',
        associatedTime: file.associateTime || '',
      }));
    } else {
      formState.internalControlDocs = [];
    }

    if (detail.controlDocs && Array.isArray(detail.controlDocs)) {
      formState.controlDocs = detail.controlDocs.map((file: any) => ({
        id: file.fileId,
        fileId: file.fileId,
        fileName: file.fileName,
        fileUrl: file.fileId,
        suffix: file.suffix || file.fileType || '',
        fileSize: file.fileSize || '-',
        associatedBy: file.associatePerson_dictText || file.associatePerson || '',
        associatedTime: file.associateTime || '',
      }));
    } else {
      formState.controlDocs = [];
    }

    formState.riskList = await getRiskInfoByIds(detail.ids);
  };

  const getRiskInfoByIds = async (ids: string[]) => {
    if (ids && ids.length > 0) {
      const res = await riskInfoByIds({ ids });
      return res.reverse();
    }
    return [];
  };

  const fetchDetail = async (detailId?: string | number) => {
    const rawTargetId = detailId ?? formState.id ?? id;
    const targetId = Array.isArray(rawTargetId) ? rawTargetId[0] : rawTargetId;
    if (!targetId) {
      return;
    }
    const detail = await getKcpDetail({ id: targetId });
    populateFormFromDetail(detail);
  };

  const scrollToFirstError = async () => {
    await nextTick();
    await new Promise((r) => setTimeout(r, 30));
    const errorElements1 = document.querySelectorAll('.error-text');
    const errorElements2 = document.querySelectorAll('.ant-form-item-explain-error');
    const errorElements = [...errorElements1, ...errorElements2];
    if (errorElements.length > 0) {
      errorElements[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  watch(
    () => formState.matrixId,
    (val) => {
      if (!val) {
        formState.matrixName = '';
        return;
      }
      formState.matrixName = matrixOptionMap.value[val] || formState.matrixName || '';
    }
  );

  // 初始化时获取登录用户信息
  onMounted(async () => {
    await loadMatrixOptions();
    if (pageType === 'add') {
      const userInfo = await userStore.getUserInfoAction();
      if (userInfo) {
        // 填充创建人信息
        formState.createBy_dictText = userInfo.realname || userInfo.username || '';
        // 填充创建人部门
        formState.sysOrgCode_dictText = userInfo.orgCodeDictText || userInfo.orgCode || '';
      }
      const newItem: RiskItem = {
        description: '',
        id: '',
        level3Code: '',
        level4Code: '',
        level4Name: '',
        levelText: '',
        mainBody: '',
        mainBodyText: '',
        mainBodyType: '',
      };
      formState.riskList = [newItem];
    } else {
      loading.value = true;
      try {
        const routeId = Array.isArray(id) ? id[0] : id;
        await fetchDetail(routeId);
      } catch (error) {
        // 错误已由接口统一处理
      } finally {
        loading.value = false;
      }
    }
  });
</script>

<style scoped></style>
