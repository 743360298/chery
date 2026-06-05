<template>
  <a-modal
    v-model:open="modalVisible"
    :title="modalTitle"
    width="600px"
    :mask-closable="false"
    :centered="true"
    @cancel="handleCancel"
    @ok="handleConfirm"
    :confirm-loading="uploading"
    :ok-text="okButtonText"
  >
    <a-form ref="formRef" :model="formState" :label-col="{ span: 6 }" :wrapper-col="{ span: 13 }" :rules="rules" :key="formResetKey">
      <CsFormItem :label="t('main.pr.上传人')" :model-value="formState.uploaderName || '-'" :span="1" disabled-item style="margin-top: 20px" />
      <CsFormItem :label="t('main.pr.上传人部门')" :model-value="formState.uploaderDeptName || '-'" :span="1" disabled-item />
      <CsFormItem :label="t('main.pr.上传时间')" :model-value="formState.uploadTime || '-'" :span="1" disabled-item />
      <CsFormItem v-if="isEditMode" :label="t('main.pr.当前版本')" :model-value="displayVersion" :span="1" disabled-item />
      <CsFormItem
        :label="t('main.pr.文件名称')"
        v-model="formState.fileName"
        prop="fileName"
        :span="1"
        form-type="input"
        :placeholder="t('main.pr.请输入文件名称')"
        :rules="rules.fileName"
      />
      <a-col :span="24">
        <a-form-item :label="t('main.pr.上传文件')" prop="file" :label-col="{ span: 6 }" :wrapper-col="{ span: 13 }" :rules="rules.file">
          <CsUploadBtn :file-type="excelFileType" :max-count="1" layout="button" :show-upload-list="true" @uploads="handleUploads" />
        </a-form-item>
      </a-col>
    </a-form>
  </a-modal>
</template>

