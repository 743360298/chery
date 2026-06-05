<!-- 舞弊合规-待办用 -->
<template>
  <cs-card :title="title" :showExtra="true">
    <!-- <template #extra>
      <cs-button type="primary" size="small">查看详情</cs-button>
    </template> -->
    <BasicTable @register="registerTable">
      <template #bodyCell="{ column, record }">
        <template v-if="column.dataIndex === 'type'">
          {{ getTypeLabel(record.type) }}
        </template>
        <template v-else-if="column.dataIndex === 'isSuccess'">
          <div class="yesNo">
            <a-form-item :name="getFieldName(record, 'isSuccess')" :rules="isSuccessRules">
              <a-radio-group :value="record.isSuccess" :disabled="disabled" @change="(e) => handleIsSuccessChange(record.type, e.target.value)">
                <a-radio :value="1">{{ t('main.index.是') }}</a-radio>
                <a-radio :value="2">{{ t('main.index.否') }}</a-radio>
              </a-radio-group>
            </a-form-item>
          </div>
        </template>
        <template v-else-if="column.dataIndex === 'label'">
          <template v-if="record.type === 1">
            <div class="fraud-label-top">{{ t('main.saca.涉及金额') }}</div>
          </template>
          <template v-else-if="record.type === 2">
            <div style="height: 90px">
              <div class="fraud-label-top">{{ t('main.saca.数量') }}</div>
              <a-divider class="divider-class" />
              <div class="fraud-label-bottom">{{ t('main.saca.涉及金额') }}</div>
            </div>
          </template>
        </template>
        <template v-else-if="column.dataIndex === 'value'">
          <template v-if="record.type === 1">
            <div class="enter-amount-class" v-if="disabled">{{ record.money }}</div>
            <div class="enter-amount-class" v-else>
              <a-form-item
                v-if="record.isSuccess === 1"
                :name="getFieldName(record, 'money')"
                :rules="getMoneyRules(record)"
                :dependencies="[getFieldName(record, 'isSuccess')]"
              >
                <a-input :value="record.money" :disabled="disabled" @input="(e: any) => handleMoneyChange(record.type, e.target.value)" />
              </a-form-item>
            </div>
          </template>
          <template v-else-if="record.type === 2">
            <div class="enter-amount-class" v-if="record.isSuccess === 1">
              <a-form-item :name="getFieldName(record, 'num')" :rules="getNumRules(record)" :dependencies="[getFieldName(record, 'isSuccess')]">
                <div class="fraud-label-top" v-if="disabled">{{ record.num !== null && record.num !== undefined ? String(record.num) : '' }}</div>
                <div class="input-class-top" v-else>
                  <a-input
                    :value="record.num !== null && record.num !== undefined ? String(record.num) : ''"
                    :disabled="disabled"
                    @input="(e: any) => handleNumChange(record.type, e.target.value)"
                  />
                </div>
              </a-form-item>
              <a-divider class="divider-class" />
              <a-form-item :name="getFieldName(record, 'money')" :rules="getMoneyRules(record)" :dependencies="[getFieldName(record, 'isSuccess')]">
                <div class="fraud-label-bottom" v-if="disabled">{{ record.money }}</div>
                <div class="input-class-bottom" v-else>
                  <a-input :value="record.money" :disabled="disabled" @input="(e: any) => handleMoneyChange(record.type, e.target.value)" />
                </div>
              </a-form-item>
            </div>
          </template>
        </template>
      </template>
    </BasicTable>
  </cs-card>
</template>

