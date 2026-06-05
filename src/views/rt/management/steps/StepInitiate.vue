<!-- 整改发起 -->
<template>
  <div class="rt-step-measure">
    <a-form ref="formRef" :model="stepData" layout="vertical" :disabled="disabled">
      <CsCard :title="t('main.rt.基本信息')">
        <a-row :gutter="32">
          <a-col :span="8">
            <a-form-item :label="t('main.rt.缺陷编码')" required>
              <div v-if="pageType === 'add'" style="color: rgb(0 0 0 / 25%); font-size: 14px">
                {{ t('main.index.系统自动生成') }}
              </div>
              <a-input v-else v-model:value="stepData.coding" required disabled />
            </a-form-item>
          </a-col>
          <CsFormItem :span="3" :label="t('main.rt.缺陷名称')" prop="name" v-model="stepData.name" required :disabled-item="disabled" />

          <a-col :span="8">
            <a-form-item :label="t('main.ct.主体')" prop="regionName" required>
              <CascaderMainBody
                :model-value="cascaderModelValue"
                changeOnSelect
                :disabled="disabled"
                @emitMainBodies="
                  ([regionName, countryName, companyName, unitName]) => {
                    (stepData.regionName = regionName || ''),
                      (stepData.countryName = countryName || ''),
                      (stepData.companyName = companyName || ''),
                      (stepData.unitName = unitName || '');
                  }
                "
              />
            </a-form-item>
          </a-col>

          <!--<a-col :span="8">-->
          <!--  <a-form-item-->
          <!--    :label="t('main.rt.大区/地区部')"-->
          <!--    :name="['regionName']"-->
          <!--    :rules="[{ required: true, message: t('sys.form.请选择'), trigger: 'change' }]"-->
          <!--  >-->
          <!--    <a-select-->
          <!--      v-model:value="selectedRegionCode"-->
          <!--      :options="regionOptions"-->
          <!--      :disabled="disabled"-->
          <!--      :placeholder="t('main.index.请选择')"-->
          <!--      show-search-->
          <!--      option-filter-prop="label"-->
          <!--      allow-clear-->
          <!--    />-->
          <!--  </a-form-item>-->
          <!--</a-col>-->
          <!--<a-col :span="8">-->
          <!--  <a-form-item :label="t('main.rt.国家')" :name="['countryName']">-->
          <!--    <a-select-->
          <!--      v-model:value="selectedCountryCode"-->
          <!--      :options="countryOptions"-->
          <!--      :disabled="disabled || !countryOptions.length"-->
          <!--      :placeholder="t('main.index.请选择')"-->
          <!--      show-search-->
          <!--      option-filter-prop="label"-->
          <!--      allow-clear-->
          <!--    />-->
          <!--  </a-form-item>-->
          <!--</a-col>-->
          <!--<a-col class="gutter-row" :span="8">-->
          <!--  <a-form-item :label="t('main.rt.子公司名称')" :name="['companyName']">-->
          <!--    <a-select-->
          <!--      v-model:value="selectedCompanyCode"-->
          <!--      :options="companyOptions"-->
          <!--      :disabled="disabled || !companyOptions.length"-->
          <!--      :placeholder="t('main.index.请选择')"-->
          <!--      show-search-->
          <!--      option-filter-prop="label"-->
          <!--      allow-clear-->
          <!--    />-->
          <!--  </a-form-item>-->
          <!--</a-col>-->

          <!--<a-col class="gutter-row" :span="8">-->
          <!--  <a-form-item :label="t('main.rt.作战单元')" :name="['unitName']">-->
          <!--    <a-select-->
          <!--      v-model:value="selectedUnitCode"-->
          <!--      :options="unitOptions"-->
          <!--      :disabled="disabled || !unitOptions.length"-->
          <!--      :placeholder="t('main.index.请选择')"-->
          <!--      show-search-->
          <!--      option-filter-prop="label"-->
          <!--      allow-clear-->
          <!--    />-->
          <!--  </a-form-item>-->
          <!--</a-col>-->
          <CsFormItem
            check
            :span="3"
            :label="t('main.rt.业务领域')"
            prop="businessDomain"
            v-model="stepData.businessDomain"
            form-type="select"
            code="business_domain"
            required
            :disabled-item="disabled"
            @change="changeBusinessDomain"
          />
          <a-col class="gutter-row" :span="8">
            <a-form-item
              :label="t('main.rt.流程名称')"
              :name="['processName']"
              :rules="[{ required: true, message: t('main.rt.流程名称') + t('sys.form.不能为空'), trigger: 'change' }]"
            >
              <a-tree-select
                v-model:value="processNodeValue"
                :placeholder="t('main.index.请选择')"
                :disabled="disabled || !stepData.businessDomain"
                :tree-data="treeData"
                :field-names="{ label: 'name', value: 'id', children: 'children' }"
                tree-node-filter-prop="name"
                allow-clear
                show-search
                style="width: 100%"
                :dropdown-style="{ maxHeight: '400px', overflow: 'auto' }"
                @change="handleProcessNodeChange"
              />
            </a-form-item>
          </a-col>
          <CsFormItem
            :span="3"
            :label="t('main.rt.内控矩阵分类')"
            prop="processMatrixId"
            v-model="stepData.processMatrixId"
            form-type="select"
            :options="processMatrixOptions"
            :disabled-item="disabled"
          />
          <a-col class="gutter-row" :span="8">
            <a-form-item
              :label="t('main.rt.流程OWNER')"
              :name="['processOwner']"
              :rules="[{ required: true, message: t('sys.form.请选择'), trigger: 'change' }]"
              required
            >
              <a-input :value="stepData.processOwner_dictText" readonly :placeholder="t('main.index.请选择')" :disabled="true" />
            </a-form-item>
          </a-col>
          <CsFormItem
            :span="3"
            :label="t('main.rt.缺陷类型')"
            prop="flawType"
            v-model="stepData.flawType"
            form-type="select"
            code="defect_type"
            required
            :disabled-item="disabled"
          />
          <CsFormItem
            :span="3"
            :label="t('main.rt.缺陷等级')"
            prop="flawLevel"
            v-model="stepData.flawLevel"
            form-type="select"
            code="defect_level"
            required
            :disabled-item="disabled"
          />
          <!-- 替换原来的 CsFormItem 组件 -->
          <a-col class="gutter-row" :span="8">
            <a-form-item :label="t('main.rt.是否影响财报内控')">
              <a-radio-group
                v-model:value="stepData.affectFinancialReport"
                :disabled="disabled"
                @change="handleAffectFinancialReportChange"
                @blur="validateField('affectFinancialReport')"
              >
                <a-radio :value="1">{{ t('main.index.是') }}</a-radio>
                <a-radio :value="2">{{ t('main.index.否') }}</a-radio>
              </a-radio-group>
              <div v-if="fieldErrors.affectFinancialReport" class="error-text">{{ fieldErrors.affectFinancialReport }}</div>
            </a-form-item>
          </a-col>
          <CsFormItem
            v-if="stepData.affectFinancialReport === 1"
            :span="3"
            :label="t('main.rt.财报科目')"
            prop="financialSubject"
            v-model="stepData.financialSubject"
            form-type="input"
            :disabled-item="disabled"
          />
          <CsFormItem
            :span="3"
            :label="t('main.rt.期望关闭日期')"
            prop="expectCloseTime"
            v-model="stepData.expectCloseTime"
            form-type="datePicker"
            required
            :disabled-item="disabled"
          />
          <CsFormItem
            :span="3"
            :label="t('main.rt.缺陷来源')"
            prop="flawSource"
            v-model="flawSourceValue"
            code="defect_source"
            form-type="select"
            required
            :disabled-item="true"
          />
          <CsFormItem
            :span="3"
            :label="t('main.rt.整改状态')"
            prop="state"
            v-model="stepData.state"
            form-type="select"
            :options="stateOptions"
            disabled-item
          />
          <CsFormItem
            :span="1"
            :label="t('main.rt.缺陷描述')"
            prop="flawDescribe"
            v-model="stepData.flawDescribe"
            form-type="textarea"
            required
            :disabled-item="disabled"
            :maxlength="2000"
          />
        </a-row>
      </CsCard>
      <CsCard :title="t('main.rt.控制点信息')" class="mt-[16px]">
        <div class="batch-delete-button" v-if="!disabled">
          <a-button type="primary" danger @click="handleBatchDelete">{{ t('sys.btn.批量删除') }}</a-button>
        </div>
        <CsTable
          ref="csTableRef"
          v-model:selected-row-keys="selectedKeys"
          row-key="controlPointCode"
          :columns="controlPointColumns"
          :showIndexColumn="false"
          :data-source="controlPointsList"
          :scroll-x="1500"
          :page-size="10"
          :show-selection="!disabled"
        >
          <template #bodyCell="{ column, index, record }">
            <div v-if="column.key === 'index'">{{ (pagination.current - 1) * pagination.pageSize + index + 1 }}</div>
            <template v-if="column.key === 'controlPointCode'">
              <Tooltip :title="record.controlPointCode">
                <a @click="handleControlPointClick(record.kcpMaintenanceId)">{{ record.controlPointCode }}</a>
              </Tooltip>
            </template>
            <template v-if="column.key === 'operation'">
              <a-button v-if="!disabled" size="small" type="link" @click.stop="del(record, index)">{{ t('sys.btn.删除') }}</a-button>
            </template>
          </template>
        </CsTable>
      </CsCard>

      <RtUploadFile :title="t('main.rt.附件信息')" v-model="stepData.baseFiles" :disabled="disabled" stage="整改发起" />
      <OperationRecords :operation-records="stepData.operationRecords ?? []" />
    </a-form>
  </div>
