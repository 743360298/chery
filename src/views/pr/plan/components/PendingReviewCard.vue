<template>
  <CsCard :title="t('main.pr.检查表明细')" show-extra>
    <template #extra>
      <a-button v-if="hasRejectedBefore && planId" type="primary" size="small" @click.stop="handleViewReviewRecord">
        {{ t('main.pr.复核记录') }}
      </a-button>
    </template>
    <div class="pending-review-card">
      <div class="table-wrapper">
        <a-form ref="formRefRows" :model="rowsFormModel">
          <BasicTable @register="registerTable" :dataSource="rows" :loading="false">
            <template #isReview="{ record, index }">
              <div class="table-cell-form">
                <template v-if="!props.disabled">
                  <a-form-item class="form-item-h0 form-item-cell" :prop="['dataSource', index, 'isReview']" :rules="rowIsReviewRules">
                    <a-select
                      :value="getReviewOptionModel(record.isReview)"
                      :placeholder="t('main.pr.请选择')"
                      :disabled="props.disabled"
                      @change="(val) => handleRowIsReviewChange(index, val)"
                    >
                      <a-select-option v-for="option in reviewOptions" :key="option.value" :value="option.value">
                        {{ option.label }}
                      </a-select-option>
                    </a-select>
                  </a-form-item>
                </template>
                <template v-else>
                  <div class="table-cell-display">
                    {{ getReviewDisplayText(record.isReview) }}
                  </div>
                </template>
              </div>
            </template>

            <template #reviewRemark="{ record, index }">
              <div class="table-cell-form table-cell-form-left">
                <template v-if="!props.disabled">
                  <CsFormItem
                    class="form-item-h0 form-item-cell"
                    :span="1"
                    label=""
                    :prop="['dataSource', index, 'reviewRemark']"
                    :model-value="record.reviewRemark"
                    @update:modelValue="handleReviewRemarkChange($event, index)"
                    form-type="input"
                    :disabled-item="props.disabled"
                    placeholder="请输入复核说明"
                    :rules="getRowReviewRemarkRules(index)"
                  />
                </template>
                <template v-else>
                  <div class="table-cell-display" :title="record.reviewRemark || ''">
                    {{ record.reviewRemark }}
                  </div>
                </template>
              </div>
            </template>
          </BasicTable>
        </a-form>
      </div>

      <!-- 复核结果表单 -->
      <!-- <div v-if="showReviewForm" class="review-form-section"> -->
      <div class="review-form-section">
        <a-form ref="formRef" :model="reviewForm" layout="vertical">
          <!-- 提示信息：已驳回一次 -->
          <a-alert
            v-if="hasRejectedBefore && !disabled"
            :message="t('main.pr.已经驳回过一次了')"
            type="warning"
            show-icon
            style="margin-bottom: 16px"
          />
          <a-row :gutter="16">
            <a-col :span="8">
              <a-form-item
                :key="`review-result-${hasRejectedBefore}-${props.isCompleted}`"
                :label="t('main.pr.复核结果')"
                name="isPass"
                :rules="passRules"
              >
                <a-select v-model:value="reviewForm.isPass" :placeholder="t('main.pr.请选择')" :disabled="disabled" @change="handlePassChange">
                  <a-select-option v-for="option in passOptions" :key="option.value" :value="option.value" :disabled="option.disabled">
                    {{ option.label }}
                  </a-select-option>
                </a-select>
              </a-form-item>
            </a-col>
            <CsFormItem :span="3" :label="t('main.pr.复核人')" :model-value="reviewForm.reviewPerson" form-type="input" disabled-item />
            <CsFormItem
              :span="3"
              :label="t('main.pr.复核时间')"
              :model-value="reviewForm.reviewTime || t('main.pr.系统自动生成')"
              form-type="input"
              disabled-item
            />
          </a-row>
          <a-row v-if="reviewForm.isPass === '0'" :gutter="16">
            <CsFormItem
              :span="1"
              :label="t('main.pr.驳回原因')"
              prop="rejectReason"
              :model-value="reviewForm.rejectReason"
              @update:modelValue="handleRejectReasonChange"
              form-type="textarea"
              :rows="3"
              :maxlength="2000"
              :disabled-item="disabled"
              :placeholder="t('main.pr.请输入驳回原因')"
              :rules="rejectReasonRules"
            />
          </a-row>
        </a-form>
      </div>
    </div>
  </CsCard>
</template>