<script lang="ts" setup>
  import CsCard from '@/components/CsCard/index.vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { computed, ref, type PropType } from 'vue';
  import { BasicTable, type BasicColumn } from '@/components/Table';
  import { useListPage } from '@/hooks/system/useListPage';

  const { t } = useI18n();

  // 定义 Props
  const props = defineProps({
    title: {
      type: String,
      default: '',
    },
    modelValue: {
      type: [String, Number, Object, Array] as PropType<any>,
      default: undefined,
    },
    financialReport: {
      type: String,
      default: '',
    },
    baseFiles: {
      type: Array as PropType<any[]>,
      default: () => [],
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  });

  // 定义 Emits
  const emit = defineEmits(['update:modelValue']);

  // 使用计算属性进行双向绑定代理
  const modelValue = computed({
    get: () => props.modelValue,
    set: (val) => emit('update:modelValue', val),
  });

  interface FraudInfoItem {
    id: number;
    sacaTaskId: number;
    type: number;
    isSuccess: number | null;
    money: string;
    num: number | null;
  }

  const fraudInfoList = computed<FraudInfoItem[]>({
    get: () => {
      const list = modelValue.value as FraudInfoItem[] | undefined;
      if (Array.isArray(list) && list.length > 0) {
        return list;
      }
      return [
        { id: 0, sacaTaskId: 0, type: 1, isSuccess: null, money: '', num: null },
        { id: 0, sacaTaskId: 0, type: 2, isSuccess: null, money: '', num: null },
        { id: 0, sacaTaskId: 0, type: 3, isSuccess: null, money: '', num: null },
      ];
    },
    set: (val) => {
      emit('update:modelValue', val);
    },
  });

  const isSuccessRules = [{ required: true, message: t('main.index.请选择'), trigger: 'change' as const }];

  function getFieldName(record: FraudInfoItem, field: 'isSuccess' | 'money' | 'num') {
    const index = fraudInfoList.value.findIndex((item) => item.type === record.type);
    const targetIndex = index === -1 ? 0 : index;
    return ['fraudInfoList', targetIndex, field];
  }

  const columns: BasicColumn[] = [
    {
      title: t('main.saca.调查事项'),
      dataIndex: 'type',
      key: 'type',
      ellipsis: true,
    },
    {
      title: t('main.saca.调查结果'),
      dataIndex: 'resultGroup',
      key: 'resultGroup',
      children: [
        {
          title: t('main.saca.是否'),
          dataIndex: 'isSuccess',
          key: 'isSuccess',
          ellipsis: true,
        },
        {
          title: t('main.saca.数量或涉及金额'),
          dataIndex: 'label',
          key: 'label',
          ellipsis: true,
        },
        {
          title: '',
          dataIndex: 'value',
          key: 'value',
          ellipsis: true,
        },
      ],
    },
  ];

  function getTypeLabel(type: number) {
    if (type === 1) {
      return t('main.saca.有无单发舞弊');
    }
    if (type === 2) {
      return t('main.saca.有无群发舞弊');
    }
    if (type === 3) {
      return t('main.saca.有无群体舞弊');
    }
    return '';
  }

  function updateFraudItem(type: number, payload: Partial<FraudInfoItem>) {
    const list = [...fraudInfoList.value];
    const index = list.findIndex((item) => item.type === type);
    if (index !== -1) {
      list[index] = { ...list[index], ...payload };
    } else {
      list.push({
        id: 0,
        sacaTaskId: 0,
        type,
        isSuccess: null,
        money: '',
        num: 0,
        ...payload,
      });
    }
    fraudInfoList.value = list;
  }

  function handleIsSuccessChange(type: number, value: number) {
    const payload: Partial<FraudInfoItem> = { isSuccess: value };
    if (value !== 1) {
      payload.money = '';
      payload.num = 0;
    }
    updateFraudItem(type, payload);
  }

  function formatDecimalInput(raw: string) {
    if (!raw) {
      return '';
    }
    let result = raw.replace(/[^\d.]/g, '');
    const firstDot = result.indexOf('.');
    if (firstDot !== -1) {
      result = result.slice(0, firstDot + 1) + result.slice(firstDot + 1).replace(/\./g, '');
    }
    if (result.startsWith('.')) {
      result = '0' + result;
    }
    const parts = result.split('.');
    if (parts.length > 1) {
      result = parts[0] + '.' + parts[1].slice(0, 6);
    }
    return result;
  }

  function handleMoneyChange(type: number, value: string) {
    const formatted = formatDecimalInput(value || '');
    updateFraudItem(type, { money: formatted });
  }

  function handleNumChange(type: number, value: string) {
    const formatted = formatDecimalInput(value || '');
    if (!formatted) {
      updateFraudItem(type, { num: null as any });
      return;
    }
    const num = Number(formatted);
    if (!Number.isNaN(num)) {
      updateFraudItem(type, { num: num as any });
    } else {
      updateFraudItem(type, { num: null as any });
    }
  }

  function validateMoney(record: FraudInfoItem, value: string) {
    if (record.isSuccess !== 1) {
      return Promise.resolve();
    }
    if (!value) {
      return Promise.reject(new Error(t('main.saca.请输入金额')));
    }
    if (!/^\d+(\.\d{1,6})?$/.test(value) && !/^\d+$/.test(value)) {
      return Promise.reject(new Error(t('main.saca.金额格式不正确')));
    }
    return Promise.resolve();
  }

  function validateNum(record: FraudInfoItem, value: string | number | null) {
    if (record.isSuccess !== 1) {
      return Promise.resolve();
    }
    if (value === undefined || value === null || value === '') {
      return Promise.reject(new Error(t('main.saca.请输入数量')));
    }
    const num = Number(value);
    if (!(num > 0)) {
      return Promise.reject(new Error(t('main.saca.数量必须大于0')));
    }
    return Promise.resolve();
  }

  function getMoneyRules(record: FraudInfoItem) {
    return [
      {
        validator: (_rule: any, value: string) => validateMoney(record, value),
        trigger: ['change', 'blur'] as const,
      },
    ];
  }

  function getNumRules(record: FraudInfoItem) {
    return [
      {
        validator: (_rule: any, value: string | number | null) => validateNum(record, value),
        trigger: ['change', 'blur'] as const,
      },
    ];
  }

  function validateForm() {
    const list = fraudInfoList.value || [];
    for (const item of list) {
      if (item.isSuccess === null) {
        return false;
      }
      if (item.type === 1) {
        if (!item.isSuccess) {
          return false;
        }
        if (item.isSuccess === 1 && (item.money === undefined || item.money === null || item.money === '')) {
          return false;
        }
        if (item.isSuccess === 1 && !/^\d+(\.\d{1,6})?$/.test(item.money) && !/^\d+$/.test(item.money)) {
          return false;
        }
      } else if (item.type === 2) {
        if (!item.isSuccess) {
          return false;
        }
        if (item.isSuccess === 1) {
          if (item.num === undefined || item.num === null) {
            return false;
          }
          if (!(item.num > 0)) {
            return false;
          }
          if (item.money === undefined || item.money === null || item.money === '') {
            return false;
          }
          if (!/^\d+(\.\d{1,6})?$/.test(item.money) && !/^\d+$/.test(item.money)) {
            return false;
          }
        }
      } else if (item.type === 3) {
        if (!item.isSuccess) {
          return false;
        }
      }
    }
    return true;
  }

  defineExpose({
    validateForm,
  });
  /**
   * 表格上下文
   */
  const { tableContext } = useListPage({
    tableProps: {
      columns: columns,
      dataSource: fraudInfoList,
      canResize: true,
      useSearchForm: false,
      showActionColumn: false,
      showTableSetting: false, // 隐藏表格右上角设置工具栏（刷新、密度、列设置等）
      ellipsis: true,
      pagination: false,
    },
  });
  const [registerTable] = tableContext;
</script>

<style scoped lang="less">
  .yesNo {
    padding-top: 10px;
    height: 50px;
  }
  .fraud-label-top,
  .fraud-value-top {
    line-height: 35px;
  }

  .fraud-label-top-one {
    padding-top: 10px;
    border: 1px solid red;
  }

  .fraud-label-bottom,
  .fraud-value-bottom {
    line-height: 35px;
  }

  .enter-amount-class {
    input {
      width: 180px;
    }
    .ant-form-item {
      margin-bottom: 0px;
    }
  }
  .input-class-top {
    position: relative;
    /* bottom: 10px; */
  }

  .input-class-top,
  .input-class-bottom {
    margin: 0;
    padding: 0;
  }

  .divider-class {
    background-color: #f0f0f0;
    margin: 10px auto;
    padding: 0;
  }

  :deep(.ant-table-thead tr:nth-child(2)) {
    display: none;
  }
  :deep(.ant-table-row) {
    .ant-table-cell {
      padding: 10px 0 !important;
    }
  }
</style>
