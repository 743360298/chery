<template>
  <cs-card :title="t('main.pr.基本信息')" :expanded="expanded">
    <a-form ref="formRef" :model="formState" layout="vertical" :label-col="{ span: 24 }" :wrapper-col="{ span: 24 }" :disabled="disabled">
      <a-row :gutter="32">
        <CsFormItem :span="3" :label="t('main.pr.PR编码')" :model-value="formState?.coding || t('main.pr.系统自动生成')" disabled-item />
        <CsFormItem
          :span="3"
          :label="t('main.pr.PR项目名称')"
          :model-value="formState?.name"
          @update:modelValue="(val) => updateFormField('name', val)"
          :required="!disabled"
          check
          prop="name"
          :disabled-item="disabled"
        />
        <a-col :span="8">
          <a-form-item :label="t('main.ct.主体')" prop="regionName" required>
            <CascaderMainBody
              :model-value="cascaderModelValue"
              changeOnSelect
              :disabled="disabled"
              @emitMainBodies="
                ([regionName, countryName, companyName, unitName]) => {
                  (formState.regionName = regionName || ''),
                    (formState.countryName = countryName || ''),
                    (formState.companyName = companyName || ''),
                    (formState.unitId = unitName || '');
                  formState.unitName = unitName || '';
                  updateFormField('regionName', regionName);
                  updateFormField('countryName', countryName);
                  updateFormField('companyName', companyName);
                  updateFormField('unitId', unitName);
                  updateFormField('unitName', unitName);
                }
              "
            />
          </a-form-item>
        </a-col>
        <!--<CsFormItem-->
        <!--  :span="3"-->
        <!--  :label="t('main.pr.大区/地区部')"-->
        <!--  :model-value="formState?.regionName"-->
        <!--  @update:modelValue="(val) => updateFormField('regionName', val || '')"-->
        <!--  prop="regionName"-->
        <!--  form-type="select"-->
        <!--  :options="regionOptionsForSelect"-->
        <!--  is-option-->
        <!--  :required="!disabled"-->
        <!--  check-->
        <!--  :placeholder="t('main.pr.请选择')"-->
        <!--  :disabled-item="disabled"-->
        <!--  filterable-->
        <!--/>-->
        <!--<CsFormItem-->
        <!--  :span="3"-->
        <!--  :label="t('main.pr.国家')"-->
        <!--  :model-value="formState?.countryName"-->
        <!--  @update:modelValue="(val) => updateFormField('countryName', val || '')"-->
        <!--  prop="countryName"-->
        <!--  form-type="select"-->
        <!--  :options="countryOptionsForSelect"-->
        <!--  is-option-->
        <!--  :required="false"-->
        <!--  check-->
        <!--  :placeholder="t('main.pr.请选择')"-->
        <!--  :disabled-item="disabled"-->
        <!--  filterable-->
        <!--/>-->

        <!--<CsFormItem-->
        <!--  :span="3"-->
        <!--  :label="t('main.pr.子公司')"-->
        <!--  :model-value="formState?.companyName"-->
        <!--  @update:modelValue="(val) => updateFormField('companyName', val || '')"-->
        <!--  prop="companyName"-->
        <!--  form-type="select"-->
        <!--  :options="companyOptionsForSelect"-->
        <!--  is-option-->
        <!--  :required="false"-->
        <!--  check-->
        <!--  :placeholder="t('main.pr.请选择')"-->
        <!--  :disabled-item="disabled"-->
        <!--  filterable-->
        <!--/>-->

        <!--<CsFormItem-->
        <!--  :span="3"-->
        <!--  :label="t('main.pr.作战单元')"-->
        <!--  :model-value="formState?.unitId"-->
        <!--  @update:modelValue="(val) => updateFormField('unitId', val || '')"-->
        <!--  prop="unitId"-->
        <!--  form-type="select"-->
        <!--  :options="unitOptionsForSelect"-->
        <!--  is-option-->
        <!--  :required="false"-->
        <!--  check-->
        <!--  :placeholder="t('main.pr.请选择')"-->
        <!--  :disabled-item="disabled"-->
        <!--  filterable-->
        <!--/>-->

        <a-col :span="8">
          <a-form-item :label="t('main.pr.项目PM')" name="projectPm" :rules="projectPmRules">
            <PersonSelectClearable v-model:name="pmName" @update:user="handlePMSelected" :allow-clear="true" />
          </a-form-item>
        </a-col>

        <a-col :span="8">
          <a-form-item :label="t('main.pr.计划指定人')" name="planSpecifyPerson" :rules="planSpecifyPersonRules">
            <PersonSelectClearable v-model:name="planSpecifyPersonName" @update:user="handlePlanSpecifyPersonSelected" :allow-clear="true" />
          </a-form-item>
        </a-col>

        <CsFormItem
          :span="3"
          :label="t('main.pr.业务领域')"
          :model-value="formState?.businessDomain"
          @update:modelValue="(val) => updateFormField('businessDomain', val)"
          prop="businessDomain"
          form-type="select"
          :options="businessDomainOptionsForSelect"
          is-option
          :required="!disabled"
          check
          :placeholder="t('main.pr.请选择')"
          :disabled-item="disabled"
          filterable
        />

        <a-col :span="8">
          <a-form-item :label="t('main.pr.流程名称')" name="processName" :rules="processNameRules">
            <!-- 详情/只读场景，仅展示文本，不再加载流程树 -->
            <template v-if="disabled">
              <a-input :value="formState?.processName || '-'" readonly style="width: 100%" />
            </template>
            <template v-else>
              <a-cascader
                v-model:value="processCascaderValue"
                :options="processCascaderOptions"
                :placeholder="t('main.pr.请选择')"
                allow-clear
                show-search
                :field-names="{ label: 'label', value: 'value', children: 'children' }"
                :load-data="loadCascaderData"
                :disabled="!formState?.businessDomain"
                :getPopupContainer="getPopupContainer"
                :display-render="displayRenderProcessName"
                change-on-select
                style="width: 100%"
                @change="handleProcessChange"
              />
            </template>
          </a-form-item>
        </a-col>

        <a-col :span="8">
          <a-form-item name="planStartTime" :rules="planStartTimeRules">
            <template #label>
              <span>
                {{ t('main.pr.计划启动时间') }}
                <a-tooltip :title="t('main.pr.到达启动时间后，才可执行计划')" placement="top">
                  <QuestionCircleOutlined style="margin-left: 4px; color: #1890ff; cursor: pointer" />
                </a-tooltip>
              </span>
            </template>
            <CsDatePicker
              :model-value="formState?.planStartTime"
              @update:modelValue="(val) => updateFormField('planStartTime', val)"
              :placeholder="t('main.pr.请选择')"
              :disabled-item="disabled"
              :value-format="'YYYY-MM-DD'"
              :current-time="true"
            />
          </a-form-item>
        </a-col>

        <a-col :span="8">
          <a-form-item
            :label="t('main.pr.计划审视期间')"
            name="planAuditPeriodStart"
            :rules="[{ required: true, validator: validatePlanAuditPeriod, trigger: 'change' }]"
          >
            <template v-if="disabled">
              <a-input :value="planAuditRangeDisplay" readonly style="width: 100%" />
            </template>
            <a-range-picker
              v-else
              v-model:value="planAuditRange"
              style="width: 100%"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              allow-clear
              :getPopupContainer="getPopupContainer"
            />
          </a-form-item>
        </a-col>
      </a-row>
    </a-form>
  </cs-card>