<script setup lang="ts">
  /* eslint-disable max-lines */
  import { computed, ref, watch, nextTick, h } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  // @ts-ignore
  import CsCard from '@/components/CsCard/index.vue';
  // @ts-ignore
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import { useUserStoreWithOut } from '@/store/modules/user';
  import { useMessage } from '@/hooks/web/useMessage';

  const { createMessage } = useMessage();
  import dayjs from 'dayjs';
  import type { FormInstance } from 'ant-design-vue';
  import type { Rule } from 'ant-design-vue/es/form';
  import microHelper from '@/utils/microHelper';
  import { BasicTable, useTable, BasicColumn } from '@/components/Table';
  //import { getDictItemsFromCache } from '@/utils/dict';

  interface CheckDetail {
    name?: string;
    mandatory?: string;
    checkProgram?: string;
    remark?: string;
  }

  interface CheckSub {
    id?: string | number;
    isExecute?: number | string;
    isHaveDoc?: number | string;
    isReview?: number | string;
    reviewRemark?: string;
    checkDetail?: CheckDetail;
  }

  interface ReviewResult {
    id?: string | number;
    isPass?: string | number | boolean;
    reviewPerson?: string;
    reviewTime?: string;
    rejectReason?: string;
    reviewCount?: number;
    [key: string]: any;
  }

  interface Props {
    dataSource?: CheckSub[];
    reviewResult?: ReviewResult[];
    disabled?: boolean;
    isCompleted?: string | number | boolean;
    initialIsCompleted?: string | number | boolean | null;
    planId?: string | number;
    planCoding?: string;
    rejectCount?: number;
    creatorName?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    dataSource: () => [],
    reviewResult: () => [],
    disabled: false,
    isCompleted: '',
    initialIsCompleted: null,
    planId: '',
    rejectCount: 0,
    creatorName: '',
  });

  const emit = defineEmits<{
    (e: 'update:dataSource', val: CheckSub[]): void;
    (e: 'update:reviewResult', val: ReviewResult[]): void;
    (e: 'update:isCompleted', val: number): void;
  }>();

  const userStore = useUserStoreWithOut();
  const { t } = useI18n();

  // 首次回显的 isCompleted 快照（使用父组件传入的初始值，如果未传入则从 props.isCompleted 获取）
  const initialIsCompleted = ref<any>(null);

  // 优先使用父组件传入的 initialIsCompleted prop
  watch(
    () => props.initialIsCompleted,
    (val) => {
      if (val !== undefined && val !== null && val !== '') {
        initialIsCompleted.value = Number(val);
      }
    },
    { immediate: true }
  );

  // 如果父组件未传入 initialIsCompleted，则从 props.isCompleted 获取（向后兼容）
  watch(
    () => props.isCompleted,
    (val) => {
      if (initialIsCompleted.value === null && props.initialIsCompleted === null && val !== undefined && val !== null && val !== '') {
        initialIsCompleted.value = Number(val);
      }
    },
    { immediate: true }
  );

  // 将数字值转换为文本显示
  const getYesNoText = (value: number | string | undefined): string => {
    if (value === undefined || value === null || value === '') return '-';
    const numValue = Number(value);
    return numValue === 1 ? t('main.basic.是') : numValue === 0 ? t('main.basic.否') : '-';
  };

  const reviewOptions = computed(() => [
    { label: t('main.pr.通过'), text: t('main.pr.通过'), value: '0' },
    { label: t('main.pr.不通过'), text: t('main.pr.不通过'), value: '1' },
  ]);

  const getReviewOptionModel = (val: any): string | undefined => {
    if (val === 1 || val === '1') return '1';
    if (val === 0 || val === '0') return '0';
    // 返回 undefined 表示未选择，而不是空字符串
    return undefined;
  };

  const getReviewDisplayText = (val: any): string => {
    if (val === 1 || val === '1') return t('main.pr.不通过');
    if (val === 0 || val === '0') return t('main.pr.通过');
    return '';
  };

  const hasRejectedItemInRows = computed(() => {
    return rows.value.some((row) => row?.isReview === '1' || row?.isReview === 1);
  });

  // 复核结果选项：如果已经驳回过（isCompleted === 0），只显示"通过"选项
  // 如果 isCompleted === 2，代表第一次进入待复核阶段，可以正常选择
  const passOptions = computed(() => {
    const baseOptions = [
      { label: t('main.pr.通过'), text: t('main.pr.通过'), value: '1', disabled: hasRejectedItemInRows.value },
      { label: t('main.pr.不通过'), text: t('main.pr.不通过'), value: '0' },
    ];
    return hasRejectedBefore.value ? [{ label: t('main.pr.通过'), text: t('main.pr.通过'), value: '1', disabled: false }] : baseOptions;
  });

  const normalizeIsPass = (val: any) => {
    if (val === '0' || val === 0 || val === false) return '0';
    if (val === '1' || val === 1 || val === true) return '1';
    return '1'; // 默认通过
  };

  const passRules = computed<Rule[]>(() => [{ required: !props.disabled, message: t('main.pr.请选择复核结果'), trigger: 'change' }]);

  const rowIsReviewRules = computed<Rule[]>(() => [{ required: !props.disabled, message: t('main.pr.请选择复核结果'), trigger: 'change' }]);

  // 复核说明验证规则：根据每一行的 isReview 值判断是否必填
  const getRowReviewRemarkRules = (index: number): Rule[] => {
    const row = rows.value[index];
    if (!row) return [];
    // 如果该行的 isReview 为 1（不通过），则复核说明必填
    const isRejected = row.isReview === '1' || row.isReview === 1;
    if (isRejected) {
      return [{ required: !props.disabled, message: '请输入复核说明', trigger: ['change', 'blur'] }];
    }
    return [];
  };

  const rejectReasonRules = computed<Rule[]>(() => [
    {
      required: !props.disabled && reviewForm.value.isPass === '0',
      message: t('main.pr.请输入驳回原因'),
      trigger: ['change', 'blur'],
    },
  ]);

  const columns: BasicColumn[] = [
    {
      title: t('main.pr.序号'),
      dataIndex: 'index',
      key: 'index',
      align: 'center',
      ellipsis: true,
      width: 60,
      customRender: ({ index }) => {
        return h('div', { class: 'table-cell-wrapper' }, h('div', { class: 'table-cell-text' }, index + 1));
      },
    },
    {
      title: t('main.pr.检查点名称'),
      dataIndex: 'checkDetailName',
      key: 'checkDetailName',
      align: 'center',
      width: 200,
      ellipsis: true,
      customRender: ({ record }) => {
        const text = record.checkDetail?.name || '';
        return h('div', { class: 'table-cell-wrapper' }, h('div', { class: 'table-cell-text', title: text }, text));
      },
    },
    {
      title: t('main.pr.必查项标识'),
      dataIndex: 'checkDetailMandatory',
      key: 'checkDetailMandatory',
      align: 'center',
      width: 100,
      customRender: ({ record }) => {
        const text = record.checkDetail?.mandatory === '1' || record.checkDetail?.mandatory === 1 ? t('main.index.是') : t('main.index.否');
        return h('div', { class: 'table-cell-wrapper' }, h('div', { class: 'table-cell-text', title: text }, text));
      },
    },
    {
      title: t('main.pr.检查程序'),
      dataIndex: 'checkDetailCheckProgram',
      key: 'checkDetailCheckProgram',
      align: 'left',
      width: 320,
      ellipsis: true,
      customRender: ({ record }) => {
        const text = record.checkDetail?.checkProgram || '';
        return h(
          'div',
          { class: 'table-cell-wrapper', style: { justifyContent: 'flex-start' } },
          h('div', { class: 'table-cell-text', style: { textAlign: 'left' }, title: text }, text)
        );
      },
    },
    {
      title: t('main.pr.备注'),
      dataIndex: 'checkDetailRemark',
      key: 'checkDetailRemark',
      align: 'left',
      width: 200,
      ellipsis: true,
      customRender: ({ record }) => {
        const text = record.checkDetail?.remark || '';
        return h(
          'div',
          { class: 'table-cell-wrapper', style: { justifyContent: 'flex-start' } },
          h('div', { class: 'table-cell-text', style: { textAlign: 'left' }, title: text }, text)
        );
      },
    },
    {
      title: t('main.pr.是否执行'),
      dataIndex: 'isExecute',
      key: 'isExecute',
      align: 'center',
      width: 80,
      customRender: ({ record }) => {
        const text = getYesNoText(record.isExecute);
        return h('div', { class: 'table-cell-wrapper' }, h('div', { class: 'table-cell-text' }, text));
      },
    },
    {
      title: t('main.pr.是否有对应文档'),
      dataIndex: 'isHaveDoc',
      key: 'isHaveDoc',
      align: 'center',
      width: 130,
      customRender: ({ record }) => {
        const text = getYesNoText(record.isHaveDoc);
        return h('div', { class: 'table-cell-wrapper' }, h('div', { class: 'table-cell-text' }, text));
      },
    },
    {
      title: t('main.pr.复核'),
      dataIndex: 'isReview',
      key: 'isReview',
      align: 'center',
      width: 130,
      slots: { customRender: 'isReview' },
    },
    {
      title: t('main.pr.复核说明'),
      dataIndex: 'reviewRemark',
      key: 'reviewRemark',
      align: 'left',
      ellipsis: true,
      width: 200,
      slots: { customRender: 'reviewRemark' },
    },
  ];

  // 注册 BasicTable
  const [registerTable] = useTable({
    columns: columns,
    rowKey: (record) => record.id,
    bordered: true,
    pagination: false,
    useSearchForm: false,
    showTableSetting: false,
    showIndexColumn: false,
    immediate: false,
    canResize: false,
    size: 'small',
    scroll: { y: 400 },
  });

  // 本地行数据
  const rows = ref<CheckSub[]>([]);
  const rowsFormModel = ref<any>({ dataSource: [] });
  const formRefRows = ref<FormInstance>();

  // 复核结果表单数据（初始不默认通过，待用户选择）
  const reviewForm = ref<ReviewResult>({
    isPass: undefined,
    reviewPerson: props.creatorName || '',
    // 不在初始化时填充时间，默认显示为“系统自动生成”，仅在最终提交时填充实际时间
    reviewTime: '',
    rejectReason: '',
    reviewCount: 0,
  });
  const formRef = ref<FormInstance>();

  // 是否已经驳回过：优先使用 rejectCount，但如果 rejectCount 尚未到达或不可靠，退回到 reviewResult 中判断是否存在 isPass === false 的历史记录
  const hasRejectedBefore = computed(() => {
    const byCount = Number(props.rejectCount || 0) > 0;
    return byCount;
  });
  // 标记当前是否正在新建第二条复核记录（在已被驳回且后端只回显一条历史记录时为 true）
  const isCreatingSecondRecord = ref(false);

  // 控制复核表单显示的计算属性
  // const showReviewForm = computed(() => {
  //   // 如果是编辑模式（!disabled），始终显示

  //   if (!props.disabled) return true;

  //   // 查看模式下：
  //   // 1. 如果 isCompleted 为 2（待开始/未开始），不显示
  //   const isCompletedVal = Number(props.isCompleted);

  //   if (isCompletedVal === 2) return false;

  //   // 2. 二次复核逻辑：如果不是首次复核（isCompleted != 2），且 reviewResult 只有一条数据，
  //   // 代表是二次提交后但尚未进行第二次复核（刚进入第二次复核阶段），此时也应隐藏
  //   // 注意：hasRejectedBefore 判断的是"是否曾经被驳回过"，如果 rejectCount > 0 则为 true
  //   // 如果 reviewResult.length === 1 且 hasRejectedBefore 为 true，说明只有历史的那一条驳回记录，还没有第二条

  //   if (hasRejectedBefore.value && props.reviewResult && props.reviewResult.length === 1) {
  //     return false;
  //   }

  //   return true;
  // });

  // 同步数据到本地 rows
  const syncRows = (val: CheckSub[] | undefined) => {
    if (val && Array.isArray(val) && val.length > 0) {
      rows.value = val.map((item) => ({
        ...item,
        // 保持原始值，不设置默认值，避免清空后再次同步时被强制设置
        isReview: item.isReview,
        reviewRemark: item.reviewRemark || '',
      }));
    } else {
      rows.value = [];
    }
    rowsFormModel.value.dataSource = rows.value;
  };

  // 是否正在同步数据（防止watch循环更新）
  const isSyncing = ref(false);

  // 是否正在从用户输入更新数据（防止循环触发）
  const isUserInputUpdating = ref(false);

  const getIsPassValue = (result: ReviewResult): string | undefined => {
    if (result.isPass !== undefined && result.isPass !== null && result.isPass !== '') {
      if (typeof result.isPass === 'boolean') {
        return result.isPass ? '1' : '0';
      }
      return String(result.isPass);
    }
    return undefined;
  };

  // 同步复核结果数据
  const syncReviewResult = (val: ReviewResult[] | undefined) => {
    if (isSyncing.value) return;
    isSyncing.value = true;

    try {
      const defaultForm = {
        isPass: undefined,
        reviewPerson: props.creatorName || '',
        // 不在此处自动填充时间，页面显示“系统自动生成”，提交时再填充时间
        reviewTime: '',
        rejectReason: '',
        reviewCount: 0,
        exceptionExplain: '',
      };

      if (!val || !Array.isArray(val) || val.length === 0) {
        // 如果没有历史复核结果，则保持为空状态，等待用户选择
        reviewForm.value = {
          ...defaultForm,
        };
        return;
      }

      // 如果是二次复核（hasRejectedBefore为true）
      if (hasRejectedBefore.value) {
        const historyCount = Array.isArray(val) ? val.length : 0;
        // 情况 A：后端仅回显一条历史驳回记录 -> 初始化空白第二条
        if (historyCount === 1) {
          isCreatingSecondRecord.value = true;
          reviewForm.value = {
            ...defaultForm,
            id: undefined,
            // 不再默认选择“通过”，由用户手动选择
            isPass: undefined,
            rejectReason: '',
          };
          // emit('update:isCompleted', 1);
        } else {
          // 情况 B：后端已返回第二条或更多记录，回显最后一条（已保存的数据）
          isCreatingSecondRecord.value = false;
          const lastResult = val[val.length - 1];
          const isDuplicateId = val[0] && val[0].id && lastResult.id === val[0].id;
          const lastIsPass = getIsPassValue(lastResult);
          reviewForm.value = {
            ...defaultForm,
            ...lastResult,
            // 优先使用后端回显的 createBy_dictText 作为复核人显示，其次使用 reviewPerson 或缺省值
            reviewPerson: lastResult.createBy_dictText || lastResult.reviewPerson || defaultForm.reviewPerson,
            // 使用后端真实的 isPass 值进行回显
            isPass: lastIsPass,
            id: isDuplicateId ? undefined : lastResult.id,
            rejectReason: lastResult.rejectReason || '',
          };
          // emit('update:isCompleted', 1);
        }
      } else {
        // 首次复核，取第一条
        const firstResult = val[0];
        const isPassValue = getIsPassValue(firstResult);

        reviewForm.value = {
          ...defaultForm,
          ...firstResult,
          // 优先使用后端回显的 createBy_dictText 作为复核人显示，其次使用 reviewPerson 或缺省值
          reviewPerson: firstResult.createBy_dictText || firstResult.reviewPerson || defaultForm.reviewPerson,
          isPass: isPassValue,
          // 如果没有回显的reviewTime数据，不在此处填充，页面会显示“系统自动生成”
          reviewTime: firstResult.reviewTime || '',
        };
        // 更新 isCompleted
        // emit('update:isCompleted', isPassValue === 1 ? 1 : 0);
      }
    } finally {
      nextTick(() => {
        isSyncing.value = false;
      });
    }
  };

  // 当后端详情加载完成并传入 creatorName 时，如果当前还没有任何历史复核记录，
  // 使用 creatorName 覆盖初始的复核人显示（创建人即复核人）
  watch(
    () => props.creatorName,
    (val) => {
      if (!val) return;
      const hasHistory = props.reviewResult && props.reviewResult.length > 0;
      if (hasHistory) return;
      reviewForm.value.reviewPerson = val;
    },
    { immediate: true }
  );

  // 处理复核结果变化
  const handlePassChange = (value: string | number | undefined) => {
    const strValue = normalizeIsPass(value);

    // 如果已经驳回过一次，强制只能选择"通过"
    if (hasRejectedBefore.value) {
      if (strValue === '0') {
        createMessage.warning(t('main.pr.已经驳回过一次了，只能选择通过'));
        reviewForm.value.isPass = '1';
        // 注意：isCompleted 保持为 0（由父组件的初始值控制），本次只能提交通过
        return;
      }
      // 当选择"通过"时，isCompleted 应该更新为 1（通过）
      emit('update:isCompleted', 1);
      return;
    }

    // 如果选择"通过"，清空驳回原因
    if (strValue === '1') {
      reviewForm.value.rejectReason = '';
      // 通过时，isCompleted 设置为 1
      emit('update:isCompleted', 1);
    } else {
      // 不通过时，isCompleted 设置为 0（表示被驳回）
      emit('update:isCompleted', 0);
    }
  };

  watch(
    () => rows.value.map((r) => r?.isReview),
    () => {
      if (props.disabled) return;
      if (hasRejectedBefore.value) return;
      if (!hasRejectedItemInRows.value) return;
      if (reviewForm.value.isPass === '0') return;
      reviewForm.value.isPass = '0';
      handlePassChange('0');
    },
    { immediate: true, deep: true }
  );

  // 处理驳回原因变化
  const handleRejectReasonChange = async (value: string | number | undefined) => {
    reviewForm.value.rejectReason = String(value || '');
    // 有值时立即清除该字段的校验错误，避免必须失去焦点才更新提示
    if (reviewForm.value.rejectReason.trim()) {
      await nextTick();
      formRef.value?.clearValidate?.(['rejectReason'] as any);
    }
  };

  watch(
    () => props.dataSource,
    (val) => {
      // 如果正在从用户输入更新数据，避免循环触发syncRows
      if (isUserInputUpdating.value) {
        return;
      }
      syncRows(val);
    },
    { immediate: true, deep: true }
  );

  watch(
    () => props.reviewResult,
    (val, oldVal) => {
      // 只有当数据真正变化时才同步
      if (JSON.stringify(val) !== JSON.stringify(oldVal)) {
        syncReviewResult(val);
      }
    },
    { immediate: true, deep: true }
  );

  // 调试：监听 props.rejectCount 和 props.reviewResult 的变化并打印，便于排查 props 到达顺序问题
  // (debug logs removed)

  const emitReviewUpdate = (val: ReviewResult) => {
    // 确保isPass是字符串类型，然后转换为数字用于逻辑判断
    let isPassValue = typeof val.isPass === 'string' ? Number(val.isPass) : val.isPass ? 1 : 0;
    // 如果已驳回一次，强制设置为"通过"
    if (hasRejectedBefore.value) {
      isPassValue = 1;
      // 如果当前值不是"通过"，更新表单值
      if (reviewForm.value.isPass !== '1') {
        reviewForm.value.isPass = '1';
      }
    }

    const currentResult: ReviewResult = {
      id: val.id,
      isPass: isPassValue,
      reviewPerson: val.reviewPerson,
      reviewTime: val.reviewTime,
      rejectReason: val.rejectReason ?? '',
      reviewCount: val.reviewCount || 0,
      exceptionExplain: val.exceptionExplain,
    };

    let newReviewResultArray: ReviewResult[] = [];

    // 如果是二次复核
    if (hasRejectedBefore.value) {
      // 保留历史记录
      const historyRecords = props.reviewResult && props.reviewResult.length > 0 ? props.reviewResult : [];

      if (historyRecords.length > 0) {
        // 始终保留第一条记录（历史驳回记录）
        // 注意：这里我们使用深拷贝，确保不会修改原始数据
        newReviewResultArray.push({ ...historyRecords[0] });

        // 如果历史记录大于1条，说明之前已经保存过第二条记录（或者回显时有第二条）
        // 此时我们更新最后一条
        if (historyRecords.length > 1) {
          // 复制其余记录（虽然通常只有2条，但为了健壮性）
          for (let i = 1; i < historyRecords.length - 1; i++) {
            newReviewResultArray.push({ ...historyRecords[i] });
          }
          // 更新最后一条为当前表单数据
          // 如果当前表单没有ID，但历史记录最后一条有ID，应该保留ID吗？
          // 通常 syncReviewResult 会把 ID 同步到 reviewForm，所以这里 currentResult.id 应该就是正确的 ID
          newReviewResultArray.push(currentResult);
        } else {
          // 只有一条历史记录，说明这是新添加的第二条记录
          newReviewResultArray.push(currentResult);
        }
      } else {
        // 异常情况：hasRejectedBefore 为 true 但没有历史记录，只好覆盖
        newReviewResultArray = [currentResult];
      }
    } else {
      // 首次复核，直接覆盖
      newReviewResultArray = [currentResult];
    }

    emit('update:reviewResult', newReviewResultArray);
    // 更新 isCompleted：通过=1，不通过=0
    emit('update:isCompleted', isPassValue === 1 ? 1 : 0);
  };

  // 监听表单变化，同步到reviewResult
  watch(
    () => reviewForm.value,
    (val) => {
      // 如果正在同步数据，不触发更新
      if (isSyncing.value) return;
      emitReviewUpdate(val);
    },
    { deep: true }
  );

  // 监听 hasRejectedBefore 变化，重新同步数据
  // 这是为了防止初始化顺序导致的 hasRejectedBefore 延迟更新，使得 syncReviewResult 使用了错误的状态
  watch(
    () => hasRejectedBefore.value,
    () => {
      syncReviewResult(props.reviewResult);
    },
    { immediate: true }
  );

  // 处理复核说明输入变化
  const handleReviewRemarkChange = async (val: any, index: number) => {
    isUserInputUpdating.value = true;

    const record = rows.value[index];
    if (!record) {
      isUserInputUpdating.value = false;
      return;
    }

    record.reviewRemark = String(val || '');
    if (record.reviewRemark) {
      await clearRowFieldValidate(index, 'reviewRemark');
    }

    // 等待Vue响应式更新完成后再emit，确保传递的是最新值
    await nextTick();
    emitUpdate();
    isUserInputUpdating.value = false;
  };

  const emitUpdate = () => {
    emit('update:dataSource', rows.value);
  };

  // 构建当前保存时应该传给后端的复核结果数组（不会修改 props.reviewResult）
  const collectReviewResultForSave = (forSubmit = false): ReviewResult[] => {
    const val = reviewForm.value;
    const hasSelection = val.isPass !== undefined && val.isPass !== null && val.isPass !== '';

    // 普通保存且未选择复核结果时，不新增/覆盖 isPass，只同步明细数据
    if (!forSubmit && !hasSelection) {
      emit('update:dataSource', rows.value);
      const historyRecords = props.reviewResult && Array.isArray(props.reviewResult) ? props.reviewResult : [];
      return historyRecords;
    }

    let isPassValue: number | undefined = undefined;
    if (hasSelection) {
      if (typeof val.isPass === 'boolean') {
        isPassValue = val.isPass ? 1 : 0;
      } else {
        const n = Number(val.isPass);
        isPassValue = Number.isNaN(n) ? undefined : n;
      }
      // 二次复核场景仍然只能通过，但仅在用户已选择时生效
      if (hasRejectedBefore.value && isPassValue !== undefined) {
        isPassValue = 1;
      }
    }

    const currentResult: ReviewResult = {
      id: val.id,
      reviewPerson: val.reviewPerson,
      reviewTime: forSubmit ? dayjs().format('YYYY-MM-DD HH:mm:ss') : val.reviewTime,
      rejectReason: val.rejectReason ?? '',
      reviewCount: val.reviewCount || 0,
      exceptionExplain: val.exceptionExplain,
    };
    if (isPassValue !== undefined) {
      currentResult.isPass = isPassValue;
    }

    let newReviewResultArray: ReviewResult[] = [];

    if (hasRejectedBefore.value) {
      const historyRecords = props.reviewResult && props.reviewResult.length > 0 ? props.reviewResult : [];
      if (historyRecords.length > 0) {
        // 保留第一条历史记录
        newReviewResultArray.push({ ...historyRecords[0] });
        // 如果已有第二条及更多，则保留中间记录并把最后一条替换为当前
        if (historyRecords.length > 1) {
          for (let i = 1; i < historyRecords.length - 1; i++) {
            newReviewResultArray.push({ ...historyRecords[i] });
          }
          newReviewResultArray.push(currentResult);
        } else {
          // 只有一条历史记录，新增当前作为第二条
          newReviewResultArray.push(currentResult);
        }
      } else {
        // 防御性处理：没有历史记录则返回当前
        newReviewResultArray = [currentResult];
      }
    } else {
      // 首次复核，覆盖为单条
      newReviewResultArray = [currentResult];
    }

    // 在返回复核结果之前，确保将当前检查点明细（rows）同步回父组件，
    // 这样父组件在保存时能拿到最新的检查点明细（包括 reviewRemark 等修改）
    emit('update:dataSource', rows.value);
    return newReviewResultArray;
  };

  const clearRowFieldValidate = async (index: number, field: string) => {
    await nextTick();
    formRefRows.value?.clearValidate?.([['dataSource', index, field]] as any);
  };

  const handleRowIsReviewChange = async (index: number, val: string | number | undefined) => {
    isUserInputUpdating.value = true;

    const row = rows.value[index];
    if (!row) {
      isUserInputUpdating.value = false;
      return;
    }

    // 处理清空的情况
    if (val === undefined || val === null || val === '') {
      row.isReview = undefined;
      // 清空时，如果必填需要触发验证
      if (!props.disabled) {
        await nextTick();
        await formRefRows.value?.validateFields?.([['dataSource', index, 'isReview']] as any);
      }
      emitUpdate();
      isUserInputUpdating.value = false;
      return;
    }

    // 处理选择值（value 使用 '1' 表示不通过，'0' 表示通过）
    if (val === '1') {
      row.isReview = 1;
    } else if (val === '0') {
      row.isReview = 0;
    } else {
      row.isReview = String(val);
    }

    // 有值时清除验证错误
    await clearRowFieldValidate(index, 'isReview');
    emitUpdate();
    isUserInputUpdating.value = false;
  };

  // 验证每一行的 isReview 和 reviewRemark
  const validateRows = async (): Promise<boolean> => {
    if (!rows.value || rows.value.length === 0) {
      return true;
    }

    let hasError = false;
    for (let i = 0; i < rows.value.length; i++) {
      const row = rows.value[i];
      // 检查 isReview 是否已填写
      if (!row.isReview && row.isReview !== 0) {
        await nextTick();
        try {
          if (formRefRows.value) {
            await (formRefRows.value as any).validateFields([['dataSource', i, 'isReview']]);
          }
        } catch {
          hasError = true;
        }
      }
      // 如果 isReview 为 1（不通过），则 reviewRemark 必填
      const isRejected = row.isReview === '1' || row.isReview === 1;
      if (isRejected) {
        const reviewRemark = row.reviewRemark?.trim() || '';
        if (!reviewRemark) {
          await nextTick();
          try {
            if (formRefRows.value) {
              await (formRefRows.value as any).validateFields([['dataSource', i, 'reviewRemark']]);
            }
          } catch {
            hasError = true;
          }
        }
      }
    }
    return !hasError;
  };

  // 验证复核结果表单
  const validateReviewForm = async () => {
    try {
      await nextTick();
      const rawPass = reviewForm.value.isPass;
      // 提交前必须明确选择复核结果
      if (rawPass === undefined || rawPass === null || rawPass === '') {
        await nextTick();
        try {
          if (formRef.value) {
            await (formRef.value as any).validateFields(['isPass']);
          }
        } catch {}
        return false;
      }

      // 统一将复核选择值转换为数字判断（兼容 '1'/'0' 字符串与 1/0 数字）
      let isPassNum = 1;
      if (typeof rawPass === 'boolean') {
        isPassNum = rawPass ? 1 : 0;
      } else {
        const n = Number(rawPass);
        isPassNum = Number.isNaN(n) ? 1 : n;
      }

      // 首次复核时校验：如果检查明细中有不通过的，复核结果不能选择通过
      if (!hasRejectedBefore.value && isPassNum === 1) {
        const hasRejectedItem = rows.value.some((row) => row.isReview === '1' || row.isReview === 1);
        if (hasRejectedItem) {
          createMessage.error(t('main.pr.检查明细中有不通过选项，请重新确认'));
          return false;
        }
      }

      // 如果曾被驳回过一次，必须选择通过
      if (hasRejectedBefore.value && isPassNum !== 1) {
        createMessage.error(t('main.pr.已经驳回过一次了，只能选择通过'));
        reviewForm.value.isPass = '1';
        reviewForm.value.rejectReason = '';
        await nextTick();
      }

      // 如果选择驳回（isPass === 0），必须填写驳回原因
      if (isPassNum === 0) {
        const rejectReason = reviewForm.value.rejectReason?.trim() || '';
        if (!rejectReason) {
          await nextTick();
          // 手动触发驳回原因字段的验证，确保显示错误提示
          try {
            if (formRef.value) {
              await (formRef.value as any).validateFields(['rejectReason']);
            }
          } catch {
            // 验证失败，继续返回 false
          }
          return false;
        }
      }

      // 验证每一行的 isReview 和 reviewRemark
      const validateRowsResult = await validateRows();
      if (!validateRowsResult) {
        return false;
      }

      await nextTick();
      await (formRef.value?.validate?.() ?? Promise.resolve());
      await (formRefRows.value?.validate?.() ?? Promise.resolve());
      return true;
    } catch {
      return false;
    }
  };

  // 查看复核记录
  const handleViewReviewRecord = () => {
    if (!props.planId) return;
    const tab = `${props.planCoding ?? props.planId}-${t('main.pr.复核记录')}`;
    microHelper.forcePush({
      name: 'PRReviewRecord',
      params: {
        id: props.planId,
      },
      query: {
        tab,
      },
    });
  };

  defineExpose({
    validateReviewForm,
    collectReviewResultForSave,
  });
