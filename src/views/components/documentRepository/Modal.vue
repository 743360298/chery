<template>
  <a-modal
    v-model:open="modalVisible"
    :title="t('main.index.关联文档')"
    width="1500px"
    wrap-class-name="document-repository-modal"
    @cancel="cancel"
    @ok="handleOk"
    :mask-closable="false"
  >
    <DocumentRepositoryTable ref="docRef" layout="modal" :default-selected-keys="defaultSelectedKeys" />
  </a-modal>
</template>

<script lang="ts" setup>
  import { defineProps, withDefaults, ref, computed, nextTick } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import DocumentRepositoryTable from '@/views/basic/documentRepository/index.vue';

  const docRef = ref<typeof DocumentRepositoryTable>();
  const { t } = useI18n();

  interface Props {
    modelValue?: boolean;
    /** 是否多选 */
    multiple?: boolean;
    /** 默认选中的行key */
    defaultSelectedKeys?: string[] | string;
  }
  const props = withDefaults(defineProps<Props>(), {
    modelValue: false,
    multiple: false,
    defaultSelectedKeys: () => [],
  });

  const emit = defineEmits(['update:modelValue', 'change', 'update:data']);

  const modalVisible = computed({
    get: () => props.modelValue,
    set: (value) => {
      emit('update:modelValue', value);
    },
  });

  const cancel = () => {
    emit('change', '');
    emit('update:data', []);
    modalVisible.value = false;
  };

  const handleOk = async () => {
    await nextTick();
    const selectedRowKeys = await docRef.value?.setSelectedRows();
    if (selectedRowKeys) {
      emit('update:data', selectedRowKeys);
    }
    modalVisible.value = false;
  };
</script>

<style lang="less">
  .document-repository-modal {
    .ant-modal {
      top: 10px;
    }
    .ant-modal-body {
      max-height: calc(100vh - 60px);
      overflow-x: clip;
    }
  }
</style>