</template>

<script setup lang="ts">
  /* eslint-disable max-lines */
  import CascaderMainBody from '@/views/components/mainBody/Cascader.mainBody.vue';
  import { computed, ref, watch, onMounted, provide, nextTick } from 'vue';
  import dayjs from 'dayjs';
  import type { Rule } from 'ant-design-vue/es/form';
  import { QuestionCircleOutlined } from '@ant-design/icons-vue';
  import { useI18n } from '@/hooks/web/useI18n';
  // @ts-ignore
  import CsCard from '@/components/CsCard/index.vue';
  // @ts-ignore
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  // @ts-ignore
  import CsDatePicker from '@/components/CsForm/CsDatePicker.vue';
  // @ts-ignore
  import PersonSelectClearable from './PersonSelectClearable.vue';
  import { list as treeApi } from '@/views/basic/businessProcess/api';
  import { getPopupContainer } from '@/utils';
  //import { getDictItemsFromCache } from '@/utils/dict';

  // ========= 模块级缓存，所有 BaseForm 实例共享 =========
  const loadedBusinessDomains = new Map<string, any[]>();

  interface OptionItem {
    label: string;
    value: string | number;
  }

  interface Props {
    modelValue?: Record<string, any>;
    disabled?: boolean;
    regionOptions?: OptionItem[];
    countryOptions?: OptionItem[];
    companyOptions?: OptionItem[];
    unitOptions?: OptionItem[];
    businessDomainOptions?: OptionItem[];
    validationError?: string;
    expanded?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    modelValue: () => ({}),
    disabled: false,
    regionOptions: () => [],
    countryOptions: () => [],
    companyOptions: () => [],
    unitOptions: () => [],
    businessDomainOptions: () => [],
    validationError: '',
    expanded: true,
  });

  const { t } = useI18n();
  const emit = defineEmits(['update:modelValue']);

  // 表单引用，用于验证
  const formRef = ref<any>();

  // 提供 formRef 给子组件（CsFormItem 需要它来清除验证）
  provide('ruleFormRef', formRef);

  // 使用 ref 来管理表单状态，确保 a-form 的验证能正确读取值
  const formState = ref<Record<string, any>>({});
  const isInitialized = ref(false);

  const pmName = ref('');
  const planSpecifyPersonName = ref('');

  // 同步 props.modelValue 到 formState
  watch(
    () => props.modelValue,
    (newVal) => {
      if (newVal) {
        formState.value = { ...newVal };
        // 回显项目PM、计划指定人姓名（优先用名称/字典文本，其次账号）
        pmName.value = newVal.projectPmName || (newVal as any).projectPm_dictText || pmName.value || newVal.projectPm || '';
        planSpecifyPersonName.value =
          newVal.planSpecifyPersonName || (newVal as any).planSpecifyPerson_dictText || planSpecifyPersonName.value || newVal.planSpecifyPerson || '';
      } else {
        formState.value = {};
      }
    },
    { immediate: true, deep: true }
  );

  // 流程名称级联选择器
  const processCascaderOptions = ref<any[]>([]);
  const processCascaderValue = ref<string[]>([]);

  // 流程路径
  watch(
    () => formState.value?.projectPmName,
    (val) => (pmName.value = val || ''),
    { immediate: true }
  );
  // 若仅有账号（projectPm），也尝试用于回显姓名占位
  watch(
    () => formState.value?.projectPm,
    (val) => {
      if (!pmName.value && val) {
        pmName.value = val;
      }
    },
    { immediate: true }
  );
  // 计划指定人
  watch(
    () => formState.value?.planSpecifyPersonName,
    (val) => (planSpecifyPersonName.value = val || ''),
    { immediate: true }
  );
  watch(
    () => formState.value?.planSpecifyPerson,
    (val) => {
      if (!planSpecifyPersonName.value && val) {
        planSpecifyPersonName.value = val;
      }
    },
    { immediate: true }
  );

  // 监听流程名称或流程ID变化，同步到级联选择器
  watch(
    () => [
      formState.value?.processPath,
      formState.value?.processName,
      formState.value?.processId,
      processCascaderOptions.value,
      formState.value?.businessDomain,
    ],
    ([processPath, processName, processId, options, businessDomain], oldValues) => {
      // 如果业务领域变化了，清空流程选择器的值（避免显示ID字符串）
      const oldBusinessDomain = oldValues?.[4];
      if (businessDomain !== oldBusinessDomain && oldBusinessDomain !== undefined) {
        processCascaderValue.value = [];
        return;
      }

      // 如果流程名称和ID都为空，清空选择器
      if (!processName && !processId) {
        processCascaderValue.value = [];
        return;
      }

      // 如果已有保存的路径，需要去掉业务领域这一级（因为级联选择器只显示流程）
      if (processPath && Array.isArray(processPath) && processPath.length > 0) {
        // 如果路径的第一级是业务领域，去掉它
        const processOnlyPath = businessDomain && processPath[0] === businessDomain ? processPath.slice(1) : processPath;
        // 如果路径为空（说明路径只包含业务领域），清空选择器
        if (processOnlyPath.length === 0) {
          processCascaderValue.value = [];
          return;
        }
        // 如果业务领域存在，但路径的第一级不是当前业务领域，说明业务领域已变化，清空选择器
        if (businessDomain && processPath[0] !== businessDomain) {
          processCascaderValue.value = [];
          return;
        }
        processCascaderValue.value = processOnlyPath;
        return;
      }

      // 如果级联选项已加载，尝试根据流程名称或ID查找
      if (options && options.length > 0 && (processName || processId)) {
        const found = findProcessInOptions(options, processName || processId);
        if (found) {
          processCascaderValue.value = found;
        } else {
          // 如果找不到匹配项，清空选择器（可能是业务领域变化后，旧的流程名称在新业务领域下不存在）
          processCascaderValue.value = [];
        }
      }
    },
    { immediate: true }
  );

  // 监听业务领域变化，加载对应的流程数据
  watch(
    () => formState.value?.businessDomain,
    async (newVal, oldVal) => {
      // 详情/只读场景不需要加载流程树，直接返回，避免多余的 /internal/basics/getTree 请求
      if (props.disabled) {
        return;
      }

      // 初始化首次回填时，如果有业务领域，加载流程数据
      if (!isInitialized.value) {
        isInitialized.value = true;
        if (newVal) {
          await loadProcessCascaderByBusinessDomain(newVal);
          // 如果有已保存的流程路径，尝试回显
          const processPath = formState.value?.processPath;
          if (processPath && Array.isArray(processPath) && processPath.length > 0) {
            // 如果流程路径的第一级是业务领域，去掉它，只保留流程路径
            processCascaderValue.value = processPath[0] === newVal ? processPath.slice(1) : processPath;
          }
        }
        return;
      }

      // 业务领域变化时，加载新的流程数据
      if (newVal !== oldVal && oldVal !== undefined) {
        if (formState.value) {
          // 先清空级联选择器的值，避免显示ID字符串
          processCascaderValue.value = [];
          // 清空流程名称和路径（使用 nextTick 确保清空操作在下一个 tick 执行，避免 watch 冲突）
          await nextTick();
          formState.value.processName = '';
          formState.value.processId = '';
          formState.value.processPath = [];
          // 加载新业务领域下的流程
          if (newVal) {
            await loadProcessCascaderByBusinessDomain(newVal);
          } else {
            processCascaderOptions.value = [];
          }
          // 再次确保级联选择器的值被清空
          await nextTick();
          processCascaderValue.value = [];
        }
      } else if (newVal && !oldVal) {
        // 从无到有选择业务领域
        // 先清空级联选择器的值
        processCascaderValue.value = [];
        await nextTick();
        if (formState.value) {
          formState.value.processName = '';
          formState.value.processId = '';
          formState.value.processPath = [];
        }
        await loadProcessCascaderByBusinessDomain(newVal);
        // 再次确保级联选择器的值被清空
        await nextTick();
        processCascaderValue.value = [];
      }
    }
  );

  const regionOptions = computed(() => props.regionOptions);
  const countryOptions = computed(() => props.countryOptions);
  const companyOptions = computed(() => props.companyOptions);
  const unitOptions = computed(() => props.unitOptions);
  const businessDomainOptions = computed(() => props.businessDomainOptions);

  const cascaderModelValue = computed(() => {
    const values = [formState.value.regionName, formState.value.countryName, formState.value.companyName, formState.value.unitId].filter(Boolean);
    const lastValue = values[values.length - 1];
    return lastValue;
  });

  // 转换为 CsSelect 需要的格式 { text: string, value: string | number }[]
  const regionOptionsForSelect = computed(() =>
    regionOptions.value.map((item) => ({
      text: item.label,
      value: item.value,
    }))
  );
  const countryOptionsForSelect = computed(() =>
    countryOptions.value.map((item) => ({
      text: item.label,
      value: item.value,
    }))
  );
  const companyOptionsForSelect = computed(() =>
    companyOptions.value.map((item) => ({
      text: item.label,
      value: item.value,
    }))
  );
  const unitOptionsForSelect = computed(() =>
    unitOptions.value.map((item) => ({
      text: item.label,
      value: item.value,
    }))
  );
  const businessDomainOptionsForSelect = computed(() =>
    businessDomainOptions.value.map((item) => ({
      text: item.label,
      value: item.value,
    }))
  );

  const projectPmRules = computed<Rule[]>(() => {
    if (props.disabled) return [];
    return [
      {
        required: true,
        message: `${t('main.pr.项目PM')}${t('sys.form.不能为空')}`,
        trigger: 'change',
      },
    ];
  });

  const planSpecifyPersonRules = computed<Rule[]>(() => {
    if (props.disabled) return [];
    return [
      {
        required: true,
        message: `${t('main.pr.计划指定人')}${t('sys.form.不能为空')}`,
        trigger: 'change',
      },
    ];
  });

  const processNameRules = computed<Rule[]>(() => {
    if (props.disabled) return [];
    return [
      {
        required: true,
        message: `${t('main.pr.流程名称')}${t('sys.form.不能为空')}`,
        trigger: 'change',
      },
    ];
  });

  const planStartTimeRules = computed<Rule[]>(() => {
    if (props.disabled) return [];
    return [
      {
        required: true,
        message: `${t('main.pr.计划启动时间')}${t('sys.form.不能为空')}`,
        trigger: 'change',
      },
      {
        validator: (_rule: any, value: any) => {
          if (!value) return Promise.resolve(); // 必填校验由上面的 required 规则处理
          const today = dayjs().startOf('day');
          if (dayjs(value).isBefore(today, 'day')) {
            return Promise.reject(new Error(t('main.pr.计划启动时间需为今天及之后')));
          }
          return Promise.resolve();
        },
        trigger: 'change',
      },
    ];
  });

  // 更新表单字段的辅助函数
  const updateFormField = async (field: string, value: any) => {
    // 直接更新 formState，确保 a-form 的验证能立即读取到新值
    formState.value[field] = value;
    // 同时 emit 更新，让父组件同步
    emit('update:modelValue', { ...formState.value });

    // 清除该字段的验证错误（如果有值）
    if (value && formRef.value) {
      await nextTick();
      formRef.value.clearValidate?.(field);
    }
  };

  // 计划启动时间区间
  const planAuditRange = computed({
    get: () => {
      const start = formState.value?.planAuditPeriodStart || '';
      const end = formState.value?.planAuditPeriodEnd || '';
      return start && end ? [start, end] : [];
    },
    set: (val) => {
      if (val && val.length === 2) {
        formState.value.planAuditPeriodStart = val[0];
        formState.value.planAuditPeriodEnd = val[1];
        // 同步更新到父组件
        emit('update:modelValue', { ...formState.value });
      } else {
        formState.value.planAuditPeriodStart = '';
        formState.value.planAuditPeriodEnd = '';
        // 同步更新到父组件
        emit('update:modelValue', { ...formState.value });
      }
    },
  });

  // 只读状态下显示的日期范围格式
  const planAuditRangeDisplay = computed(() => {
    const start = formState.value?.planAuditPeriodStart || '';
    const end = formState.value?.planAuditPeriodEnd || '';
    if (start && end) {
      return `${start} ~ ${end}`;
    }
    return '-';
  });

  // 校验：计划审视期间必须同时选择开始和结束，结束>=开始
  const validatePlanAuditPeriod = (_rule: any, _value: any) => {
    if (props.disabled) return Promise.resolve();
    const start = formState.value?.planAuditPeriodStart;
    const end = formState.value?.planAuditPeriodEnd;
    // const today = dayjs().startOf('day');
    if (!start || !end) {
      return Promise.reject(new Error(`${t('main.pr.计划审视期间')}${t('sys.form.不能为空')}`));
    }
    // if (dayjs(start).isBefore(today, 'day')) {
    //   return Promise.reject(new Error('开始时间需为今天及之后'));
    // }
    if (dayjs(end).isBefore(start, 'day')) {
      return Promise.reject(new Error(t('main.pr.结束时间不能早于开始时间')));
    }
    // const planStart = formState.value?.planStartTime;
    // if (planStart && dayjs(end).isBefore(planStart, 'day')) {
    //   return Promise.reject(new Error('结束时间不能早于计划启动时间'));
    // }
    return Promise.resolve();
  };

  const handlePMSelected = (user: any) => {
    if (!formState.value) return;
    if (!user) {
      formState.value.projectPm = '';
      formState.value.projectPmName = '';
      pmName.value = '';
      return;
    }
    pmName.value = user.realname || '';
    formState.value.projectPm = user.username || user.id || '';
    formState.value.projectPmName = user.realname || '';
    emit('update:modelValue', { ...formState.value });
    nextTick().then(() => {
      formRef.value?.clearValidate?.('projectPm');
    });
  };

  const handlePlanSpecifyPersonSelected = (user: any) => {
    if (!formState.value) return;
    if (!user) {
      formState.value.planSpecifyPerson = '';
      formState.value.planSpecifyPersonName = '';
      planSpecifyPersonName.value = '';
      return;
    }
    planSpecifyPersonName.value = user.realname || '';
    formState.value.planSpecifyPerson = user.username || user.id || '';
    formState.value.planSpecifyPersonName = user.realname || '';
    emit('update:modelValue', { ...formState.value });
    nextTick().then(() => {
      formRef.value?.clearValidate?.('planSpecifyPerson');
    });
  };

  /**
   * 获取流程树节点
   */
  const getTreeItem = async (businessDomainId: string) => {
    try {
      const params = {
        businessDomain: businessDomainId,
      };
      const data = await treeApi(params);
      return data || [];
    } catch (error) {
      return [];
    }
  };

  /**
   * 递归转换树形数据为级联选择器格式
   * @param nodes 树形节点数组
   * @returns 级联选择器格式的节点数组
   */
  const convertTreeToCascader = (nodes: any[]): any[] => {
    if (!nodes || nodes.length === 0) {
      return [];
    }
    return nodes.map((node) => {
      const cascaderNode: any = {
        label: node.name || node.text || node.label,
        value: node.id,
      };
      // 如果有子节点，递归处理
      if (node.children && node.children.length > 0) {
        cascaderNode.children = convertTreeToCascader(node.children);
      }
      return cascaderNode;
    });
  };

  // ================= 模块级缓存：所有 BaseForm 实例共享 =================
  // 注意：这些变量在 script setup 外部声明，确保多个实例之间不会重复请求
  // （见文件顶部的模块级变量定义）

  /**
   * 加载指定业务领域的子节点数据（从缓存获取）
   */
  const loadBusinessDomainChildren = async (businessDomainId: string): Promise<any[]> => {
    // 如果缓存里已有，直接返回
    if (loadedBusinessDomains.has(businessDomainId)) {
      return loadedBusinessDomains.get(businessDomainId) || [];
    }

    // 尚未加载该业务领域，则按需请求一次并缓存
    try {
      const children = await getTreeItem(businessDomainId);
      const cascaderChildren = convertTreeToCascader(children);
      loadedBusinessDomains.set(businessDomainId, cascaderChildren);
    } catch (error) {
      loadedBusinessDomains.set(businessDomainId, []);
    }

    return loadedBusinessDomains.get(businessDomainId) || [];
  };

  /**
   * 根据业务领域加载流程级联数据（支持多级结构）
   */
  const loadProcessCascaderByBusinessDomain = async (businessDomainId: string) => {
    if (!businessDomainId) {
      processCascaderOptions.value = [];
      return;
    }

    try {
      // 加载该业务领域下的流程树
      // 流程级联选择器直接显示流程树，不包含业务领域这一级
      processCascaderOptions.value = await loadBusinessDomainChildren(businessDomainId);
    } catch (error) {
      processCascaderOptions.value = [];
    }
  };

  /**
   * 获取流程级联数据（支持多级结构）- 根据已选择的业务领域加载
   */
  const getProcessCascaderData = async () => {
    const businessDomainId = formState.value?.businessDomain;
    if (businessDomainId) {
      // 如果已选择业务领域，直接加载该业务领域下的流程
      await loadProcessCascaderByBusinessDomain(businessDomainId);

      // 如果有已保存的流程路径，尝试回显
      const processPath = formState.value?.processPath;
      if (processPath && Array.isArray(processPath) && processPath.length > 0) {
        // 如果流程路径的第一级是业务领域，去掉它，只保留流程路径
        processCascaderValue.value = processPath[0] === businessDomainId ? processPath.slice(1) : processPath;
      }
    } else {
      // 未选择业务领域时，清空流程选项
      processCascaderOptions.value = [];
      processCascaderValue.value = [];
    }
  };

  /**
   * 递归在级联选项中查找流程（支持多级结构）
   * @param options 级联选项
   * @param processNameOrId 流程名称或流程ID
   * @param parentPath 父级路径数组
   * @returns 级联值数组，如 [业务领域ID, 一级流程ID, 二级流程ID, ...] 或 null
   */
  const findProcessInOptions = (options: any[], processNameOrId: string | undefined, parentPath: string[] = []): string[] | null => {
    if (!processNameOrId || !options || options.length === 0) {
      return null;
    }
    for (const option of options) {
      const currentPath = [...parentPath, option.value];
      // 检查当前节点是否匹配
      if (option.value === processNameOrId || option.label === processNameOrId) {
        return currentPath;
      }
      // 递归检查子节点
      if (option.children && option.children.length > 0) {
        const found = findProcessInOptions(option.children, processNameOrId, currentPath);
        if (found) {
          return found;
        }
      }
    }
    return null;
  };

  /**
   * 根据路径数组在级联选项中查找对应的节点
   * @param options 级联选项
   * @param path 路径数组，如 [业务领域ID, 一级流程ID, 二级流程ID, ...]
   * @returns 找到的节点，如果没有找到返回 null
   */
  const findNodeByPath = (options: any[], path: string[]): any | null => {
    if (!path || path.length === 0 || !options || options.length === 0) {
      return null;
    }
    const [firstValue, ...restPath] = path;
    const node = options.find((opt) => opt.value === firstValue);
    if (!node) {
      return null;
    }
    // 如果路径还有剩余，继续递归查找
    if (restPath.length > 0) {
      if (node.children && node.children.length > 0) {
        return findNodeByPath(node.children, restPath);
      }
      return null;
    }
    // 路径已到末尾，返回当前节点
    return node;
  };

  /**
   * 自定义流程名称显示（只显示最后一级）
   */
  const displayRenderProcessName = ({ labels }: { labels: string[] }) => {
    // 只返回最后一级的标签
    return labels[labels.length - 1] || '';
  };

  /**
   * 级联选择器延迟加载数据（用于多级流程的延迟加载）
   */
  const loadCascaderData = async (selectedOptions: any[]) => {
    const targetOption = selectedOptions[selectedOptions.length - 1];
    if (!targetOption || (targetOption.children && targetOption.children.length > 0)) {
      return; // 已有子节点，不需要加载
    }

    // 对于多级流程，如果节点有子节点但未加载，需要加载子节点
    // 这里需要根据实际的 API 来加载子节点
    // 由于流程树已经通过 getTreeItem 获取了完整结构，通常不需要延迟加载
    // 但如果流程树很大，可以在这里实现延迟加载逻辑
  };

  /**
   * 处理流程级联选择器变化（支持多级结构）
   */
  const handleProcessChange = (value: string[]) => {
    if (!formState.value) return;
    if (!value || value.length === 0) {
      formState.value.processName = '';
      formState.value.processId = '';
      formState.value.processPath = [];
      emit('update:modelValue', { ...formState.value });
      return;
    }
    // value 是流程路径数组，如 [一级流程ID, 二级流程ID, ...]
    // 最后一级是选中的流程
    const processNode = findNodeByPath(processCascaderOptions.value, value);
    if (processNode) {
      formState.value.processName = processNode.label;
      formState.value.processId = processNode.value;
      // 保存完整路径（包含业务领域），用于回显
      const businessDomainId = formState.value.businessDomain;
      formState.value.processPath = businessDomainId ? [businessDomainId, ...value] : value;
      emit('update:modelValue', { ...formState.value });
    }
  };

  // 初始化时：仅在可编辑模式下，根据当前选择的业务领域按需加载流程数据
  // 详情/只读场景（disabled=true）不再请求 /internal/basics/getTree，避免无意义的接口调用
  onMounted(async () => {
    if (!props.disabled) {
      await getProcessCascaderData();
    }
  });

  /**
   * 对外暴露校验方法，供父级触发
   */
  const validate = async () => {
    if (!formRef.value) return true;
    return formRef.value.validate?.();
  };

  defineExpose({
    validate,
  });
</script>

<style scoped lang="less"></style>