</script>

<style scoped lang="less">
  .pending-review-card {
    display: flex;
    flex-direction: column;
    gap: 16px;

    .table-wrapper {
      padding: 0;
    }

    .review-form-section {
      margin-top: 16px;
      padding: 16px;
      //background-color: #fafafa;
      border-radius: 4px;
      width: 100%;
    }
  }

  :deep(.pending-review-card .ant-form-item-label) {
    text-align: left;
  }

  .form-item-h0 {
    :deep(.ant-form-item) {
      margin-bottom: 0 !important;
    }

    :deep(.ant-form-item-control-input) {
      min-height: 0 !important;
    }
  }

  .form-item-cell {
    :deep(.ant-col) {
      padding-left: 0 !important;
      padding-right: 0 !important;
    }

    :deep(.ant-form-item-control) {
      width: 100% !important;
    }
  }

  // 表格单元格包装器和文本样式的注释已移除（样式保留在外部 less 中）

  // 表格单元格表单样式：固定高度，居中显示
  .table-cell-form {
    display: flex;
    align-items: center; // 垂直居中
    justify-content: center;
    min-height: 56px;
    padding: 4px 8px;
    width: 100%;
    box-sizing: border-box;

    :deep(.ant-form-item) {
      margin-bottom: 0;
      width: 100%;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }

    :deep(.ant-form-item-control-input) {
      min-height: 0;
    }

    :deep(.ant-select),
    :deep(.ant-input) {
      width: 100%;
    }

    // 错误提示绝对定位，悬浮在下方
    :deep(.ant-form-item-explain) {
      position: absolute;
      top: 100%;
      left: 0;
      font-size: 12px;
      line-height: 1;
      margin-top: 2px;
      z-index: 99; // 确保显示在最上层
      width: max-content; // 防止宽度过窄换行
      min-width: 100%;
    }

    // 相对定位参考点设为 control，确保错误提示紧贴输入框
    :deep(.ant-form-item-control) {
      position: relative;
    }
  }

  .table-cell-form-left {
    justify-content: flex-start;

    :deep(.ant-form-item),
    :deep(.ant-input),
    :deep(.ant-input-textarea) {
      text-align: left;
    }
  }

  // 统一表格单元格高度
  :deep(.pending-review-card .ant-table-tbody > tr > td) {
    height: 56px;
    padding: 0;
    vertical-align: middle; // 垂直居中
  }

  :deep(.pending-review-card .ant-table-thead > tr > th) {
    height: 48px;
    padding: 8px;
    vertical-align: middle;
  }
</style>

<style lang="less">
  // 普通文本单元格样式调整
  .table-cell-wrapper {
    display: flex;
    align-items: center; // 垂直居中
    justify-content: center;
    min-height: 56px;
    width: 100%;
    padding: 4px 8px;
    box-sizing: border-box;
  }

  .table-cell-text {
    display: -webkit-box;
    width: 100%;
    line-height: 20px;
    overflow: hidden;
    text-overflow: ellipsis;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    word-break: break-word;
    white-space: pre-wrap;
    text-align: center;
    box-sizing: border-box;
  }
</style>
