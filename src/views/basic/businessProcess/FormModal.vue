<template>
  <a-modal
    v-model:open="modalVisible"
    :title="getTitle"
    :mask-closable="false"
    @ok="handleOk"
    @cancel="handleClose"
    width="1180px"
    :footer="!disabled ? undefined : null"
  >
    <a-spin tip="Loading..." :spinning="loading">
      <a-form
        ref="ruleFormRef"
        :model="formState"
        name="basic"
        :label-col="{ span: 4 }"
        :wrapper-col="{ span: 18 }"
        autocomplete="off"
        :disabled="disabled"
        style="padding-top: 10px"
        class="business-process-form-modal"
      >
        <CsFormItem
          check
          :label="t('main.index.业务领域')"
          v-model="formState.businessDomain"
          :span="1"
          required
          prop="businessDomain"
          form-type="select"
          code="business_domain"
          @change="changeBusinessDomain"
        />
        <CsFormItem check :label="t('main.index.流程名称')" v-model="formState.name" :span="1" required prop="name" maxlength="50" />
        <BusinessProcessTree
          :key="modalVisible"
          check
          :label="t('main.index.上级记录')"
          v-model="formState.parentId"
          :name="formState.parentName"
          :span="1"
          prop="parentId"
          :p-id="formState.businessDomain"
          :disabled-item="disabled || !!id"
          @change="getParentInfo"
        />
        <!--<CsFormItem-->
        <!--  v-if="level"-->
        <!--  check-->
        <!--  :label="t('main.index.流程编码')"-->
        <!--  v-model="formState.coding"-->
        <!--  :span="1"-->
        <!--  form-type="select"-->
        <!--  required-->
        <!--  prop="coding"-->
        <!--  code="coding"-->
        <!--/>-->
        <a-form-item :label="t('main.index.状态')" name="status" :rules="[{ required: true, message: t('sys.form.请选择') }]">
          <a-switch
            v-model:checked="formState.status"
            :checked-children="t('main.index.启用')"
            :checked-value="1"
            :un-checked-value="2"
            :un-checked-children="t('main.index.禁用')"
          />
        </a-form-item>
        <a-col class="gutter-row" :span="24">
          <a-form-item
            :label="t('main.index.流程OWNER')"
            name="owners"
            :rules="[{ required: true, message: t('sys.form.请选择'), trigger: 'change' }]"
            :label-col="{ span: 4 }"
            :wrapper-col="{ span: 18 }"
          >
            <OwnerTable v-model="formState.owners" @upload="clearValidate" :disabled="disabled" />
          </a-form-item>
        </a-col>

        <CsFormItem
          check
          :label="t('main.index.流程类型')"
          v-model="formState.processType"
          :span="1"
          prop="processType"
          form-type="select"
          code="nk_process_type"
          required
        />
        <CsFormItem
          check
          :label="t('main.index.业务成功要素')"
          v-model="formState.businessSuccessFactors"
          :span="1"
          rows="3"
          required
          prop="businessSuccessFactors"
          form-type="textarea"
          maxlength="800"
        />
        <CsFormItem
          :label="t('main.index.流程定义与目的')"
          v-model="formState.processDefinitionPurpose"
          rows="3"
          :span="1"
          required
          prop="processDefinitionPurpose"
          form-type="textarea"
          maxlength="800"
        />
        <a-col class="gutter-row doc-item" :span="24">
          <a-form-item :label="t('main.index.匹配制度文件')" style="margin-bottom: 10px">
            <a-button v-if="!disabled" type="primary" @click="correlation" style="float: right">{{ t('main.index.关联') }}</a-button>
          </a-form-item>
          <div style="padding: 0 95px 20px">
            <DocTabel :table-data="formState.docs" :disabled="disabled" :default-selected-keys="[]" />
          </div>
        </a-col>
      </a-form>

      <DocumentRepositoryModal
        v-model="docModalVisible"
        @update:data="getDate"
        :default-selected-keys="formState.docs && formState.docs.length > 0 ? formState.docs.map((item) => item.id) : []"
      />
    </a-spin>

    <template #footer>
      <div style="text-align: center">
        <a-button v-if="!disabled" type="primary" @click="handleOk" style="margin-right: 10px">
          {{ t('sys.btn.保存') }}
        </a-button>
        <a-button v-if="!disabled" @click="handleClose">
          {{ t('sys.btn.取消') }}
        </a-button>
      </div>
    </template>
  </a-modal>
</template>

