# TableSelectModal 表格选择对话框组件

一个可复用的表格选择对话框组件，支持单选和多选模式。

## 功能特性

- ✅ 支持传入类似 `useListPage` 的配置
- ✅ 支持自定义搜索表单
- ✅ 支持单选（radio）和多选（checkbox）模式
- ✅ 点击确定后返回选中的数据（单选返回对象，多选返回数组）
- ✅ 自动管理选择状态和表格刷新

## 使用方法

### 基础用法（单选）

```vue
<template>
  <div>
    <a-button @click="openModal">选择数据</a-button>

    <TableSelectModal
      v-model="modalVisible"
      title="选择缺陷"
      :api="getRTManagementList"
      :columns="columns"
      :form-config="formConfig"
      selection-type="radio"
      @confirm="handleSelectConfirm"
      @cancel="handleCancel"
    />
  </div>
</template>

<script lang="ts" setup>
  import { ref } from 'vue';
  import TableSelectModal from './components/TableSelectModal.vue';
  import { getRTManagementList } from './api';
  import { rtManagementColumns, rtManagementSearchFormSchemas } from './data';

  const modalVisible = ref(false);
  const selectedData = ref(null);

  const columns = rtManagementColumns;
  const formConfig = {
    schemas: rtManagementSearchFormSchemas,
    autoAdvancedCol: 3,
    labelAlign: 'right',
    rowProps: { gutter: 10 },
    labelWidth: 105,
  };

  const openModal = () => {
    modalVisible.value = true;
  };

  // 单选：返回单个对象
  const handleSelectConfirm = (data: any) => {
    selectedData.value = data;
    console.log('选中的数据:', data);
  };

  const handleCancel = () => {
    console.log('取消选择');
  };
</script>
```

### 多选用法

```vue
<template>
  <div>
    <a-button @click="openModal">批量选择</a-button>

    <TableSelectModal
      v-model="modalVisible"
      title="批量选择数据"
      :api="getRTManagementList"
      :columns="columns"
      :form-config="formConfig"
      selection-type="checkbox"
      @confirm="handleSelectConfirm"
    />
  </div>
</template>

<script lang="ts" setup>
  import { ref } from 'vue';
  import TableSelectModal from './components/TableSelectModal.vue';
  import { getRTManagementList } from './api';
  import { rtManagementColumns, rtManagementSearchFormSchemas } from './data';

  const modalVisible = ref(false);
  const selectedDataList = ref<any[]>([]);

  const columns = rtManagementColumns;
  const formConfig = {
    schemas: rtManagementSearchFormSchemas,
    autoAdvancedCol: 3,
    labelAlign: 'right',
    rowProps: { gutter: 10 },
    labelWidth: 105,
  };

  const openModal = () => {
    modalVisible.value = true;
  };

  // 多选：返回数组
  const handleSelectConfirm = (dataList: any[]) => {
    selectedDataList.value = dataList;
    console.log('选中的数据列表:', dataList);
  };
</script>
```

## Props

| 参数          | 说明                                   | 类型                             | 默认值             | 必填 |
| ------------- | -------------------------------------- | -------------------------------- | ------------------ | ---- |
| modelValue    | 是否显示对话框                         | `boolean`                        | -                  | ✅   |
| title         | 对话框标题                             | `string`                         | `'请选择'`         | ❌   |
| width         | 对话框宽度                             | `string \| number`               | `1200`             | ❌   |
| api           | 数据接口函数                           | `(params?: any) => Promise<any>` | -                  | ✅   |
| columns       | 表格列配置                             | `BasicColumn[]`                  | -                  | ✅   |
| formConfig    | 搜索表单配置                           | `FormConfig`                     | -                  | ❌   |
| canResize     | 是否可调整列宽                         | `boolean`                        | `true`             | ❌   |
| selectionType | 选择类型                               | `'radio' \| 'checkbox'`          | `'radio'`          | ❌   |
| pagination    | 分页配置                               | `PaginationConfig`               | `{ pageSize: 10 }` | ❌   |
| useSearchForm | 是否启用搜索表单                       | `boolean`                        | `true`             | ❌   |
| selectedValue | 预选中的值（单选：单个值，多选：数组） | `any \| any[]`                   | -                  | ❌   |
| rowKey        | 行的唯一标识字段名，用于匹配预选中值   | `string`                         | `'id'`             | ❌   |

### FormConfig 类型

```typescript
interface FormConfig {
  schemas?: FormSchema[]; // 搜索表单字段配置
  autoAdvancedCol?: number; // 超过N个字段显示展开/收起按钮
  labelAlign?: 'left' | 'right'; // 标签对齐方式
  rowProps?: Record<string, any>; // 行属性
  labelWidth?: number | string; // 标签宽度
}
```

## Events

| 事件名            | 说明               | 回调参数                                                    |
| ----------------- | ------------------ | ----------------------------------------------------------- |
| update:modelValue | 对话框显示状态变化 | `(value: boolean) => void`                                  |
| confirm           | 点击确定按钮       | `(data: any \| any[]) => void` - 单选返回对象，多选返回数组 |
| cancel            | 点击取消按钮       | `() => void`                                                |

## 预选中功能

### 单选预选中

```vue
<TableSelectModal
  v-model="modalVisible"
  title="选择数据"
  :api="getRTManagementList"
  :columns="columns"
  :form-config="formConfig"
  selection-type="radio"
  :selected-value="currentSelectedId"
  row-key="id"
  @confirm="handleConfirm"
/>
```

### 多选预选中

```vue
<TableSelectModal
  v-model="modalVisible"
  title="选择数据"
  :api="getRTManagementList"
  :columns="columns"
  :form-config="formConfig"
  selection-type="checkbox"
  :selected-value="[1, 2, 3]"
  row-key="id"
  @confirm="handleConfirm"
/>
```

**说明：**

- `selectedValue` 可以是：
  - 单选：单个 ID 值（如 `'123'`）或对象（如 `{ id: '123' }`）
  - 多选：ID 数组（如 `['1', '2', '3']`）或对象数组（如 `[{ id: '1' }, { id: '2' }]`）
- `rowKey` 指定用于匹配的字段名，默认为 `'id'`
- 对话框打开时会自动根据 `selectedValue` 匹配并选中对应的行

## 注意事项

1. **单选模式**：`confirm` 事件返回单个对象，如果没有选择则返回 `null`
2. **多选模式**：`confirm` 事件返回数组，如果没有选择则返回空数组 `[]`
3. 对话框打开时会自动重置选择状态并刷新表格数据
4. 如果提供了 `selectedValue`，会在数据加载完成后自动选中对应的行
5. 确定按钮在没有选中任何数据时会被禁用
