<template>
  <a-layout class="pr-execute-tests p-[16px]">
    <a-spin :spinning="loading" :tip="t('common.loadingText')">
      <a-layout-content class="p-[10px] mh-[280px] m-0">
        <a-form ref="ruleFormRef" :model="formState" name="basic" layout="vertical" autocomplete="off" :disabled="disabled">
          <!-- 样本信息 -->
          <ExamineSampleCard
            v-model="sampleInfo"
            v-model:is-have-sample="formState.isHaveSample"
            :disabled="disabled"
            @clearValidate="clearValidate"
            @fetch-sample-file="handleFetchSampleFile"
          />

          <!-- 单检查点执行结果卡片 -->
          <PrExecutionResult v-model="formState" :disabled="disabled" @clearValidate="clearValidate" />

          <!-- 缺陷确认 -->
          <PRDefectInfoCard
            ref="prDefectCardRef"
            v-model:model-value="formState"
            :disabled="disabled"
            :pr-create-by="prCreateBy"
            :execute-doc-touch-version="executeDocTouchVersion"
            @clearValidate="clearValidate"
          />

          <!-- 附件信息 -->
          <RtUploadFile v-model="formState.checkSubFiles" :title="t('main.pr.附件信息')" :disabled="disabled" :limit="999" />
        </a-form>

        <div class="form-footer" style="margin-top: 12px">
          <a-space>
            <template v-if="!disabled">
              <a-button type="primary" @click="handleSave">{{ t('sys.btn.保存') }}</a-button>
            </template>
            <a-button @click="handleCancel">{{ t('sys.btn.关闭') }}</a-button>
          </a-space>
        </div>
      </a-layout-content>
    </a-spin>
  </a-layout>
</template>

