<template>
  <a-modal
    v-model:open="modalVisible"
    :title="t('main.rt.子公司')"
    width="900px"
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
  import { list as listNoCareTenant } from './api';
  import { columns, searchFormSchema } from './PartnersManagement.data';
  import { BasicTable } from '@/components/Table';
  import { useI18n } from '@/hooks/web/useI18n';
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

  const listNoCareTenantApi = (params) => listNoCareTenant({ ...params, status: 1 });

  const isMultiple = computed(() => {
    return props.multiple ? 'checkbox' : 'radio';
  });

  // 列表页面公共参数、方法
  const { prefixCls, tableContext } = useListPage({
    designScope: 'user-list',
    tableProps: {
      title: '子公司列表',
      api: listNoCareTenantApi,
      columns: columns,
      rowKey: 'id',
      rowSelection: { type: isMultiple.value },
      size: 'small',
      showActionColumn: false,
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

  function handleSuccess() {
    (selectedRowKeys.value = []) && reload();
  }

  const addModalRef = ref();
</script>
