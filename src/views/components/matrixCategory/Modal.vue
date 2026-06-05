<template>
  <a-modal
    v-model:open="modalVisible"
    :title="t('main.index.关联控制点')"
    width="1500px"
    wrap-class-name="document-repository-modal"
    @cancel="cancel"
    @ok="handleOk"
    :mask-closable="false"
  >
    <MatrixCategoryTable ref="tableRef" layout="modal" :default-selected-keys="defaultSelectedKeys" @jump="modalVisible = false" />
  </a-modal>
</template>

<script lang="ts" setup>
  import { defineProps, withDefaults, ref, computed, nextTick } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import MatrixCategoryTable from '@/views/basic/matrixCategory/index.vue';
  import { Modal } from 'ant-design-vue';

  const tableRef = ref<typeof MatrixCategoryTable>();
  const { t } = useI18n();

  interface Props {
    modelValue?: boolean;
    /** 是否多选 */
    multiple?: boolean;
    /** 默认选中的行key */
    defaultSelectedKeys?: string[] | string;
    isCover?: boolean; // 是否覆盖
    dataLength?: number;
  }
  const props = withDefaults(defineProps<Props>(), {
    modelValue: false,
    multiple: false,
    defaultSelectedKeys: () => [],
    isCover: false,
    dataLength: 0,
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
    // emit('update:data', []);
    modalVisible.value = false;
  };

  const handleOk = async () => {
    if (props.isCover) {
      await nextTick();
      const selectedRowKeys = await tableRef.value?.setSelectedRows();
      if (props.dataLength > 0) {
        const title = t('main.index.提示');
        const content = t('main.ct.是否确认覆盖已选的数据');
        Modal.confirm({
          title: title,
          content: content,
          okType: 'primary',
          async onOk() {
            emit('update:data', selectedRowKeys);
            modalVisible.value = false;
          },
          onCancel() {
            // modalVisible.value = false;
          },
        });
      } else {
        emit('update:data', selectedRowKeys);
        modalVisible.value = false;
      }
      return;
    }

    await nextTick();
    const selectedRowKeys = await tableRef.value?.setSelectedRows();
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
