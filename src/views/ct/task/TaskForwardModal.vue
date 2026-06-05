<template>
  <a-modal
    v-model:open="modalVisible"
    :title="t('main.ct.CT计划转交')"
    width="800px"
    wrap-class-name=""
    @cancel="cancel"
    @ok="handleOk"
    :mask-closable="false"
  >
    <a-spin tip="Loading..." :spinning="loading">
      <a-form ref="ruleFormRef" :model="formState" name="basic" layout="vertical" autocomplete="off" class="task-forward-modal">
        <a-row :gutter="20" style="padding: 20px 10px">
          <CsFormItem :span="2" :label="t('main.ct.原测试人员')" v-model="formState.name" disabled-item />
          <CsFormItem :span="2" :label="t('main.ct.原测试人员部门')" v-model="formState.name" disabled-item />
          <CsFormItem :span="2" :label="t('main.ct.新测试人员')" v-model="formState.name" required prop="name" check />
          <CsFormItem :span="2" :label="t('main.ct.新测试人员部门')" v-model="formState.name" />
        </a-row>
      </a-form>
    </a-spin>
  </a-modal>
</template>

<script lang="ts" setup>
  import { ref, computed, provide } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import { Form } from 'ant-design-vue';
  const { t } = useI18n();

  interface Props {
    modelValue?: boolean;
  }
  const props = withDefaults(defineProps<Props>(), {
    modelValue: false,
  });

  const loading = ref(false);

  const ruleFormRef = ref<typeof Form>();
  provide('ruleFormRef', ruleFormRef);
  const formState = ref({
    name: '',
  });

  const emit = defineEmits(['update:modelValue', 'change']);

  const modalVisible = computed({
    get: () => props.modelValue,
    set: (value) => {
      emit('update:modelValue', value);
    },
  });

  const cancel = () => {
    emit('change', '');
    modalVisible.value = false;
  };

  const handleOk = () => {
    emit('change', '');
    modalVisible.value = false;
  };
</script>

<style lang="less">
  .task-forward-modal {
    .ant-row {
      margin-left: 0 !important;
      margin-right: 0 !important;
    }
  }
</style>
