<!-- 表格选择对话框组件 -->
<template>
  <a-modal
    v-model:open="visible"
    :title="title"
    :width="width"
    @cancel="handleCancel"
    @ok="handleConfirm"
    :okButtonProps="{ disabled: !hasSelected }"
  >
    <BasicTable @register="registerTable" :rowSelection="rowSelection" :can-resize="canResize" :rowKey="rowKey" />
  </a-modal>
</template>

<script lang="ts" setup>
  import { computed, ref, watch, nextTick } from 'vue';
  import { BasicTable } from '@/components/Table';
  import { useTable } from '@/components/Table';
  import type { BasicColumn, FormSchema } from '@/components/Table';
  import type { Key } from 'ant-design-vue/es/table/interface';

  interface TableSelectModalProps {
    /** 对话框标题 */
    title?: string;
    /** 对话框宽度 */
    width?: string | number;
    /** 是否显示 */
    modelValue: boolean;
    /** API 接口函数 */
    api: (params?: any) => Promise<any>;
    /** 表格列配置 */
    columns: BasicColumn[];
    /** 搜索表单配置 */
    formConfig?: {
      schemas?: FormSchema[];
      autoAdvancedCol?: number;
      labelAlign?: 'left' | 'right';
      rowProps?: Record<string, any>;
      labelWidth?: number | string;
    };
    /** 是否可调整列宽 */
    canResize?: boolean;
    /** 选择类型：'radio' | 'checkbox' */
    selectionType?: 'radio' | 'checkbox';
    /** 分页配置 */
    pagination?: {
      pageSize?: number;
      current?: number;
      total?: number;
    };
    /** 是否启用搜索表单 */
    useSearchForm?: boolean;
    /** 预选中的值（单选：单个值，多选：数组） */
    selectedValue?: any | any[];
    /** 行的唯一标识字段名，用于匹配预选中值 */
    rowKey?: string;
  }

  interface TableSelectModalEmits {
    (e: 'update:modelValue', value: boolean): void;
    (e: 'confirm', data: any | any[]): void;
    (e: 'cancel'): void;
  }

  const props = withDefaults(defineProps<TableSelectModalProps>(), {
    title: '请选择',
    width: 1200,
    canResize: true,
    selectionType: 'radio',
    useSearchForm: true,
    rowKey: 'id',
    pagination: () => ({
      pageSize: 10,
    }),
  });

  const emit = defineEmits<TableSelectModalEmits>();

  const visible = computed({
    get: () => props.modelValue,
    set: (val) => emit('update:modelValue', val),
  });

  // 选中的行数据
  const selectedRows = ref<any[]>([]);
  const selectedRowKeys = ref<Key[]>([]);

  // 表格配置
  const [registerTable, { reload, getDataSource }] = useTable({
    api: props.api,
    columns: props.columns,
    canResize: props.canResize,
    useSearchForm: props.useSearchForm,
    formConfig: props.formConfig,
    pagination: props.pagination,
  });

  // 根据预选中值设置选中状态
  const setPreselectedRows = async () => {
    if (!props.selectedValue) {
      return;
    }

    // 等待表格数据加载完成
    await nextTick();

    // 使用轮询机制等待数据加载完成
    let retryCount = 0;
    const maxRetries = 30; // 最多重试30次，每次100ms，总共3秒

    const trySetPreselected = () => {
      const dataSource = getDataSource();

      // 如果数据还没加载完成，继续等待
      if (!dataSource || dataSource.length === 0) {
        retryCount++;
        if (retryCount < maxRetries) {
          setTimeout(trySetPreselected, 100);
        }
        return;
      }

      // 数据已加载，开始设置预选中
      const keyField = props.rowKey || 'id';

      if (props.selectionType === 'radio') {
        // 单选：查找匹配的行
        const selectedValue = props.selectedValue;
        const matchedRow = dataSource.find((row: any) => {
          const rowKey = row[keyField];
          // 支持直接匹配值或匹配对象的 id
          if (typeof selectedValue === 'object' && selectedValue !== null) {
            return rowKey === selectedValue[keyField];
          }
          // 使用严格相等或字符串比较
          return rowKey === selectedValue || String(rowKey) === String(selectedValue);
        });

        if (matchedRow) {
          const matchedKey = matchedRow[keyField];
          // 确保 selectedRowKeys 的值类型与 rowKey 一致
          // 先清空，再设置，确保触发响应式更新
          selectedRowKeys.value = [];
          selectedRows.value = [];

          // 使用 nextTick 确保清空操作完成后再设置新值
          nextTick(() => {
            selectedRowKeys.value = [matchedKey];
            selectedRows.value = [matchedRow];

            // 再次使用 nextTick 确保选中状态正确应用
            nextTick(() => {
              // 验证选中状态是否正确
              if (selectedRowKeys.value.length === 0 || selectedRowKeys.value[0] !== matchedKey) {
                selectedRowKeys.value = [matchedKey];
                selectedRows.value = [matchedRow];
              }
            });
          });
        } else {
          // 如果没有找到匹配的行，可能是数据还没加载完或者值不在当前页
          // 继续重试一次
          if (retryCount < maxRetries - 5) {
            retryCount++;
            setTimeout(trySetPreselected, 200);
          }
        }
      } else {
        // 多选：查找所有匹配的行
        const selectedValues = Array.isArray(props.selectedValue) ? props.selectedValue : [props.selectedValue];
        const matchedRows: any[] = [];
        const matchedKeys: Key[] = [];

        selectedValues.forEach((selectedVal) => {
          const matchedRow = dataSource.find((row: any) => {
            const rowKey = row[keyField];
            if (typeof selectedVal === 'object' && selectedVal !== null) {
              return rowKey === selectedVal[keyField];
            }
            return rowKey === selectedVal || String(rowKey) === String(selectedVal);
          });

          if (matchedRow) {
            matchedRows.push(matchedRow);
            matchedKeys.push(matchedRow[keyField]);
          }
        });

        if (matchedRows.length > 0) {
          selectedRowKeys.value = matchedKeys;
          selectedRows.value = matchedRows;
        }
      }
    };

    // 开始尝试设置预选中
    setTimeout(trySetPreselected, 150);
  };

  // 行选择配置
  const rowSelection = computed(() => {
    // 确保每次返回新的对象引用，以触发 Ant Design Vue 的更新
    const baseConfig: any = {
      selectedRowKeys: selectedRowKeys.value,
      onChange: (keys: Key[], rows: any[]) => {
        selectedRowKeys.value = keys;
        if (props.selectionType === 'radio') {
          selectedRows.value = rows.length > 0 ? [rows[0]] : [];
        } else {
          selectedRows.value = rows;
        }
      },
    };

    if (props.selectionType === 'radio') {
      return {
        ...baseConfig,
        type: 'radio' as const,
      };
    }
    return {
      ...baseConfig,
      type: 'checkbox' as const,
    };
  });

  // 是否有选中项
  const hasSelected = computed(() => {
    return selectedRows.value.length > 0;
  });

  // 监听对话框打开，重置选择或设置预选中
  watch(
    () => props.modelValue,
    (newVal) => {
      if (newVal) {
        if (props.selectedValue) {
          // 有预选中值，先重置，然后设置预选中
          selectedRows.value = [];
          selectedRowKeys.value = [];
          reload();
          setPreselectedRows();
        } else {
          // 没有预选中值，直接重置
          selectedRows.value = [];
          selectedRowKeys.value = [];
          reload();
        }
      }
    }
  );

  // 监听预选中值变化
  watch(
    () => props.selectedValue,
    () => {
      if (props.modelValue && props.selectedValue) {
        setPreselectedRows();
      }
    },
    { deep: true }
  );

  // 确认选择
  const handleConfirm = () => {
    if (props.selectionType === 'radio') {
      // 单选：返回单个对象
      emit('confirm', selectedRows.value[0] || null);
    } else {
      // 多选：返回数组
      emit('confirm', selectedRows.value);
    }
    visible.value = false;
  };

  // 取消选择
  const handleCancel = () => {
    emit('cancel');
    visible.value = false;
  };
</script>

<style scoped></style>