<script setup lang="ts">
  import { ref, reactive, onMounted, nextTick, watch } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { useRoute } from 'vue-router';
  import { message } from 'ant-design-vue';
  // @ts-ignore
  import PRDefectInfoCard from './components/PRDefectInfoCard.vue';
  // @ts-ignore
  import PrExecutionResult from './components/PrExecutionResult.vue';
  // @ts-ignore
  import ExamineSampleCard from './components/ExamineSampleCard.vue';
  // @ts-ignore
  import RtUploadFile from '@/views/rt/management/components/RtUploadFile.vue';
  import microHelper from '@/utils/microHelper';
  import eventBus from '@/utils/bus';
  import { getCheckSubInfo, getPrSampleFile, executeCheckSub, getKcpInfo, getPRPlanDetail } from './api';
  defineOptions({
    name: 'PRExecuteTestsForm',
  });

  const route = useRoute();
  const pageType = route.params.type as string;
  const checkSubId = route.params.checkSubId as string | undefined;
  const prId = route.params.prId as string | undefined;
  const planId = route.params.id as string | undefined;
  const tab = route.query.tab as string | undefined;
  const prCreateBy = ref('');
  const executeDocTouchVersion = ref(0);
  const loading = ref(false);
  const disabled = ref(pageType === 'detail');
  const { t } = useI18n();

  const formState = reactive({
    testExplain: '',
    defectList: [] as any[],
    checkSubFiles: [] as any[],
    sampleFiles: [] as any[],
    defectSampleCount: undefined as number | undefined,
    isExecute: undefined as any,
    isHaveDoc: undefined as any,
    isHaveSample: undefined as any,
    isDefect: undefined as any,
    checkDetail: {} as any,
    processName: undefined as string | undefined,
    processPath: undefined as any[] | undefined,
    sourceId: prId || '',
  });

  /**
   * 上传样本后调用后端解析并填充 sampleList
   * payload: { attachmentId?, attachmentName?, file? }
   */
  const handleFetchSampleFile = async (payload: { attachmentId?: string; attachmentName?: string; file?: any }) => {
    if (disabled.value) return;
    const { attachmentId } = payload || {};
    if (!attachmentId) return;
    try {
      loading.value = true;
      const formData = new FormData();
      // if file present, use it; else send attachmentId as param blob to maintain API contract
      if (payload.file) {
        const realFile = payload.file?.originFileObj || payload.file;
        formData.append('file', realFile);
      }
      const paramObj: any = {};
      if (planId) paramObj.samplingId = planId;
      const paramBlob = new Blob([JSON.stringify(paramObj)], { type: 'application/json' });
      formData.append('param', paramBlob, 'param.json');
      formData.append('parseParams', JSON.stringify(paramObj));

      const resp = await getPrSampleFile(formData);
      const listLike = resp?.result?.list || resp?.result?.data || resp?.data?.list || resp?.data || resp?.records || resp?.list || resp || [];
      const parsedSampleList = (Array.isArray(listLike) ? listLike : []).map((item: any) => ({
        id: item.id || item.sampleId || '',
        sampleName: item.sampleName || '',
        sampleIndex: item.sampleIndex || '',
        currency: item.currency || '',
        money: item.money || '',
        remark: item.remark || '',
        prId: item.prId || '',
        prCheckSubId: item.prCheckSubId || checkSubId || '',
        isShow: item.isShow ?? 1,
      }));

      sampleInfo.value = {
        reviewSample: sampleInfo.value.reviewSample || [],
        sampleList: parsedSampleList,
      };
      // 同步到 formState，便于后续保存到后端
      (formState as any).sampleList = parsedSampleList;

      // 由于样本数量变化，清除缺陷样本数量的校验状态，让用户重新触发校验
      clearValidate('defectSampleCount');
    } catch (error) {
      message.error(t('main.pr.解析样本文件失败'));
    } finally {
      loading.value = false;
    }
  };
  const ruleFormRef = ref();
  const prDefectCardRef = ref();
  const sampleInfo = ref<{ reviewSample: any[]; sampleList: any[] }>({ reviewSample: [], sampleList: [] });
  // 样本字段使用表单规则进行校验，字段级错误由 a-form 展示

  const clearValidate = async (fieldName?: string | string[]) => {
    await nextTick();
    try {
      const fields = Array.isArray(fieldName) ? fieldName : fieldName ? [fieldName] : [];
      if (fields.some((f) => f === 'isExecute' || f === 'isHaveDoc')) {
        executeDocTouchVersion.value += 1;
      }
      if (fieldName) {
        await ruleFormRef.value?.clearValidate?.(fieldName as any);
      } else {
        await ruleFormRef.value?.clearValidate?.();
      }
    } catch {}
  };

  // 滚动到第一个错误
  const scrollToFirstError = async () => {
    await nextTick();
    await new Promise((r) => setTimeout(r, 30));
    const errorElements = document.querySelectorAll('.ant-form-item-explain-error');
    if (errorElements.length > 0) {
      errorElements[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // 提取的获取检查点详情并回填表单的方法（供初始化和保存后刷新使用）
  const loadCheckSubDetail = async () => {
    if (!checkSubId) {
      return;
    }
    try {
      loading.value = true;
      const resp = await getCheckSubInfo({ id: checkSubId });
      const data = resp?.result || resp?.data || resp;
      const sub = data || {};

      // 将后端可能返回的数字/布尔类标志统一转为字符串，保证与前端下拉/单选组件绑定值类型一致
      const coerceFieldsToString = (target: any, fields: string[]) => {
        if (!target) return;
        fields.forEach((f) => {
          if (target[f] !== undefined && target[f] !== null) {
            target[f] = String(target[f]);
          }
        });
      };
      coerceFieldsToString(sub, ['isExecute', 'isHaveDoc', 'isHaveSample', 'isDefect']);

      (formState as any).id = sub.id || checkSubId;
      (formState as any).prId = sub.prId || (formState as any).prId || prId || '';
      (formState as any).checkDetail = sub.checkDetail || (formState as any).checkDetail || {};
      (formState as any).isExecute = sub.isExecute ?? (formState as any).isExecute;
      (formState as any).isHaveDoc = sub.isHaveDoc ?? (formState as any).isHaveDoc;
      (formState as any).isHaveSample = sub.isHaveSample ?? (formState as any).isHaveSample;
      (formState as any).isDefect = sub.isDefect ?? (formState as any).isDefect;

      formState.testExplain = sub.testExplain || formState.testExplain || '';
      formState.checkSubFiles = Array.isArray(sub.checkSubFiles)
        ? sub.checkSubFiles
        : sub.checkSubFiles
          ? [sub.checkSubFiles]
          : formState.checkSubFiles;

      if (Array.isArray(sub.defectList)) {
        // 可能存在数值型回显字段（如 affectFinancialReport），先转为字符串再赋值
        sub.defectList.forEach((d: any) => {
          if (d && d.affectFinancialReport !== undefined && d.affectFinancialReport !== null) {
            d.affectFinancialReport = String(d.affectFinancialReport);
          }
        });
        formState.defectList = sub.defectList.map((d: any) => ({
          ...(d || {}),
          sourceId: d?.sourceId || sub.prId || prId || '',
          prCheckSubId: d?.prCheckSubId || sub.prCheckSubId || checkSubId || '',
        }));
      } else {
        // 后端返回 null 或者未返回时，明确清空前端的 defectList，保证 UI 与后端一致
        formState.defectList = [];
      }
      (formState as any).defectSampleCount =
        sub.defectSampleCount ?? sub.defectCount ?? (Array.isArray(sub.defectList) ? sub.defectList.length : (formState as any).defectSampleCount);

      const backendSampleFiles = Array.isArray(sub.sampleFiles) ? sub.sampleFiles : sub.sampleFiles ? [sub.sampleFiles] : [];
      (formState as any).sampleFiles = backendSampleFiles.length ? backendSampleFiles : (formState as any).sampleFiles;

      const sampleList = Array.isArray(sub.sampleList) ? sub.sampleList : [];
      sampleInfo.value = {
        reviewSample: (formState as any).sampleFiles || [],
        sampleList,
      };
      (formState as any).sampleList = sampleList.length ? sampleList : (formState as any).sampleList;

      // 如果存在 kcpInfoId，则调用新的接口获取控制点信息（携带 unitCode）
      try {
        const kcpInfoId = sub.kcpInfoId || sub.kcpId || sub.kcpInfo?.kcpInfoId;
        const unitCodeParam = (route.query.unitCode as string) || (formState as any).unitCode || '';
        if (kcpInfoId) {
          const kcpResp = await getKcpInfo({ kcpInfoId, unitCode: unitCodeParam });
          const kcpData = kcpResp?.result || kcpResp?.data || kcpResp || {};
          (formState as any).kcpInfo = {
            kcpInfoId: kcpData.kcpInfoId || kcpData.kcpId || kcpData.id || kcpInfoId,
            processName: kcpData.processName || (formState as any).processName,
            processId: kcpData.processId || undefined,
            controlMatrix: kcpData.controlMatrix,
            processMatrixId: kcpData.processMatrixId,
            businessDomain: kcpData.businessDomain,
            controlPointName: kcpData.controlPointName || (formState as any).kcpInfo?.controlPointName,
            controlPointCode: kcpData.controlPointCode || (formState as any).kcpInfo?.controlPointCode,
            processOwner: kcpData.processOwner,
          };
        }
      } catch (e) {
        // ignore kcp fetch errors
      }
    } catch (error) {
      message.error(t('main.pr.加载检查点信息失败'));
    } finally {
      loading.value = false;
    }
  };

  const handleSave = async () => {
    if (disabled.value) return;
    try {
      await ruleFormRef.value?.validate?.();
    } catch {
      await scrollToFirstError();
      return;
    }

    const defectValid = await prDefectCardRef.value?.validateForm?.();
    if (defectValid === false) {
      await scrollToFirstError();
      return;
    }
    // 样本字段使用 a-form 的字段级校验（在子组件 ExamineSampleCard 中通过 :prop 与 :rules 定义）

    if (!checkSubId) {
      message.error(t('main.pr.缺少检查项ID'));
      return;
    }

    (formState as any).sampleFiles = sampleInfo.value.reviewSample || [];
    (formState as any).sampleList = sampleInfo.value.sampleList || [];

    const effectivePrId = (formState as any).prId || prId;
    if (!effectivePrId) {
      message.error(t('main.pr.缺少参数 prId'));
      return;
    }

    const unitCodeParam = (route.query.unitCode as string) || (formState as any).unitCode || '';
    // 确保每个缺陷项携带 sourceId (prId) 与 prCheckSubId (checkSubId)
    try {
      if (Array.isArray((formState as any).defectList)) {
        (formState as any).defectList = (formState as any).defectList.map((d: any) => ({
          ...(d || {}),
          sourceId: d?.sourceId || effectivePrId,
          prCheckSubId: d?.prCheckSubId || checkSubId || (formState as any).id || '',
          unitCode: d?.unitCode || unitCodeParam,
        }));
      }
    } catch (e) {
      // ignore mapping errors
    }

    // 即便为空，也要向后端携带空字符串（不是 undefined/null）
    const curDefectSample = (formState as any).defectSampleCount;
    if (curDefectSample === undefined || curDefectSample === null || String(curDefectSample).trim() === '') {
      // 后端期望空值时以 0 传递
      (formState as any).defectSampleCount = 0;
    }

    const payload: any = {
      ...formState,
      id: (formState as any).id || checkSubId,
      prId: effectivePrId,
    };

    try {
      loading.value = true;
      const resp = await executeCheckSub(payload);
      if (resp) {
        message.success(t('main.basic.保存成功'));
        try {
          await loadCheckSubDetail();
        } catch (e) {}
        // 发送事件通知 PlanInfo 只更新执行数据，而不是刷新整个页面
        await nextTick();
        eventBus.emit('refreshExecuteData', 'PlanInfo');
        await microHelper.closeCurrent();
      }
    } catch (error) {
      message.error(error instanceof Error ? error.message : t('main.pr.保存失败'));
    } finally {
      loading.value = false;
    }
  };

  const handleCancel = async () => {
    await microHelper.closeCurrent();
  };

  // 监听样本信息变化，同步更新 formState
  watch(
    () => sampleInfo.value.sampleList,
    (newSampleList) => {
      if (newSampleList) {
        (formState as any).sampleList = newSampleList;
        // 当样本数量变化时，清除缺陷样本数量的校验状态
        clearValidate('defectSampleCount');
      }
    },
    { deep: true }
  );

  onMounted(async () => {
    const resp = await getPRPlanDetail(prId);
    if (resp) {
      prCreateBy.value = resp?.createBy || '';
    }

    if (!checkSubId) {
      return;
    }
    try {
      const qProcessName = route.query.processName as string | undefined;
      const qProcessPath = route.query.processPath as string | undefined;
      if (qProcessName) {
        formState.processName = qProcessName;
      }
      if (qProcessPath) {
        try {
          const parsed = JSON.parse(qProcessPath);
          formState.processPath = Array.isArray(parsed) ? parsed : formState.processPath;
        } catch {}
      }
    } catch (e) {}

    // 初始化或刷新检查点详情
    await loadCheckSubDetail();
  });
</script>

<style scoped></style>