</template>

<script lang="ts" setup>
  /* eslint-disable max-lines */
  import CsTable from '@/components/CsTable/index.vue';
  import CascaderMainBody from '@/views/components/mainBody/Cascader.mainBody.vue';
  import { computed, onBeforeUnmount, onMounted, provide, ref, reactive, watch, nextTick, inject, h } from 'vue';
  import CsCard from '@/components/CsCard/index.vue';
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import { useStepForm } from './useStepForm';
  import { useI18n } from '@/hooks/web/useI18n';
  import RtUploadFile from '@/views/rt/management/components/RtUploadFile.vue';
  import OperationRecords from '@/views/rt/management/components/OperationRecords.vue';
  import { BasicTable } from '@/components/Table';
  import type { BasicColumn, TableRowSelection } from '@/components/Table';
  import { useRoute, useRouter } from 'vue-router';
  import { message } from 'ant-design-vue';
  import { getTree } from '@/views/basic/kcp/api';
  import { rtStepInjectionKey } from './context';
  import { getFileList, getControlPointList } from '@/views/rt/management/api';
  import { getTextFromDict } from '@/utils/dict';
  import { previewApi } from '@/views/basic/documentRepository/api';
  import { preview } from '@/utils/file/preview';
  import microConfirm from '@/utils/microConfirm';

  const { t } = useI18n();
  const route = useRoute();
  const router = useRouter();
  const pageType = route.params.type as string;
  const csTableRef = ref<InstanceType<typeof CsTable> | null>(null);

  interface OperationRecord {
    id: number;
    stage: string;
    createName: string; // 创建人-直接存名字
    sysOrgCodeName: string; // 所属部门
    operationType: string; // 操作
    createTime: string; // 创建日期
  }

  interface AttachmentRecord {
    key?: string | number;
    attachmentId: string;
    attachmentName: string;
    createBy?: string;
    createTime?: string;
    uploadDepartment?: string;
    uploadDepartmentDictText?: string;
    stage?: string; // 阶段标识
  }

  interface ControlPointRecord {
    controlPointCode: string;
    controlPointName: string;
    isKeyControlPoint: number;
    affectFinancialReport?: number; // 是否影响财报内控
    controlDoc: string; // 控制文档（从 fileUploadList 提取的文档名称）
    internalControlDesc: string; // 内控测试文档说明
    testScenario: string; // 测试场景
    controlActivities: string; // 关键控制活动
    internalTestProcedure: string; // 内控测试程序
  }

  interface InitiateStepForm {
    coding: string;
    name: string;
    regionName: string;
    countryName: string;
    companyName: string;
    unitName: string;
    processOwner: string;
    businessDomain: string;
    processName: string;
    flawType: string;
    flawLevel: string;
    expectCloseTime: string;
    flawSource: number;
    processMatrixId: string;
    state: number;
    affectFinancialReport: number;
    financialSubject: string;
    flawDescribe: string;
    baseFiles: AttachmentRecord[];
    controlPointsList: ControlPointRecord[];
    operationRecords: OperationRecord[];
  }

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

  interface SelectOption {
    label: string;
    value: string;
  }

  // 获取 context（必须在定义 computed 之前）
  const context = inject(rtStepInjectionKey);

  // 从 context 获取组织树数据
  const orgTree = computed(() => context?.orgTreeRef?.value || []);
  const orgNodeMap = computed(() => context?.orgNodeMapRef?.value || new Map<string, RegOrgNode>());
  const regionOptions = ref<SelectOption[]>([]);
  const countryOptions = ref<SelectOption[]>([]);
  const companyOptions = ref<SelectOption[]>([]);
  const unitOptions = ref<SelectOption[]>([]);
  const selectedRegionCode = ref<string>();
  const selectedCountryCode = ref<string>();
  const selectedCompanyCode = ref<string>();
  const selectedUnitCode = ref<string>();
  const selectedRegionNode = ref<RegOrgNode | null>(null);
  const selectedCountryNode = ref<RegOrgNode | null>(null);
  const selectedCompanyNode = ref<RegOrgNode | null>(null);
  const isRestoringSelections = ref(false);
  const selectedKeys = ref<string[]>([]);

  const cascaderModelValue = computed(() => {
    const values = [selectedRegionCode.value, selectedCountryCode.value, selectedCompanyCode.value, selectedUnitCode.value].filter(Boolean);
    const lastValue = values[values.length - 1];
    return lastValue;
  });

  const mapNodesToOptions = (nodes: RegOrgNode[] = []) =>
    nodes.map((node) => ({
      label: node.title,
      value: node.unitCode,
    }));

  // 构建组织节点映射表和区域选项
  const buildOrgNodeMap = () => {
    const nodes = orgTree.value;
    if (!nodes || nodes.length === 0) {
      regionOptions.value = [];
      return;
    }
    regionOptions.value = mapNodesToOptions(nodes.filter((item) => item.type === 1));
  };

  const getNodeByUnitCode = (unitCode?: string | null): RegOrgNode | null => {
    if (!unitCode) return null;
    return orgNodeMap.value.get(unitCode) ?? null;
  };

  const syncSelectionsFromStepData = () => {
    // 检查 stepData 是否已初始化
    if (!stepData || !stepData.value) return;
    if (!orgTree.value.length) return;
    isRestoringSelections.value = true;
    const regionNode = getNodeByUnitCode(stepData.value.regionName);
    selectedRegionCode.value = regionNode?.unitCode;
    const countryNode = getNodeByUnitCode(stepData.value.countryName);
    selectedCountryCode.value = countryNode?.unitCode;
    const companyNode = getNodeByUnitCode(stepData.value.companyName);
    selectedCompanyCode.value = companyNode?.unitCode;
    const unitNode = getNodeByUnitCode(stepData.value.unitName);
    selectedUnitCode.value = unitNode?.unitCode;
    nextTick(() => {
      isRestoringSelections.value = false;
    });
  };
  const resyncSelectionsIfReady = () => {
    if (!orgTree.value.length) return;
    buildOrgNodeMap();
    syncSelectionsFromStepData();
  };

  watch(
    () => selectedRegionCode.value,
    (unitCode, oldVal) => {
      const node = unitCode ? (orgNodeMap.value.get(unitCode) ?? null) : null;
      selectedRegionNode.value = node;
      stepData.value.regionName = node?.unitCode || '';
      const children = node?.children?.filter((item) => item.type === 2) ?? [];
      countryOptions.value = mapNodesToOptions(children);
      if (!isRestoringSelections.value) {
        selectedCountryCode.value = undefined;
        selectedCompanyCode.value = undefined;
        selectedUnitCode.value = undefined;
        stepData.value.countryName = '';
        stepData.value.companyName = '';
        stepData.value.unitName = '';
      } else if (selectedCountryCode.value && !children.some((child) => child.unitCode === selectedCountryCode.value)) {
        selectedCountryCode.value = undefined;
      }
      processOwnerParams.value.region = selectedRegionNode.value?.unitCode || '';
      clearValidate(['regionName']);
      if (pageType === 'add' || oldVal) {
        checkAndLoadProcessOwner();
      }
    }
  );

  watch(
    () => selectedCountryCode.value,
    (unitCode) => {
      const node = unitCode ? (orgNodeMap.value.get(unitCode) ?? null) : null;
      selectedCountryNode.value = node;
      stepData.value.countryName = node?.unitCode || '';
      const children = node?.children?.filter((item) => item.type === 3) ?? [];
      companyOptions.value = mapNodesToOptions(children);
      if (!isRestoringSelections.value) {
        selectedCompanyCode.value = undefined;
        selectedUnitCode.value = undefined;
        stepData.value.companyName = '';
        stepData.value.unitName = '';
      } else if (selectedCompanyCode.value && !children.some((child) => child.unitCode === selectedCompanyCode.value)) {
        selectedCompanyCode.value = undefined;
      }
      clearValidate(['countryName']);
    }
  );

  watch(
    () => selectedCompanyCode.value,
    (unitCode) => {
      const node = unitCode ? (orgNodeMap.value.get(unitCode) ?? null) : null;
      selectedCompanyNode.value = node;
      stepData.value.companyName = node?.unitCode || '';
      const children = node?.children?.filter((item) => item.type === 4) ?? [];
      unitOptions.value = mapNodesToOptions(children);
      if (!isRestoringSelections.value) {
        selectedUnitCode.value = undefined;
        stepData.value.unitName = '';
      } else if (selectedUnitCode.value && !children.some((child) => child.unitCode === selectedUnitCode.value)) {
        selectedUnitCode.value = undefined;
      }
      clearValidate(['companyName']);
    }
  );

  watch(
    () => selectedUnitCode.value,
    (unitCode) => {
      const node = unitCode ? (orgNodeMap.value.get(unitCode) ?? null) : null;
      stepData.value.unitName = node?.unitCode || '';
      if (!unitCode) {
        stepData.value.unitName = '';
      }
      clearValidate(['unitName']);
    }
  );

  // 获取内控矩阵分类数据
  const processMatrixOptions = computed(() => {
    // 通过 processMatrixListRef.value 访问响应式数据
    const list = context?.processMatrixListRef?.value;
    if (!list || !Array.isArray(list)) {
      return [];
    }
    // 根据实际返回的数据结构转换选项格式
    // processMatrixId 存储的是 id 值
    return list.map((item: any) => ({
      text: item.categoryName || '',
      value: item.id || '', // 使用 id 作为值，对应 processMatrixId
    }));
  });

  // 整改状态选项
  const stateOptions = [
    { text: t('main.rt.整改中'), value: '1' },
    { text: t('main.rt.正常完成'), value: '2' },
    { text: t('main.rt.提前完成'), value: '3' },
    { text: t('main.rt.延期完成'), value: '4' },
    { text: t('main.rt.草稿'), value: '5' },
  ];

  const { stepData, disabled, registerValidator, unregisterValidator } = useStepForm('initiate');

  // 存储用于查询流程OWNER的参数
  const processOwnerParams = ref({
    processId: '', // 流程名称的id（processName）
    region: '', // 大区/地区部name
    businessDomain: '', // 业务领域编码
  });

  // 表单引用
  const formRef = ref();

  // 清除表单校验错误
  const clearValidate = async (names?: string | string[]) => {
    await nextTick();
    if (formRef.value && formRef.value.clearValidate) {
      formRef.value.clearValidate(names);
    }
  };

  // 自动加载流程OWNER的防抖定时器
  let loadProcessOwnerTimer: ReturnType<typeof setTimeout> | null = null;

  // 表格 Key，用于强制刷新
  const tableKey = ref(0);

  // 重置表格状态（选中项、分页、全选标志）
  const resetTableState = () => {
    checkedKeys.value = [];
    isSelectAllTriggered.value = false;
    pagination.current = 1;
    // 强制刷新表格，确保分页状态与 UI 同步
    tableKey.value += 1;
  };

  /**
   * 检查并加载流程OWNER
   * 当大区/地区部、业务领域、流程名称都有值时，触发获取流程OWNER
   * 内控矩阵分类变化时也会触发检查，如果有值则作为参数传递，但不作为必需条件
   */
  const checkAndLoadProcessOwner = async () => {
    // 禁用状态（查看页面）下不触发
    if (disabled.value) {
      return;
    }
    // 初始化数据未准备好时，不触发
    if (!context?.initDataReadyRef) {
      return;
    }
    // 清除之前的定时器
    if (loadProcessOwnerTimer) {
      clearTimeout(loadProcessOwnerTimer);
    }

    // 使用防抖，延迟100ms执行，避免频繁调用
    loadProcessOwnerTimer = setTimeout(async () => {
      // 检查三个必需条件是否都有值
      const processName = stepData.value.processName;
      const businessDomain = stepData.value.businessDomain;
      const processMatrixId = stepData.value.processMatrixId; // 内控矩阵分类，可选参数

      // 从 regionName 中提取 region 参数（用于流程OWNER查询）
      const region = selectedRegionNode.value?.unitCode || stepData.value.regionName || '';

      // 如果三个必需条件不都满足，清空流程OWNER-----已经改为两个必需条件，去除大区
      // 但如果在初始化期间（接口返回数据时），不清空，因为接口可能分步返回数据
      if (!processName || !businessDomain) {
        // 只有在非初始化期间才清空，避免在接口数据加载过程中误清空
        if (!isInitializing.value) {
          stepData.value.processOwner = '';
          stepData.value.processOwner_dictText = '';
          clearValidate(['processOwner']);
        }
        return;
      }
      // 三个必需条件都满足，获取流程OWNER
      try {
        const params: any = {
          processId: processName,
          region: region,
          businessDomain: businessDomain,
          pageNo: 1,
          pageSize: 99999,
        };
        // 如果内控矩阵分类有值，添加到参数中
        if (processMatrixId) {
          params.processMatrixId = processMatrixId;
        }
        const reskzd = await getControlPointList(params);
        const res = await getFileList(params);

        // 将控制点数据赋值给控制点表格（只有在接口没有返回 controlPointsList 数据时才更新）
        // 如果接口已经返回了 controlPointsList 数据，保留它，不覆盖
        // if (!stepData.value.controlPointsList || stepData.value.controlPointsList.length === 0) {
        if (reskzd && Array.isArray(reskzd) && reskzd.length > 0) {
          // 直接使用接口返回的数据，只补充缺失的字段
          stepData.value.controlPointsList = reskzd.map((item: any) => {
            // 处理控制文档：从 fileUploadList 中提取文档名称（如果存在）
            let controlDocText = '';
            if (item.fileUploadList && Array.isArray(item.fileUploadList) && item.fileUploadList.length > 0) {
              controlDocText = item.fileUploadList
                .map((file: any) => file.name || file.fileName || '')
                .filter(Boolean)
                .join('、');
            }

            // 直接使用接口返回的数据，只补充 controlDoc 字段（如果不存在）
            return {
              ...item,
              controlDoc: controlDocText || item.controlDoc || '',
            };
          });
          // 数据重新加载后，重置表格状态
          resetTableState();
        } else {
          stepData.value.controlPointsList = [];
          // 数据清空，也需要重置状态
          resetTableState();
        }
        // }
        // 如果接口已经返回了 controlPointsList 数据，不覆盖

        if (res) {
          // 直接赋值给 processOwner
          stepData.value.processOwner = res.processOwner || '';
          stepData.value.processOwner_dictText = res.processOwner_dictText || '';
          clearValidate(['processOwner']);
        } else {
          // 如果没有数据，清空
          // 但如果在初始化期间（接口返回数据时），不清空，因为接口可能返回空值但这是有效数据
          if (!isInitializing.value) {
            stepData.value.processOwner = '';
            stepData.value.processOwner_dictText = '';
            clearValidate(['processOwner']);
          }
        }
      } catch (error) {
        message.error(t('main.rt.加载流程OWNER失败'));
        // 但如果在初始化期间（接口返回数据时），不清空，避免覆盖接口返回的数据
        if (!isInitializing.value) {
          stepData.value.processOwner = '';
          stepData.value.processOwner_dictText = '';
          clearValidate(['processOwner']);
        }
      }
    }, 100);
  };

  // 标记是否正在初始化（从接口加载数据）
  const isInitializing = ref(true);

  // 标记 watch 是否已注册（用于延迟注册）
  const watchesRegistered = ref(false);

  // 注册监听器的函数（监听流程名称、业务领域、内控矩阵分类的变化）
  // 内控矩阵分类变化时也会触发检查，但不作为必需条件
  const registerWatches = () => {
    if (watchesRegistered.value) {
      return; // 避免重复注册
    }
    watchesRegistered.value = true;

    // 监听流程名称变化，触发流程OWNER检查
    watch(
      () => stepData.value.processName,
      (newVal, oldVal) => {
        // 如果流程名称被清空，清空流程OWNER
        // 但如果在初始化期间（接口返回数据时），不清空
        // 只有当 oldVal 有值而 newVal 为空时，才认为是用户主动清空，需要清空流程OWNER
        if (!newVal) {
          if (!isInitializing.value && oldVal !== undefined && oldVal && !newVal) {
            stepData.value.processOwner = '';
            stepData.value.processOwner_dictText = '';
            clearValidate(['processOwner']);
          }
        } else {
          // 检查三个必需条件是否都满足，满足则自动加载
          checkAndLoadProcessOwner();
        }
        // 清除流程名称的表单验证错误（由 Ant Design Vue 处理）
        clearValidate(['processName']);
      }
    );

    // 监听业务领域变化，触发流程OWNER检查
    watch(
      () => stepData.value.businessDomain,
      (newVal, oldVal) => {
        // 如果业务领域被清空，清空流程OWNER
        // 但如果在初始化期间（接口返回数据时），不清空
        // 只有当 oldVal 有值而 newVal 为空时，才认为是用户主动清空，需要清空流程OWNER
        if (!newVal) {
          if (!isInitializing.value && oldVal !== undefined && oldVal && !newVal) {
            stepData.value.processOwner = '';
            stepData.value.processOwner_dictText = '';
            clearValidate(['processOwner']);
          }
        } else {
          // 检查三个必需条件是否都满足，满足则自动加载流程OWNER
          checkAndLoadProcessOwner();
        }
      }
    );

    // 监听内控矩阵分类变化，触发流程OWNER检查
    // 内控矩阵分类不是必需条件，但变化时需要重新获取流程OWNER（如果有值则作为参数传递）
    watch(
      () => stepData.value.processMatrixId,
      () => {
        // 内控矩阵分类变化时触发检查，但不影响必需条件的判断
        // checkAndLoadProcessOwner 函数会根据三个必需条件判断是否需要获取流程OWNER
        checkAndLoadProcessOwner();
      }
    );
  };

  // 字段错误信息
  const fieldErrors = reactive<Record<string, string>>({
    affectFinancialReport: '',
    financialSubject: '',
  });

  // 流程树数据
  const treeData = ref<any[]>([]);

  // 流程节点缓存（用于快速查找节点信息）
  const nodeCache = new Map<string, any>();

  // 保存之前的业务领域值，用于判断是否真的变化了
  const previousBusinessDomain = ref<string>('');

  // 流程节点显示值（processName 存储的是节点 id）
  const processNodeValue = computed({
    get: () => stepData.value.processName || undefined,
    set: (val) => {
      stepData.value.processName = val || '';
    },
  });

  // 缺陷来源显示值（字符串转数字）
  const flawSourceValue = computed({
    get: () => {
      const value = stepData.value.flawSource;
      return value !== undefined && value !== null ? String(value) : undefined;
    },
    set: (val) => {
      // 将字符串转换为数字
      if (val === undefined || val === null || val === '') {
        stepData.value.flawSource = undefined as any;
      } else {
        const numValue = Number(val);
        stepData.value.flawSource = Number.isNaN(numValue) ? (undefined as any) : numValue;
      }
    },
  });

  // 验证单个字段
  const validateField = (field: string) => {
    // if (field === 'affectFinancialReport') {
    //   if (stepData.value.affectFinancialReport === undefined || stepData.value.affectFinancialReport === null) {
    //     fieldErrors.affectFinancialReport = t('main.rt.是否影响财报内控') + t('sys.form.不能为空');
    //     return false;
    //   }
    //   fieldErrors.affectFinancialReport = '';
    //   return true;
    // }

    if (field === 'financialSubject') {
      // 当"是否影响财报内控"为"是"（值为1）时，财报科目必填
      if (stepData.value.affectFinancialReport === 1) {
        if (
          !stepData.value.financialSubject ||
          (typeof stepData.value.financialSubject === 'string' && stepData.value.financialSubject.trim() === '')
        ) {
          fieldErrors.financialSubject = t('main.rt.财报科目') + t('sys.form.不能为空');
          return false;
        }
      }
      fieldErrors.financialSubject = '';
      return true;
    }
    return true;
  };

  // 验证所有自定义字段
  const validateAllCustomFields = (): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];

    // 验证是否影响财报内控
    const affectFinancialReportValid = validateField('affectFinancialReport');
    if (!affectFinancialReportValid && fieldErrors.affectFinancialReport) {
      errors.push(fieldErrors.affectFinancialReport);
    }

    // 验证财报科目（当"是否影响财报内控"为"是"时必填）
    const financialSubjectValid = validateField('financialSubject');
    if (!financialSubjectValid && fieldErrors.financialSubject) {
      errors.push(fieldErrors.financialSubject);
    }

    return { isValid: errors.length === 0, errors };
  };

  // 清除字段错误
  const clearFieldError = (field: string) => {
    fieldErrors[field] = '';
  };

  // 处理"是否影响财报内控"变化
  const handleAffectFinancialReportChange = () => {
    clearFieldError('affectFinancialReport');
    // 如果选择"否"，清空财报科目并清除其错误
    if (stepData.value.affectFinancialReport === 2) {
      stepData.value.financialSubject = '';
      clearFieldError('financialSubject');
    } else if (stepData.value.affectFinancialReport === 1) {
      // 如果选择"是"，验证财报科目
      validateField('financialSubject');
    }
  };

  /**
   * 递归处理节点，设置缓存（所有节点都可以选择）
   */
  const processTreeNode = (node: any) => {
    if (!node) return;

    // 标记叶子节点
    const children = Array.isArray(node.children) ? node.children : [];
    node.children = children;
    node.isLeaf = children.length === 0;

    nodeCache.set(node.id, node);

    if (children.length > 0) {
      children.forEach((child: any) => processTreeNode(child));
    }
  };

  /**
   * 加载流程树根节点
   */
  const loadProcessTree = async () => {
    if (!stepData.value.businessDomain) {
      treeData.value = [];
      return;
    }

    try {
      nodeCache.clear();
      const res = await getTree({ businessDomain: stepData.value.businessDomain });
      if (res && Array.isArray(res)) {
        const processed = res.map((node) => {
          processTreeNode(node);
          return node;
        });
        treeData.value = processed;
      } else {
        treeData.value = [];
      }
    } catch (error) {
      message.error(t('main.rt.加载流程树失败'));
      treeData.value = [];
    }
  };

  /**
   * 处理流程节点选择变化
   */
  const handleProcessNodeChange = (value: string) => {
    if (!value) {
      // 清空选择
      stepData.value.processName = '';
      return;
    }

    // 从缓存中获取完整节点信息，processName 存储节点 id
    const nodeInfo = nodeCache.get(value);
    if (nodeInfo) {
      stepData.value.processName = nodeInfo.id || '';
    }
  };

  // 业务领域变更处理
  const changeBusinessDomain = () => {
    // 检查业务领域是否真的变化了
    const currentBusinessDomain = stepData.value.businessDomain;
    if (previousBusinessDomain.value === currentBusinessDomain) {
      // 如果选择的是同一个业务领域，不清空流程名称，只重新加载树数据
      // watch 会自动处理加载
      return;
    }

    // 业务领域真的变化了，清空相关字段
    // 但如果在初始化期间（接口返回数据时），不清空
    if (!isInitializing.value) {
      stepData.value.processName = '';
    }

    // 清空树数据和缓存
    treeData.value = [];
    nodeCache.clear();

    // 更新之前的业务领域值
    previousBusinessDomain.value = currentBusinessDomain;

    // 注意：不在这里调用 loadProcessTree，因为 watch 会自动调用，避免重复加载
  };

  // 检查节点是否存在于树中
  const findNodeInTree = (nodeId: string, nodes: any[]): any => {
    if (!nodeId || !nodes || nodes.length === 0) return null;

    for (const node of nodes) {
      if (node.id === nodeId) {
        return node;
      }
      if (node.children && node.children.length > 0) {
        const found = findNodeInTree(nodeId, node.children);
        if (found) return found;
      }
    }
    return null;
  };

  // 监听业务领域变化，加载流程树
  watch(
    () => stepData.value.businessDomain,
    async (newVal, oldVal) => {
      // 如果业务领域变化了，清空流程名称
      // 但如果在初始化期间（接口返回数据时），不清空
      if (!isInitializing.value && oldVal !== undefined && oldVal !== newVal) {
        // 只有在用户主动改变时才清空，且 oldVal 和 newVal 都不为空时才清空
        // 如果 oldVal 为空而 newVal 有值，说明是接口返回的数据，不清空
        if (oldVal && newVal) {
          stepData.value.processName = '';
        }
      }

      // 更新之前的业务领域值
      previousBusinessDomain.value = newVal || '';

      if (newVal) {
        // 保存当前的 processName，用于验证是否还存在
        const currentProcessName = stepData.value.processName;

        // 清空树数据和缓存
        treeData.value = [];
        nodeCache.clear();

        // 加载流程树
        await loadProcessTree();

        // 如果之前有选中的流程名称，验证它是否在新树中存在
        // 但如果在初始化期间（接口返回数据时），不清空，因为接口返回的数据应该是有效的
        if (!isInitializing.value && currentProcessName && treeData.value.length > 0) {
          const nodeExists = findNodeInTree(currentProcessName, treeData.value);
          if (!nodeExists) {
            // 如果节点不存在，清空选中值
            stepData.value.processName = '';
          }
        }
      } else {
        // 如果业务领域被清空，清空流程树和流程名称
        // 但如果在初始化期间（接口返回数据时），不清空
        treeData.value = [];
        nodeCache.clear();
        if (!isInitializing.value) {
          stepData.value.processName = '';
          stepData.value.processOwner = '';
          stepData.value.processOwner_dictText = '';
        }
      }
    },
    { immediate: true }
  );

  // // 加载控制点列表
  // const loadControlPoints = async (processMatrixId: string) => {
  //   if (!processMatrixId) {
  //     stepData.value.controlPointsList = [];
  //     console.log('============触发980行');
  //     return;
  //   }

  //   try {
  //     const res = await getControlPointList({ processMatrixId });
  //     if (res && Array.isArray(res)) {
  //       // 直接使用接口返回的数据，只补充缺失的字段
  //       stepData.value.controlPointsList = res.map((item: any) => {
  //         // 处理控制文档：从 fileUploadList 中提取文档名称（如果存在）
  //         let controlDocText = '';
  //         if (item.fileUploadList && Array.isArray(item.fileUploadList) && item.fileUploadList.length > 0) {
  //           controlDocText = item.fileUploadList
  //             .map((file: any) => file.name || file.fileName || '')
  //             .filter(Boolean)
  //             .join('、');
  //         }

  //         // 直接使用接口返回的数据，只补充 controlDoc 字段（如果不存在）
  //         return {
  //           ...item,
  //           controlDoc: controlDocText || item.controlDoc || '',
  //         };
  //       });
  //     } else {
  //       stepData.value.controlPointsList = [];
  //       console.log('============触发1006行');
  //     }
  //   } catch (error) {
  //     // message.error('加载控制点列表失败');
  //     stepData.value.controlPointsList = [];
  //     console.log('============触发1011行');
  //   }
  // };

  // // 监听内控矩阵分类变化，加载控制点列表
  // watch(
  //   () => stepData.value.processMatrixId,
  //   async (newVal, oldVal) => {
  //     // 如果接口已经返回了 controlPointsList 数据，且 processMatrixId 没有变化，不覆盖
  //     if (oldVal !== undefined && oldVal === newVal) {
  //       // 值没有变化，不处理
  //       return;
  //     }

  //     if (newVal && newVal !== '') {
  //       // 只有在接口没有返回 controlPointsList 数据时才加载
  //       // 如果接口已经返回了数据，保留它
  //       if (!stepData.value.controlPointsList || stepData.value.controlPointsList.length === 0) {
  //         await loadControlPoints(newVal);
  //       }
  //     }
  //   }
  // );

  provide('ruleFormRef', formRef);
  provide('disabled', disabled);

  const ensureDefaults = () => {
    const current = stepData.value || ({} as Partial<InitiateStepForm>);

    if (current.coding === undefined) {
      stepData.value.coding = '';
    }
    if (current.name === undefined) {
      stepData.value.name = '';
    }
    if (current.regionName === undefined) {
      stepData.value.regionName = '';
    }
    if (current.countryName === undefined) {
      stepData.value.countryName = '';
    }
    if (current.companyName === undefined) {
      stepData.value.companyName = '';
    }
    if (current.unitName === undefined) {
      stepData.value.unitName = '';
    }
    if (current.processOwner === undefined) {
      stepData.value.processOwner = '';
      stepData.value.processOwner_dictText = '';
    }
    if (current.businessDomain === undefined) {
      stepData.value.businessDomain = '';
    }
    if (current.processName === undefined) {
      stepData.value.processName = '';
    }
    if (current.flawType === undefined) {
      stepData.value.flawType = '';
    }
    if (current.flawLevel === undefined) {
      stepData.value.flawLevel = '';
    }
    if (current.expectCloseTime === undefined) {
      stepData.value.expectCloseTime = '';
    }
    if (current.flawSource === undefined) {
      // 新增页默认选中"手工新增"（值为1），编辑页保持接口返回的值
      if (pageType === 'add') {
        stepData.value.flawSource = '1';
      } else {
        stepData.value.flawSource = undefined as any;
      }
    }
    if (current.processMatrixId === undefined) {
      stepData.value.processMatrixId = '';
    }
    if (current.state === undefined) {
      stepData.value.state = 5; // 默认值：草稿
    }
    if (current.affectFinancialReport === undefined) {
      // stepData.value.affectFinancialReport = 2;
    }
    if (current.financialSubject === undefined) {
      stepData.value.financialSubject = '';
    }
    if (current.flawDescribe === undefined) {
      stepData.value.flawDescribe = '';
    }

    if (!Array.isArray(current.baseFiles)) {
      stepData.value.baseFiles = [];
    }
    // 如果 controlPointsList 不存在或不是数组，初始化为空数组
    // 但如果接口返回的数据中已经有值，保留它
    if (current.controlPointsList === undefined) {
      stepData.value.controlPointsList = [];
    } else if (!Array.isArray(current.controlPointsList)) {
      // 如果存在但不是数组，尝试转换或初始化为空数组
      stepData.value.controlPointsList = [];
    }
    if (!Array.isArray(current.operationRecords)) {
      stepData.value.operationRecords = [];
    }
  };

  ensureDefaults();

  // 监听组织树数据变化，重新构建映射表（必须在 stepData 定义之后）
  watch(
    () => orgTree.value,
    () => {
      if (!stepData || !stepData.value) return;
      buildOrgNodeMap();
      syncSelectionsFromStepData();
    },
    { immediate: false, deep: true }
  );

  onMounted(async () => {
    // 构建组织节点映射表和区域选项（从父组件传入的组织树数据）
    buildOrgNodeMap();
    // 同步选择项（从 stepData 中恢复选择）
    syncSelectionsFromStepData();
    // 如果初始化时业务领域已经有值，加载流程树
    if (stepData.value.businessDomain) {
      await loadProcessTree();
    }

    // 等待多个 tick，确保 DOM 更新完成
    await nextTick();
    await nextTick();

    // 监听父组件的数据加载完成信号
    // 当 initDataReadyRef 变为 true 时，说明 fetchStepData 已完成 1 秒，可以注册 watch 了
    if (context?.initDataReadyRef) {
      watch(
        () => context.initDataReadyRef?.value,
        (ready) => {
          if (ready && !watchesRegistered.value) {
            // 标记初始化完成
            isInitializing.value = false;
            // 注册 watch 监听器（流程名称、业务领域、内控矩阵分类）
            // 内控矩阵分类变化时也会触发检查，但不作为必需条件
            registerWatches();
            resyncSelectionsIfReady();
          } else if (ready) {
            resyncSelectionsIfReady();
          }
        },
        { immediate: true } // 立即检查一次，如果已经是 true，立即注册
      );
    } else {
      // 如果没有 initDataReadyRef（兼容旧版本），延迟 1 秒后注册
      setTimeout(() => {
        isInitializing.value = false;
        registerWatches();
        resyncSelectionsIfReady();
      }, 1000);
    }

    registerValidator?.('initiate', async () => {
      if (!formRef.value) return true;

      try {
        // 先验证 Ant Design Vue 表单字段
        await formRef.value.validate();

        // 再验证自定义字段（流程名称、是否影响财报内控）
        const { isValid, errors } = validateAllCustomFields();
        if (!isValid) {
          // 如果有自定义字段错误，抛出错误信息
          return Promise.reject(new Error(errors.join('; ')));
        }

        return true;
      } catch (error: any) {
        // 如果表单验证失败，返回错误
        if (error?.errorFields || error?.message) {
          throw error;
        }
        // 其他情况也抛出错误
        throw error;
      }
    });
  });

  onBeforeUnmount(() => {
    unregisterValidator?.('initiate');
  });

  // 跳转到 KCP 详情页
  const handleControlPointClick = (controlPointCode: string) => {
    if (!controlPointCode) return;
    router.push({
      name: 'KCPForm',
      params: { type: 'detail', id: controlPointCode },
      query: { tab: `${t('main.index.KCP管理')}-${t('main.index.查看')}` },
    });
  };

  const onPreview = async (id) => {
    const res = await previewApi(id);
    await preview(res);
  };

  // 分页配置
  const pagination = reactive({
    current: 1,
    pageSize: 10,
    pageSizeOptions: ['10', '20', '50', '100'],
    showSizeChanger: true,
    showQuickJumper: true,
    showTotal: (total) => t('component.table.total', { total }),
  });

  const handleTableChange = (pag: any) => {
    pagination.current = pag.current;
    pagination.pageSize = pag.pageSize;
  };

  // 表格选中
  const checkedKeys = ref<string[]>([]);
  // 标志位：是否正在进行全选操作
  const isSelectAllTriggered = ref(false);

  // 全选回调 - 处理当前页全选/取消
  const onSelectAll = (selected: boolean, _selectedRows: any[], _changeRows: any[]) => {
    // 1. 标记全选操作开始，拦截随后的 onSelectChange
    isSelectAllTriggered.value = true;

    const current = pagination.current || 1;
    const pageSize = pagination.pageSize || 10;
    const list = controlPointsList.value;

    // 计算当前页的数据范围
    const start = (current - 1) * pageSize;
    const end = start + pageSize;
    const currentData = list.slice(start, end);
    const currentKeys = currentData.map((item) => item.controlPointCode);

    // 基于当前 checkedKeys 计算新状态
    const set = new Set(checkedKeys.value);

    if (selected) {
      // 选中：将当前页数据添加到集合（保留其他页的选中项）
      currentKeys.forEach((key) => set.add(key));
    } else {
      // 取消选中：从集合中移除当前页数据（保留其他页的选中项）
      currentKeys.forEach((key) => set.delete(key));
    }

    // 更新选中状态
    checkedKeys.value = Array.from(set);

    // 2. 延迟重置标志位，确保拦截掉 Ant Design Table 触发的 onChange 事件
    // 因为 onChange 通常会在 onSelectAll 之后紧接着触发（并携带所有数据的选中状态）
    setTimeout(() => {
      isSelectAllTriggered.value = false;
    }, 100);
  };

  // 变更回调 - 处理普通行的选中/取消
  const onSelectChange = (selectedRowKeys: string[]) => {
    // 如果是全选操作触发的变更，直接忽略，防止覆盖我们在 onSelectAll 中计算的精确状态
    if (isSelectAllTriggered.value) {
      return;
    }
    // 正常单选/取消，直接同步状态
    checkedKeys.value = selectedRowKeys;
  };

  const rowSelection = computed<TableRowSelection>(() => ({
    type: 'checkbox',
    selectedRowKeys: checkedKeys.value,
    onChange: onSelectChange,
    onSelectAll: onSelectAll, // 仅保留 onSelectAll 处理全选逻辑
    preserveSelectedRowKeys: true,
  }));

  // 批量删除
  const handleBatchDelete = async () => {
    // if (checkedKeys.value.length === 0) {
    //   message.warning('请选择要删除的数据');
    //   return;
    // }
    // const isDel = await microConfirm.confirmDelete();
    // if (!isDel) return;
    //
    // const keys = checkedKeys.value;
    // stepData.value.controlPointsList = stepData.value.controlPointsList.filter((item) => !keys.includes(item.controlPointCode));
    //
    // // 重置选中状态和标志位，确保不影响后续操作
    // checkedKeys.value = [];
    // isSelectAllTriggered.value = false;
    //
    // // 如果删除后当前页码超出了最大页码，重置到最后一页
    // const total = stepData.value.controlPointsList.length;
    // const maxPage = Math.max(1, Math.ceil(total / pagination.pageSize));
    // if (pagination.current > maxPage) {
    //   pagination.current = maxPage;
    // }
    //
    // if (stepData.value.controlPointsList.length < 1) {
    //   stepData.value.processMatrixId = '';
    //   stepData.value.processName = '';
    //   resetTableState();
    // }

    if (selectedKeys.value.length === 0) {
      message.warning(t('main.rt.请选择要删除的数据'));
      return;
    }
    const isDel = await microConfirm.confirmDelete(t('sys.form.是否删除选中数据'));
    if (!isDel) return;
    // 正确的批量删除逻辑
    stepData.value.controlPointsList = stepData.value.controlPointsList.filter((item) => !selectedKeys.value.includes(item.controlPointCode));

    csTableRef.value.tableCurrentPage = 1;
    if (stepData.value.controlPointsList.length === 0) {
      stepData.value.processName = '';
    }
    // 清空选中项
    selectedKeys.value = [];
  };

  const controlPointColumns = computed<BasicColumn[]>(() => {
    const baseColumns: BasicColumn[] = [
      // { title: t('main.index.序号'), dataIndex: 'index', width: 60, align: 'center' },
      {
        title: t('main.rt.控制点编码'),
        dataIndex: 'controlPointCode',
        width: 200,
      },
      { title: t('main.rt.控制点名称'), dataIndex: 'controlPointName', width: 200 },
      {
        title: t('main.rt.是否关键控制点'),
        dataIndex: 'isKeyControlPoint',
        width: 140,
        align: 'center',
        customRender: ({ record }) => (Number(record.isKeyControlPoint) === 1 ? t('main.index.是') : t('main.index.否')),
      },
      { title: t('main.rt.内控测试文档说明'), dataIndex: 'internalControlDesc', width: 200 },
      {
        title: t('main.rt.测试场景'),
        dataIndex: 'testScenario',
        width: 200,
        customRender: ({ record }) => {
          if (!record.testScenario) {
            return '--';
          }
          const dictText = getTextFromDict(record.testScenario, 'kcp_test_scenario');
          return dictText || record.testScenario;
        },
      },
      { title: t('main.rt.关键控制活动'), dataIndex: 'controlActivities', width: 200 },
      { title: t('main.rt.内控测试程序'), dataIndex: 'internalTestProcedure', width: 200 },
    ];
    // 只有在非查看模式时才添加操作列
    if (!disabled.value) {
      baseColumns.push({ title: t('main.rt.操作'), key: 'operation', width: 100, fixed: 'right', align: 'center' });
    }

    return baseColumns;
  });

  const controlPointsList = computed(() => stepData.value.controlPointsList ?? []);

  const del = async (record: any, _index: number) => {
    const isDel = await microConfirm.confirmDelete();
    if (!isDel) return;

    // 使用 controlPointCode 查找索引，避免分页导致索引不一致
    const targetIndex = stepData.value.controlPointsList.findIndex((item) => item.controlPointCode === record.controlPointCode);

    if (targetIndex !== -1) {
      stepData.value.controlPointsList.splice(targetIndex, 1);
    }

    if (stepData.value.controlPointsList.length < 1) {
      stepData.value.processMatrixId = '';
      stepData.value.processName = '';
      resetTableState();
    }
  };

  defineExpose({ stepData });
</script>

<style scoped lang="less">
  .rt-step-measure {
    min-height: 320px;
  }

  .error-text {
    color: #ff4d4f;
    font-size: 12px;
    margin-top: 4px;
    line-height: 1.5;
  }

  :deep(.ant-form-item-has-error .ant-select-selector),
  :deep(.ant-form-item-has-error .ant-tree-select .ant-select-selector) {
    border-color: #ff4d4f !important;
  }

  :deep(.ant-form-item-has-error .ant-select-selector:focus),
  :deep(.ant-form-item-has-error .ant-tree-select .ant-select-selector:focus) {
    border-color: #ff4d4f !important;
    box-shadow: 0 0 0 2px rgb(255 77 79 / 20%) !important;
  }

  :deep(.unit-name-input:not(.ant-input-disabled)) {
    cursor: pointer;
  }

  :deep(.company-name-input:not(.ant-input-disabled)) {
    cursor: pointer;
  }
  .batch-delete-button {
    width: 100%;
    padding-left: 5px;
    text-align: right;
  }
</style>