<script setup lang="ts">
  import { ref, watch, computed, nextTick } from 'vue';
  import dayjs from 'dayjs';
  import { message } from 'ant-design-vue';
  import { useUserStoreWithOut } from '@/store/modules/user';
  //import { uploadFile } from '@/api/common/api';
  import { prCheckimportExcel, editPCheckLibraryVersion } from '../api';
  import type { UploadFile } from 'ant-design-vue';
  // @ts-ignore
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  // @ts-ignore
  import CsUploadBtn from '@/components/CsForm/CsUploadBtn.vue';
  import { ACCEPT_CONFIG } from '@/components/CsForm/config';
  import microHelper from '/@/utils/microHelper';
  import { useI18n } from '@/hooks/web/useI18n';

  interface Props {
    modelValue?: boolean;
    businessDomain?: string;
    nodeId?: string | number;
    id?: string | number;
    fileName?: string;
    version?: number | string;
    mode?: 'upload' | 'editFile';
  }

  const props = withDefaults(defineProps<Props>(), {
    modelValue: false,
    businessDomain: '',
    nodeId: '',
    id: '',
    fileName: '',
    version: '',
    mode: 'upload',
  });

  const emit = defineEmits(['update:modelValue', 'success']);

  const { t } = useI18n();
  const userStore = useUserStoreWithOut();
  const modalVisible = computed({
    get: () => props.modelValue,
    set: (val) => emit('update:modelValue', val),
  });

  // 根据 mode 判断是否为编辑模式
  const isEditMode = computed(() => props.mode === 'editFile');

  // 显示的版本文本
  const displayVersion = computed(() => {
    const v: any = props.version;
    if (v === undefined || v === null || v === '') return '-';
    const num = Number(v);
    return Number.isNaN(num) ? String(v) : `V${num}`;
  });

  // 弹窗标题也
  const modalTitle = computed(() => {
    return isEditMode.value ? t('main.pr.更新PR检查库') : t('main.pr.上传PR检查库');
  });

  // 确认按钮文字
  const okButtonText = computed(() => {
    return isEditMode.value ? t('main.pr.更新') : t('sys.btn.确认');
  });

  const uploading = ref(false);
  const fileList = ref<UploadFile[]>([]);
  const formRef = ref<any>();
  // checkFiles 需为对象数组
  const checkFiles = ref<Array<{ attachmentId?: string | number; attachmentName?: string }>>([]);
  const formResetKey = ref(0);

  // Excel 文件类型配置
  const excelFileType = ACCEPT_CONFIG.getAll('excel');

  // 表单校验规则
  const rules = {
    fileName: [{ required: true, message: t('main.pr.请输入文件名称'), trigger: 'blur' }] as any,
    file: [
      {
        required: true,
        validator: (_rule: any, _value: any) => {
          if (fileList.value.length === 0) {
            return Promise.reject(new Error(t('main.pr.请选择要上传的文件')));
          }
          return Promise.resolve();
        },
        trigger: 'change',
      },
    ],
  };

  // 表单数据
  const formState = ref({
    uploaderName: '',
    uploaderUser: '',
    uploaderDeptName: '',
    uploaderDeptCode: '',
    uploadTime: '',
    fileName: '',
  });

  // 获取当前时间字符串
  const getCurrentTime = () => dayjs().format('YYYY-MM-DD HH:mm:ss');

  // 初始化表单数据
  const initFormData = () => {
    const userInfo = userStore.getUserInfo;
    // 自动填充上传时间
    formState.value.uploadTime = getCurrentTime();
    formState.value.uploaderName = userInfo.realname || '';
    formState.value.uploaderUser = userInfo.username || '';
    formState.value.uploaderDeptName = userInfo.orgCodeDictText || '';
    formState.value.uploaderDeptCode = userInfo.orgCode || '';
  };

  // 监听弹窗打开
  watch(
    () => props.modelValue,
    (newVal) => {
      if (newVal) {
        initFormData();
        fileList.value = [];
        checkFiles.value = [];
        // 如果是编辑模式，使用传入的 fileName，否则清空
        if (isEditMode.value && props.fileName) {
          formState.value.fileName = props.fileName;
        } else {
          formState.value.fileName = '';
        }
        formResetKey.value += 1;
      } else {
        fileList.value = [];
        checkFiles.value = [];
        formState.value.fileName = '';
        formResetKey.value += 1;
      }
    }
  );

  // 监听 fileName prop 变化（编辑模式下）
  watch(
    () => props.fileName,
    (newVal) => {
      if (isEditMode.value && newVal) {
        formState.value.fileName = newVal;
      }
    }
  );

  // 处理文件上传事件（从 CsUploadBtn 获取文件列表）
  const handleUploads = (uploadedFileList: any[]) => {
    // 更新 fileList，用于表单验证和后续处理
    fileList.value = uploadedFileList as UploadFile[];

    // 提取 checkFiles 所需字段（对象数组，取首个文件）
    const first = uploadedFileList && uploadedFileList[0];
    if (first) {
      const dotIndex = typeof first.name === 'string' ? first.name.lastIndexOf('.') : -1;
      const nextFileName = dotIndex > 0 ? first.name.substring(0, dotIndex) : String(first.name || '');
      formState.value.fileName = nextFileName;
      checkFiles.value = [
        {
          attachmentId: first.response?.result?.url,
          attachmentName: first.name,
        },
      ];
    } else {
      checkFiles.value = [];
    }

    // 触发表单验证
    setTimeout(() => {
      if (formRef.value) {
        if (formState.value.fileName) {
          formRef.value.clearValidate(['fileName']);
        } else {
          formRef.value.validateFields(['fileName']).catch(() => {});
        }
        formRef.value.validateFields(['file']).catch(() => {
          // 忽略校验错误，只是触发校验
        });
      }
    }, 0);
  };

  // 取消
  const handleCancel = () => {
    modalVisible.value = false;
    fileList.value = [];
    formState.value.fileName = '';
    checkFiles.value = [];
    formResetKey.value += 1;
  };

  // 确认上传
  const handleConfirm = async () => {
    if (uploading.value) {
      return;
    }
    // 表单校验（包括文件名称和文件）
    if (formRef.value) {
      try {
        await formRef.value.validateFields(['fileName', 'file']);
      } catch (error) {
        // 验证失败，不继续执行
        return;
      }
    }
    const selectedFile = fileList.value[0];
    if (!selectedFile.originFileObj) {
      message.warning(t('main.pr.文件选择异常，请重新选择'));
      return;
    }
    if (!checkFiles.value.length || !checkFiles.value[0].attachmentId || !checkFiles.value[0].attachmentName) {
      message.warning(t('main.pr.文件信息缺失，请重新选择文件'));
      return;
    }

    uploading.value = true;
    try {
      const formData = new FormData();
      formData.append('file', selectedFile.originFileObj);

      // 上传参数：不再使用 prCheck 包裹，直接传递字段
      const payload: Record<string, any> = {
        fileName: formState.value.fileName,
        checkFiles: checkFiles.value,
      };

      // 上传模式下需要携带业务领域相关信息
      if (!isEditMode.value) {
        payload.businessDomain = props.businessDomain || '';
        payload.businessDomainId = props.nodeId?.toString() || '';
      } else {
        // 更新模式下，将 id 也放到 prCheck 参数中
        if (!props.id) {
          message.error(t('main.pr.更新失败：缺少ID参数'));
          uploading.value = false;
          return;
        }
        payload.id = props.id?.toString() || '';
      }

      // 兼容 CT 模块的传参方式：param 使用 Blob，parseParams 传 JSON 字符串
      const paramBlob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
      formData.append('prCheck', paramBlob, 'params.json');
      formData.append('wwwprCheck', JSON.stringify(payload));

      // const headers = {
      //   'Content-Type': 'multipart/form-data',
      // };

      let response;

      //判断是更新还是上传
      if (isEditMode.value) {
        // 更新模式：调用更新接口，id 已在 prCheck 参数中
        response = await editPCheckLibraryVersion(formData);
      } else {
        // 上传模式：调用原上传接口
        response = await prCheckimportExcel(formData);
      }
      // 处理响应结果
      let success = false;
      let detailId = '';
      let responseFileName = '';
      let responseVersion = '';
      let responseRootId = '';

      // helper: parse string response for edit mode
      const parseEditResponseString = (resp: string) => {
        const out = { success: false, detailId: '', fileName: '', version: '', rootId: '' };
        if (!(resp.includes('成功') || resp.includes('success'))) return out;
        out.success = true;
        const newIdIndex = resp.indexOf('newId');
        if (newIdIndex !== -1) {
          const sub = resp.substring(newIdIndex);
          const idMatch = sub.match(/id=([0-9]+)/);
          if (idMatch) {
            out.detailId = idMatch[1];
          } else {
            const fallbackMatch = resp.match(/newId[:：]\s*([0-9]+)/);
            if (fallbackMatch) out.detailId = fallbackMatch[1];
          }
        } else {
          const fallbackMatch = resp.match(/newId[:：]\s*([0-9]+)/);
          if (fallbackMatch) out.detailId = fallbackMatch[1];
        }
        const fileNameMatch = resp.match(/fileName=([^,]+)/);
        const versionMatch = resp.match(/version=([^,]+)/);
        const rootIdMatch = resp.match(/rootId=([^,]+)/);
        if (fileNameMatch) out.fileName = fileNameMatch[1];
        if (versionMatch) out.version = versionMatch[1];
        if (rootIdMatch) out.rootId = rootIdMatch[1];
        return out;
      };

      if (isEditMode.value) {
        if (typeof response === 'string') {
          const parsed = parseEditResponseString(response);
          if (parsed.success) {
            success = true;
            detailId = parsed.detailId || props.id?.toString() || '';
            responseFileName = parsed.fileName || '';
            responseVersion = parsed.version || '';
            responseRootId = parsed.rootId || '';
          }
        } else if (response && (response.code === 200 || response.success === true)) {
          // JSON response
          success = true;
          detailId = response.newId || response.id || response.result?.newId || response.result?.id || props.id?.toString() || '';
          responseFileName = response.fileName || response.result?.fileName || '';
          responseVersion = response.version || response.result?.version || '';
          responseRootId = response.rootId || response.result?.rootId || '';
        }
      } else {
        // 上传模式：后端可能返回字符串，如"导入成功！ID:1996484324541612033"
        if (typeof response === 'string') {
          const match = response.match(/ID[:：]\s*([0-9]+)/);
          if (match) {
            detailId = match[1];
            success = true;
          }
        } else if (response && (response.code === 200 || response.success === true)) {
          // 正常 JSON 返回
          detailId = response.id || response.result?.id || '';
          responseRootId = response.rootId || response.result?.rootId || '';
          success = true;
        }
      }

      if (success) {
        const inputFileName = formState.value.fileName;
        message.success(isEditMode.value ? t('main.pr.更新成功') : t('main.pr.上传成功'));
        modalVisible.value = false;
        emit('success');
        // 等待父组件刷新数据完成后再跳转（延迟100ms确保刷新请求已发起）
        await nextTick();
        setTimeout(() => {
          // 编辑模式下优先使用返回的 newId（detailId），如果没有则使用传入的 id；上传模式下使用返回的 detailId
          const targetId = isEditMode.value ? detailId || props.id?.toString() || '' : detailId;

          // 使用从响应中解析出的文件名和版本号，fallback 到弹窗关闭前填写的文件名
          const actualFileName = responseFileName || inputFileName || '';
          const actualVersion = responseVersion || (isEditMode.value ? 'new' : '1');

          // 构建页签标题，包含版本信息
          let tabTitle = actualFileName;
          if (tabTitle.length > 15) {
            tabTitle = tabTitle.substring(0, 15) + '...';
          }

          const fullTabTitle = actualVersion && actualVersion !== 'new' ? `${tabTitle}(V${actualVersion})` : tabTitle;

          microHelper.forcePush({
            name: 'CheckLibraryDetail',
            params: { type: 'edit', id: targetId },
            query: {
              fileName: actualFileName,
              tab: fullTabTitle,
              version: actualVersion, // 传递版本信息
              fromUpload: isEditMode.value ? 'false' : 'true', // 标记是否来自上传
              fromUpdate: isEditMode.value ? 'true' : 'false', // 标记是否来自更新
              newVersionId: targetId, // 新版本的ID，用于识别这是新上传/更新的版本
              rootId: responseRootId, // 传递 rootId 用于跨版本识别
            },
          });
          // 页签标题由微前端框架通过 query.tab 参数自动设置
        }, 100);
        // 重置表单
        fileList.value = [];
        checkFiles.value = [];
        formState.value.fileName = '';
        formResetKey.value += 1;
      } else {
        const msg = typeof response === 'string' ? response : response?.message;
        message.error(msg || (isEditMode.value ? t('main.pr.更新失败，请稍后再试') : t('main.pr.上传失败，请稍后再试')));
      }
    } catch (error: any) {
      message.error(error?.message || t('main.pr.上传失败，请稍后再试'));
    } finally {
      uploading.value = false;
    }
  };
</script>

<style scoped></style>
