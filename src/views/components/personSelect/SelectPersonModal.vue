<template>
  <a-modal
    v-model:open="modalVisible"
    :title="t('layout.change.根据部门选择用户')"
    width="800px"
    wrap-class-name=""
    @cancel="cancel"
    @ok="handleOk"
    :mask-closable="false"
  >
    <BasicTable @register="registerTable" :rowSelection="rowSelection" @row-dbClick="rowDbClick" />
  </a-modal>
</template>

<script lang="ts" setup>
  import { defineProps, withDefaults, ref, computed, nextTick } from 'vue';
  import { useListPage } from '@/hooks/system/useListPage';
  import { columns, searchFormSchema } from './user.data';
  import { BasicTable } from '@/components/Table';
  import { useI18n } from '@/hooks/web/useI18n';
  import { userListApi } from '@/views/components/personSelect/api';
  import { cloneDeep } from 'lodash-es';

  const { t } = useI18n();

  interface Props {
    modelValue?: boolean;
    /** 是否多选 */
    multiple?: boolean;
  }
  const props = withDefaults(defineProps<Props>(), {
    modelValue: false,
    multiple: false,
  });

  const listNoCareTenantApi = (params) => userListApi({ ...params, status: 1 });

  const isMultiple = computed(() => {
    return props.multiple ? 'checkbox' : 'radio';
  });

  // 列表页面公共参数、方法
  const { prefixCls, tableContext } = useListPage({
    designScope: 'user-list',
    tableProps: {
      api: listNoCareTenantApi,
      columns: columns,
      rowKey: 'id',
      rowSelection: { type: isMultiple.value },
      size: 'small',
      showActionColumn: false,
      // 表格设置配置
      tableSetting: {
        redo: true, // 刷新按钮
        size: true, // 尺寸切换
        setting: true, // 列设置按钮
        fullScreen: false, // 全屏按钮
        cacheKey: 'person_modal_table', // 缓存唯一标识
      },
      // 高度控制配置
      minHeight: 100, // 表格最小高度
      maxHeight: 400, // 表格最大高度
      canResize: true, // 是否可自适应高度
      resizeHeightOffset: 0, // 自适应高度偏移量
      scroll: { y: 300 }, // 滚动配置
      formConfig: {
        // labelWidth: 200,
        schemas: searchFormSchema,
      },
    },
  });

  const [registerTable, { reload, updateTableDataRecord }, { rowSelection, selectedRows, selectedRowKeys }] = tableContext;

  const emit = defineEmits(['update:modelValue', 'change', 'update:user']);

  const modalVisible = computed({
    get: () => props.modelValue,
    set: (value) => {
      emit('update:modelValue', value);
    },
  });

  const cancel = () => {
    emit('change', '');
    emit('update:user', []);
    modalVisible.value = false;
  };

  const handleOk = () => {
    if (selectedRowKeys.value) {
      emit('change', cloneDeep(selectedRowKeys.value));
      emit('update:user', cloneDeep(selectedRows.value));
    }
    modalVisible.value = false;
  };

  const rowDbClick = async (data) => {
    await nextTick();
    emit('change', [data]);
    emit('update:user', [data]);
    modalVisible.value = false;
  };
</script>

<style scoped></style>
