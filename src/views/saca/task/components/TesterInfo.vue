<template>
  <cs-card :title="t('main.ct.测试人员信息')">
    <div class="tester-info" v-if="!disabled">
      <p class="remarks" v-if="modelValue?.length > 0">{{
        t('main.ct.请核对人员信息，如有人员发生变更，可以在下方列表临时维护最后请在责任体系修改')
      }}</p>
      <p v-else></p>
      <a-button type="primary" @click="add" style="margin-right: 10px">{{ t('main.ct.关联') }}</a-button>
    </div>

    <BasicTable @register="registerTable" :dataSource="modelValue || []" :class="{ 'tester-info-form-table': !disabled }">
      <template #bodyCell="{ column, index, record }">
        <template v-if="column.key === 'pcControlPersonName'">
          <div class="editable-cell" v-if="!disabled">
            <a-form-item
              :name="`${name}.${index}.pcControlPersonName`"
              :rules="[{ required: !record?.pcControlPersonName, message: t('main.index.请选择'), trigger: 'change' }]"
            >
              <PersonSelect
                :name="record?.pcControlPersonName"
                @update:user="
                  (user) => {
                    handleUserUpdate(record, index, user);
                  }
                "
              />
            </a-form-item>
          </div>
          <span v-else>{{ record?.pcControlPersonName }}</span>
        </template>
        <!--<template v-if="column.key === 'username'">-->
        <!--  {{ record?.tester?.username }}-->
        <!--</template>-->
        <template v-if="column.key === 'pcPersonnelDepartment'">
          {{ record?.pcPersonnelDepartment }}
        </template>
        <template v-if="column.key === 'unitName'">
          {{ record?.brandName || record?.unitName }}
        </template>
      </template>
      <!-- 这里不需要 v-if="!disabled"，因为 showActionColumn 会控制列的显隐 -->
      <template #action="{ record, index }">
        <a-button size="small" type="link" @click="del(record, index)">{{ t('sys.btn.删除') }}</a-button>
      </template>
    </BasicTable>

    <a-form-item
      v-if="!disabled"
      :name="name"
      :rules="[{ required: true, message: `${t('main.ct.测试人员信息')}${t('sys.form.不能为空')}`, trigger: 'change' }]"
      class="form-item-h0"
    />
  </cs-card>

  <TesterInfoModal v-model="modalVisible" @update:user="getDate" :default-selected-keys="defaultSelectedKeys" />
</template>

