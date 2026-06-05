<template>
  <a-button class="editable-add-btn" style="margin-bottom: 8px; float: right" type="primary" v-if="!disabled" @click="add">
    {{ t('main.index.新增') }}
  </a-button>
  <a-table bordered :columns="columns" :data-source="entityTable" :pagination="false" class="owner-table">
    <template #bodyCell="{ column, index, record }">
      <template v-if="column.key === 'index'">
        {{ index + 1 }}
      </template>
      <template v-if="column.dataIndex === 'region'">
        <div class="editable-cell">
          <a-form-item :name="['owners', index, 'region']" :rules="[{ required: true, message: t('sys.form.请选择'), trigger: 'change' }]">
            <a-select
              v-model:value="record.region"
              :disabled="disabled"
              :placeholder="t('sys.form.请选择')"
              :options="regionOptions"
              show-search
              option-filter-prop="label"
              allow-clear
              class="mb0"
              @change="clearValidate(['owners', index, 'region'])"
            />
          </a-form-item>
        </div>
      </template>
      <template v-if="column.dataIndex === 'name'">
        <div class="editable-cell">
          <a-form-item :name="['owners', index, 'name']" :rules="[{ required: true, message: t('sys.form.请选择'), trigger: 'change' }]">
            <PersonSelect
              :name="record.name_dictText"
              @update:user="
                (user) => {
                  (record.name = user.username), (record.name_dictText = user.realname), clearValidate(['owners', index, 'name']);
                }
              "
            />
          </a-form-item>
        </div>
      </template>
      <template v-if="column.dataIndex === 'responsibleDepartment'">
        <div class="editable-cell">
          <a-form-item
            :name="['owners', index, 'responsibleDepartment']"
            :rules="[{ required: true, message: t('sys.form.请选择'), trigger: 'change' }]"
          >
            <JSelectDept
              v-if="!props.disabled"
              :value="record.responsibleDepartment_dictText"
              :multiple="false"
              :placeholder="t('sys.form.请选择')"
              :showButton="false"
              @update:dep="
                (info) => (
                  ((record.responsibleDepartment = info.orgCode), (record.responsibleDepartment_dictText = info.departName)),
                  clearValidate(['owners', index, 'responsibleDepartment'])
                )
              "
            />
            <a-input v-else v-model:value="record.responsibleDepartment_dictText" disabled />
          </a-form-item>
        </div>
      </template>
      <template v-if="column.key === 'operation'">
        <a-button v-if="!disabled" type="link" size="small" @click="del(record, index)">{{ t('sys.btn.删除') }}</a-button>
      </template>
    </template>
  </a-table>
</template>

<script lang="ts" setup>
  import PersonSelect from '@/views/components/personSelect/index.vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { TableColumnsType } from 'ant-design-vue';
  import { ref, watch, nextTick, onMounted } from 'vue';
  import { OwnerItem } from '@/views/basic/businessProcess/type';
  import { JSelectDept } from '@/components/Form';
  import { getRegOrgTree } from '@/views/basic/businessProcess/api';
  import { message } from 'ant-design-vue';

  interface Props {
    modelValue?: OwnerItem[];
    disabled?: boolean;
  }
  const props = withDefaults(defineProps<Props>(), {
    modelValue: () => [],
    disabled: false,
  });

  const { t } = useI18n();
  const entityTable = ref<OwnerItem[]>([...props.modelValue]);

  // 组织树节点接口
  interface RegOrgNode {
    key: string;
    title: string;
    code: string;
    unitCode: string;
    depth: number;
    parentId?: string | null;
    type: number;
    children?: RegOrgNode[];
  }

  // 大区选项
  interface SelectOption {
    label: string;
    value: string;
  }

  const regionOptions = ref<SelectOption[]>([]);

  // 获取组织树并过滤出大区（type: 1）
  const fetchRegionOptions = async () => {
    try {
      const res = await getRegOrgTree();
      const treeData = Array.isArray(res?.result) ? (res.result as RegOrgNode[]) : Array.isArray(res) ? (res as RegOrgNode[]) : [];
      // 过滤出 type: 1 的节点（大区）
      const regions = treeData.filter((item) => item.type === 1);
      // 转换为选项格式：title 作为 label，unitCode 作为 value
      regionOptions.value = regions.map((item) => ({
        label: item.title,
        value: item.unitCode,
      }));
    } catch (error) {
      message.error('获取大区列表失败');
    }
  };

  const columns: TableColumnsType = [
    { title: t('main.index.序号'), width: 70, dataIndex: 'index', key: 'index', fixed: 'left', align: 'center' as const },
    { title: t('main.index.大区'), dataIndex: 'region', key: 'region', width: 200 },
    { title: t('main.index.流程OWNER'), dataIndex: 'name', key: 'name', width: 200 },
    { title: t('main.index.责任部门'), dataIndex: 'responsibleDepartment', key: 'responsibleDepartment', width: 200 },
    // 仅在非disabled状态下显示操作列
    ...(props.disabled
      ? []
      : [
          {
            title: t('main.index.操作'),
            dataIndex: 'operation',
            key: 'operation',
            width: 80,
            align: 'center' as const,
          },
        ]),
  ];

  const emit = defineEmits(['update:modelValue', 'upload']);

  watch(
    () => props.modelValue,
    (newVal) => {
      entityTable.value = newVal;
    },
    { immediate: true }
  );

  watch(
    () => entityTable.value,
    (newVal) => {
      emit('update:modelValue', newVal);
    },
    { deep: true }
  );

  const del = (_record: OwnerItem, index: number) => {
    entityTable.value.splice(index, 1);
  };

  const add = () => {
    const newItem: OwnerItem = {
      id: '',
      processNodeId: '',
      name: '',
      name_dictText: '',
      responsibleDepartment: '',
      responsibleDepartment_dictText: '',
      region: '',
    };
    entityTable.value.push(newItem);
    emit('upload', 'owners');
  };

  const clearValidate = async (name: string | string[]) => {
    await nextTick();
    emit('upload', name);
  };

  // 组件挂载时获取大区列表
  onMounted(() => {
    fetchRegionOptions();
  });
</script>

<style lang="less">
  .owner-table {
    .ant-table-row {
      .ant-table-cell {
        padding: 0 !important;
      }
      .editable-cell {
        padding: 24px 5px 0 !important;
      }
    }
    .mb0 {
      .ant-form-item {
        margin-bottom: 0 !important;
      }
    }
  }
</style>