<script lang="ts" setup>
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import { ref, computed, unref, provide, reactive, watch, nextTick, onMounted } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { AddNodeParam } from '@/views/basic/businessProcess/type.d';
  import { Form } from 'ant-design-vue';
  import BusinessProcessTree from '@/views/components/businessProcess/Tree.vue';
  import { detail, save, update } from './api';
  import { message } from 'ant-design-vue';
  import microConfirm from '@/utils/microConfirm';
  import OwnerTable from './components/OwnerTable.vue';
  import DocTabel from './components/DocTabel.vue';
  import DocumentRepositoryModal from '@/views/components/documentRepository/Modal.vue';
  import { useUserStoreWithOut } from '@/store/modules/user';
  import dayjs from 'dayjs';

  provide(
    'disabled',
    computed(() => props.disabled)
  );
  const { t } = useI18n();

  interface Props {
    id?: string;
    disabled?: boolean;
    row?: object;
    modelValue: boolean;
  }
  const props = withDefaults(defineProps<Props>(), {
    id: '',
    disabled: false,
    modelValue: false,
  });

  const userStore = useUserStoreWithOut();
  const docModalVisible = ref(false);
  const loading = ref(false);
  const formSchema = ref({});
  const ruleFormRef = ref<typeof Form>();

  const formState = reactive(new AddNodeParam());
  const originalFormState = reactive(new AddNodeParam());
  const treeKeys = ref([]);

  provide('ruleFormRef', ruleFormRef);

  const emit = defineEmits(['update:modelValue', 'confirm']);

  const modalVisible = computed({
    get: () => props.modelValue,
    set: async (value) => {
      emit('update:modelValue', value);
    },
  });

  const level = computed(() => {
    return (!props.id && formState.level === 'L1') || (props.id && formState.level === 'L2');
  });

  const isFormDataChanged = () => {
    // 使用 JSON.stringify 进行深层比较（适用于纯数据对象）
    return JSON.stringify(formState) !== JSON.stringify(originalFormState);
  };

  watch(
    () => props.id,
    async (newVal) => {
      if (newVal) {
        await nextTick();
        await getDetail();
      } else {
        await nextTick();
        await initDetail();
      }
    },
    { immediate: true, deep: true }
  );

  // 设置标题
  const getTitle = computed(() => {
    if (props.disabled) return `${t('sys.btn.查看')}${t('main.index.流程名称')}`;
    const title = !unref(props.id) ? t('sys.btn.新增') : t('sys.btn.编辑');
    return `${title}${t('main.index.流程名称')}`;
  });

  const getParentInfo = async (data, nodeIds) => {
    formState.level = data.level;
    formState.parentName = data.name;
    treeKeys.value = [...nodeIds, data.id];
    if (data.level === 'L5') {
      await nextTick();
      if ('parentId' in formState) {
        formState.parentId = '';
        formState.parentName = '';
      }
      message.info(t('main.index.最多添加五级流程'));
    }
  };

  // 表单提交事件
  const handleOk = async () => {
    const valid = await validateForm();
    if (!valid) {
      await scrollToFirstError();
      return;
    }

    const isClose = await microConfirm.confirmSubmission();
    if (isClose) {
      const params = {
        ...formState,
        docIdList: formState.docs && formState.docs.length > 0 ? formState.docs.map((item) => item.id).join() : '',
      };
      delete params.docs;
      const isNewRecord = !unref(props.id);
      if (isNewRecord) {
        await save(params);
      } else {
        await update(params);
      }
      modalVisible.value = false;
      emit('confirm', { ...formState, treeKeys: treeKeys.value });
      if (!unref(props.id)) {
        message.success(t('main.index.保存成功'));
      }
      await initDetail();
    }
  };

  const validateForm = async () => {
    try {
      await ruleFormRef.value?.validate();
      return true;
    } catch (error) {
      return false;
    }
  };
  const scrollToFirstError = async () => {
    await nextTick();
    await new Promise((r) => setTimeout(r, 30));
    const errorElements = document.querySelectorAll('.ant-form-item-explain-error');
    if (errorElements.length > 0) {
      errorElements[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const clearValidate = async (key) => {
    await nextTick();
    ruleFormRef.value?.clearValidate([key]);
  };

  const changeBusinessDomain = async () => {
    formState.sodId = '';
    formState.sodName = '';
  };

  const correlation = async () => {
    docModalVisible.value = true;
  };

  const getDate = async (data) => {
    const arr = data.map((item) => {
      return {
        id: item.id,
        fileName: item.fileName,
        fileType: item.suffix,
        fileSize: item.fileSize,
        suffix: item.suffix,
        url: item.url,
        associatePerson: userStore.getUserInfo.username,
        associatePerson_dictText: userStore.getUserInfo.realname,
        associateTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      };
    });

    const docMap = new Map();
    const allDocs = [...(formState.docs || []), ...arr];
    allDocs.forEach((item) => docMap.set(item.id, item));
    // 检查是否有重复文件
    const existingIds = new Set((formState.docs || []).map((item) => item.id));
    const duplicateCount = arr.filter((item) => existingIds.has(item.id)).length;
    if (duplicateCount > 0) {
      message.info(t('main.index.文件已关联'));
    }
    formState.docs = Array.from(docMap.values());
  };

  const handleClose = async () => {
    const hasChanged = isFormDataChanged();
    if (hasChanged) {
      modalVisible.value = true;

      const isClose = await microConfirm.confirmCloseModal();
      if (isClose) {
        if (!props.id) {
          await initDetail();
        }
        modalVisible.value = false;
      }
    } else {
      if (!props.id) {
        await initDetail();
      }
      modalVisible.value = false;
    }
  };

  /**
   * 初始化
   */
  const initDetail = async () => {
    await nextTick();
    await ruleFormRef.value?.clearValidate();
    Object.assign(formState, new AddNodeParam());
  };

  /**
   * 获取详情
   */
  const getDetail = async () => {
    if (props.id) {
      loading.value = true;
      const res = await detail(props.id);
      Object.assign(formState, res);
      Object.assign(originalFormState, formState);
      loading.value = false;
    }
  };
</script>

<style lang="less">
  .business-process-form-modal {
    .doc-item {
      .ant-form-item {
        margin-bottom: 0;
      }
    }
  }
</style>