<script lang="ts" setup>
  import { BasicTable, BasicColumn, useTable } from '@/components/Table';
  import PersonSelect from '@/views/components/personSelect/index.vue';
  import TesterInfoModal from './TesterInfoModal.vue';
  import { computed, provide, ref, nextTick, PropType, watch } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';

  import { useRoute } from 'vue-router';
  import CsCard from '@/components/CsCard/index.vue';
  import { Form } from 'ant-design-vue';
  import microConfirm from '@/utils/microConfirm';

  interface TesterItem {
    id: string | null;
    sacaMasterId: string | null;
    regionName: string;
    countryName: string;
    companyName: string;
    unitName: string;
    unitCode: string;
    pcControlPerson: string | null;
    pcControlPersonName: string | null;
    pcPersonnelDepartment: string | null;
    brandName?: string;
    responsibilities?: {
      userInfo?: {
        username: string;
        realname: string;
        orgCodeTxt: string;
        orgCodeDictText: string;
      };
    };
    [key: string]: any;
  }

  const props = defineProps({
    modelValue: {
      type: Array as PropType<TesterItem[]>,
      default: () => [],
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    isView: {
      type: Boolean,
      default: false,
    },
    name: {
      type: String,
      default: 'sacaTestPersonnelList',
    },
  });

  const route = useRoute();
  const ruleFormRef = ref<typeof Form>();
  const { t } = useI18n();
  const modalVisible = ref<boolean>(false);

  provide('ruleFormRef', ruleFormRef);

  // 查看详情 禁用表单
  const isDetail = computed(() => {
    return route.params.type === 'detail';
  });

  provide(
    'disabled',
    computed(() => props.disabled || isDetail.value)
  );

  const columns: BasicColumn[] = [
    { title: t('main.ct.大区地区部'), dataIndex: 'regionName', key: '2', width: 150 },
    { title: t('main.ct.国家'), dataIndex: 'countryName', key: '2', width: 150 },
    { title: t('main.ct.子公司'), dataIndex: 'companyName', key: '2', width: 150 },
    { title: t('main.ct.作战单元'), dataIndex: 'unitName', key: 'unitName', width: 150 },
    { title: t('main.ct.PC控制人'), dataIndex: 'pcControlPersonName', key: 'pcControlPersonName', width: 150 },
    { title: t('main.ct.人员部门名称'), dataIndex: 'pcPersonnelDepartment', key: 'pcPersonnelDepartment', width: 150 },
  ];

  const [registerTable, { setProps }] = useTable({
    columns: columns,
    pagination: false,
    scroll: { x: 1500 },
    bordered: true,
    showIndexColumn: true,
    showActionColumn: !props.disabled,
    minHeight: 350,
    maxHeight: 350,
    actionColumn: {
      width: 80,
      title: t('main.ct.操作'),
      fixed: 'right',
      align: 'center',
      dataIndex: 'action',
      slots: { customRender: 'action' },
    },
  });

  watch(
    () => props.disabled,
    (val) => {
      setProps({ showActionColumn: !val });
    }
  );

  const defaultSelectedKeys = computed(() => {
    if (props.modelValue && props.modelValue.length > 0) {
      return props.modelValue.map((item) => item.unitCode);
    }
    return [];
  });

  const emit = defineEmits(['update:modelValue', 'upload', 'clearValidate', 'validate']);

  // 关联
  const add = () => {
    modalVisible.value = true;
  };

  // 删除
  const del = async (record: TesterItem, index: number) => {
    const isDel = await microConfirm.confirmDelete();
    if (!isDel) return;
    const newList = [...(props.modelValue || [])];
    newList.splice(index, 1);
    emit('update:modelValue', newList);

    // 删除后也需要校验，因为可能删除了所有项导致不满足必填
    clearValidate(props.name);
  };

  const handleUserUpdate = (record: TesterItem, index: number, user: any) => {
    const newList = [...(props.modelValue || [])];
    // 更新指定索引的数据
    newList[index] = {
      ...newList[index],
      pcControlPerson: user.username,
      pcControlPersonName: user.realname,
      pcPersonnelDepartment: user.orgCodeTxt,
    };
    emit('update:modelValue', newList);

    nextTick();
    clearValidate(`${props.name}.${index}.pcControlPersonName`);
  };

  // add
  const getDate = (users: TesterItem[] = []) => {
    if (users && users.length === 0) return;
    const data = users.map((item) => {
      // Extract userInfo if available
      const userInfo = item.responsibilities?.userInfo;
      return {
        id: null,
        sacaMasterId: item.sacaMasterId || null,
        regionName: item.regionName,
        countryName: item.countryName,
        companyName: item.companyName,
        unitName: item.brandName || item.unitName,
        unitCode: item.unitCode,
        pcControlPerson: item.pcControlPerson || userInfo?.username || null,
        pcControlPersonName: item.pcControlPersonName || userInfo?.realname || null,
        pcPersonnelDepartment: item.pcPersonnelDepartment || userInfo?.orgCodeDictText || null,
      };
    });

    let newList: TesterItem[] = [];
    if (props.modelValue && props.modelValue.length > 0) {
      const existingUnitKeys = new Set(props.modelValue.map((item) => item.unitCode));
      const uniqueData = data.filter((item) => !existingUnitKeys.has(item.unitCode));
      newList = [...props.modelValue, ...uniqueData];
    } else {
      newList = data;
    }
    emit('update:modelValue', newList);

    clearValidate(props.name);
  };

  const clearValidate = async (fieldName: string | string[]) => {
    await nextTick();
    // 兼容旧代码使用clearValidate，同时支持新的validate事件
    emit('clearValidate', fieldName);
    emit('validate', fieldName);
  };
</script>

<style lang="less">
  .tester-info {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;

    .remarks {
      color: #ed6f6f;
    }
  }

  .tester-info-form-table {
    .ant-table-row {
      .ant-table-cell {
        padding: 0 10px !important;
      }
      .editable-cell {
        padding: 24px 0 0 !important;
      }
    }
    .mb0 {
      .ant-form-item {
        margin-bottom: 0 !important;
      }
    }
  }

  .form-item-h0 {
    margin-bottom: 0;
  }
  .form-item-h0 .ant-form-item-control-input {
    min-height: 0 !important;
  }
</style>
