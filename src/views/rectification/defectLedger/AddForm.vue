<template>
  <a-layout class="defect-ledger-add-form p-[16px]">
    <a-spin :spinning="loading">
      <a-layout-content>
        <!-- 表单内容区域 -->
        <a-form ref="ruleFormRef" :model="formState" layout="vertical">
          <CsCard :title="t('main.index.基本信息')">
            <a-row :gutter="32">
              <CsFormItem :span="3" :label="t('main.rectification.申请人工号')" :model-value="formState.workNo" disabled-item />
              <CsFormItem :span="3" :label="t('main.rectification.申请人姓名')" :model-value="formState.createBy_dictText" disabled-item />
              <CsFormItem :span="3" :label="t('main.rectification.申请人所属部门')" :model-value="formState.sysOrgCode_dictText" disabled-item />

              <CsFormSelectPerson
                :span="3"
                :label="t('main.rectification.督办人')"
                v-model="formState.supervisoryPerson"
                :name="formState.supervisoryPersonName"
                :disabled="disabled"
                prop="supervisoryPerson"
                required
                @update:user="
                  (user) => {
                    (formState.supervisoryPersonName = user.realname),
                      (formState.supervisoryPerson = user.username),
                      (formState.supervisoryPersonWorkNo = user.workNo),
                      (formState.supervisoryPersonCode = user.orgCodeTxt),
                      clearValidate('supervisoryPerson');
                  }
                "
              />
              <CsFormItem :span="3" :label="t('main.rectification.督办人工号')" :model-value="formState.supervisoryPersonWorkNo" disabled-item />
              <CsFormItem :span="3" :label="t('main.rectification.督办人部门')" :model-value="formState.supervisoryPersonCode" disabled-item />

              <CsFormSelectPerson
                :span="3"
                :label="t('main.rectification.整改责任人')"
                v-model="formState.principalPersonCharge"
                :name="formState.principalPersonChargeName"
                :disabled="disabled"
                prop="principalPersonChargeName"
                required
                @update:user="
                  (user) => {
                    (formState.principalPersonChargeName = user.realname),
                      (formState.principalPersonCharge = user.username),
                      (formState.principalPersonWorkNo = user.workNo),
                      (formState.principalPersonCode = user.orgCodeTxt),
                      clearValidate('principalPersonChargeName');
                  }
                "
              />
              <CsFormItem :span="3" :label="t('main.rectification.整改责任人工号')" :model-value="formState.principalPersonWorkNo" disabled-item />
              <CsFormItem
                :span="3"
                :label="t('main.rectification.整改责任人部门')"
                :model-value="formState.principalPersonCode || formState.principalPersonCode_dictText"
                disabled-item
              />

              <CsFormSelectPerson
                :span="3"
                :label="t('main.rectification.业务方领导')"
                v-model="formState.admPersonCharge"
                :name="formState.admPersonChargeName"
                :disabled="disabled"
                prop="admPersonChargeName"
                required
                @update:user="
                  (user) => {
                    (formState.admPersonChargeName = user.realname),
                      (formState.admPersonCharge = user.username),
                      (formState.admPersonChargeWorkNo = user.workNo),
                      (formState.admPersonChargeCode = user.orgCodeTxt),
                      clearValidate('admPersonChargeName');
                  }
                "
              />
              <CsFormItem :span="3" :label="t('main.rectification.业务方领导工号')" :model-value="formState.admPersonChargeWorkNo" disabled-item />
              <CsFormItem :span="3" :label="t('main.rectification.业务方领导部门')" :model-value="formState.admPersonChargeCode" disabled-item />
            </a-row>
          </CsCard>

          <CsCard :title="t('main.rectification.缺陷信息')">
            <a-row :gutter="32" style="margin-bottom: 16px" v-if="!disabled && !id">
              <a-col :span="12" :offset="6">
                <a-button type="dashed" style="width: 100%" @click="addFlaw"><PlusOutlined />{{ t('main.rectification.添加整改进度') }}</a-button>
              </a-col>
            </a-row>
            <template v-for="(flawInfo, index) in formState.flawList">
              <CsCard :title="id ? '' : `${t('main.rectification.缺陷')} ${formState.flawList.length - index}`" :is-card="!id" show-extra>
                <template #extra>
                  <a-button
                    v-if="!disabled && !id && formState.flawList.length !== 1"
                    size="small"
                    type="primary"
                    danger
                    @click.stop="delFlawItem(index)"
                    >{{ t('sys.btn.删除') }}</a-button
                  >
                </template>

                <a-row :gutter="32">
                  <CsFormItem
                    :span="3"
                    :label="t('main.rectification.缺陷编码')"
                    :model-value="flawInfo.coding || t('main.index.系统自动生成')"
                    disabled-item
                  />
                  <CsFormItem
                    :span="3"
                    :label="t('main.rectification.缺陷名称')"
                    v-model="flawInfo.name"
                    :prop="['flawList', index, 'name']"
                    required
                  />
                  <CsFormItem
                    :span="3"
                    :label="t('main.rectification.缺陷等级')"
                    v-model="flawInfo.flawLevel"
                    form-type="select"
                    code="defect_level"
                    :prop="['flawList', index, 'flawLevel']"
                    required
                  />
                  <CsFormItem
                    :span="3"
                    :label="t('main.rectification.缺陷类型')"
                    v-model="flawInfo.flawType"
                    form-type="select"
                    code="defect_type"
                    :prop="['flawList', index, 'flawType']"
                    required
                  />
                  <CsFormItem
                    :span="3"
                    :label="t('main.rectification.业务领域')"
                    v-model="flawInfo.businessDomain"
                    form-type="select"
                    code="business_domain"
                    :prop="['flawList', index, 'businessDomain']"
                    required
                  />

                  <a-col :span="8">
                    <a-form-item
                      :label="t('main.rectification.缺陷主体')"
                      :name="['flawList', index, 'unitCode']"
                      :rules="[{ required: true, message: t('sys.form.请选择'), trigger: 'change' }]"
                    >
                      <JSelectDept
                        v-if="!disabled"
                        :rowKey="'orgCode'"
                        :labelKey="'departName'"
                        v-model:value="flawInfo.unitCode"
                        :placeholder="t('main.index.请选择')"
                        :multiple="true"
                        :showButton="false"
                        :sync="false"
                        :checkStrictly="true"
                        :disabled="disabled"
                        :maxTagCount="4"
                        defaultIds="A10,A20"
                        :disabledIds="['A10', 'A20']"
                        @change="clearValidate([['flawList', index, 'unitCode']])"
                      />
                      <template v-else v-for="item in unitNames">
                        <a-tag style="margin: 2px">{{ item }}</a-tag>
                      </template>
                    </a-form-item>
                  </a-col>

                  <BusinessProcessTree
                    :span="3"
                    check
                    :label="t('main.index.流程名称')"
                    v-model="flawInfo.processId"
                    :name="flawInfo.processName"
                    :prop="['flawList', index, 'parentId']"
                    :p-id="flawInfo.businessDomain"
                    :disabled-item="disabled"
                    @change="
                      (data) => {
                        flawInfo.processName = data.name;
                      }
                    "
                  />

                  <CsFormItem :span="3" :label="t('main.rectification.缺陷来源')" :model-value="t('main.rectification.手工')" disabled-item />
                  <CsFormItem
                    :span="1"
                    :label="t('main.rectification.缺陷描述')"
                    v-model="flawInfo.flawDescribe"
                    form-type="textarea"
                    :prop="['flawList', index, 'flawDescribe']"
                    required
                  />
                  <CsFormItem :span="1" :label="t('main.rectification.整改建议')" v-model="flawInfo.rectificationSuggestions" form-type="textarea" />

                  <a-col :span="24">
                    <RtUploadFile :title="t('main.rt.附件信息')" v-model="flawInfo.baseFiles" :disabled="disabled" stage="整改发起" />
                  </a-col>
                </a-row>
              </CsCard>
            </template>
          </CsCard>

          <!--<CsCard :title="t('main.rt.控制点信息')" class="mt-[16px]">-->
          <!--  <div class="batch-delete-button" v-if="!disabled">-->
          <!--    <a-button type="primary" danger @click="handleBatchDelete">{{ t('sys.btn.批量删除') }}</a-button>-->
          <!--  </div>-->
          <!--  <CsTable-->
          <!--    ref="csTableRef"-->
          <!--    v-model:selected-row-keys="selectedKeys"-->
          <!--    row-key="controlPointCode"-->
          <!--    :columns="controlPointColumns"-->
          <!--    :showIndexColumn="false"-->
          <!--    :data-source="formState.controlPointsList"-->
          <!--    :scroll-x="1500"-->
          <!--    :page-size="10"-->
          <!--    :show-selection="!disabled"-->
          <!--  >-->
          <!--    <template #bodyCell="{ column, index, record }">-->
          <!--      <template v-if="column.key === 'controlPointCode'">-->
          <!--        <Tooltip :title="record.controlPointCode">-->
          <!--          <a @click="handleControlPointClick(record.kcpMaintenanceId)">{{ record.controlPointCode }}</a>-->
          <!--        </Tooltip>-->
          <!--      </template>-->
          <!--      <template v-if="column.key === 'operation'">-->
          <!--        <a-button v-if="!disabled" size="small" type="link" @click.stop="del(record, index)">{{ t('sys.btn.删除') }}</a-button>-->
          <!--      </template>-->
          <!--    </template>-->
          <!--  </CsTable>-->
          <!--</CsCard>-->

          <!--<RtUploadFile v-if="id" :title="t('main.rt.附件信息')" v-model="formState.baseFiles" :disabled="disabled" stage="整改发起" />-->
        </a-form>

        <!-- 底部按钮 -->
        <div class="form-footer bg-white" style="margin-top: 24px; text-align: right">
          <template v-if="!disabled">
            <a-button type="primary" @click="handleSave(5)">{{ t('sys.btn.保存') }}</a-button>
            <a-button type="primary" @click="handleSave(1)">{{ t('sys.btn.提交') }}</a-button>
          </template>

          <a-button @click="handleClose">{{ t('sys.btn.关闭') }}</a-button>
        </div>
      </a-layout-content>
    </a-spin>
  </a-layout>
</template>

<script lang="ts" name="DefectLedgerAddForm" setup>
  import { PlusOutlined } from '@ant-design/icons-vue';
  import { ref, reactive, onMounted, nextTick, provide, computed } from 'vue';
  import CsTable from '@/components/CsTable/index.vue';
  import CsFormSelectPerson from '@/views/components/personSelect/CsFormSelectPerson.vue';
  import BusinessProcessTree from '@/views/components/businessProcess/Tree.vue';
  import RtUploadFile from '@/views/rt/management/components/RtUploadFile.vue';
  import JSelectDept from '@/components/Form/src/jeecg/components/JSelectDept.vue';
  import { useRoute } from 'vue-router';
  import type { FormInstance } from 'ant-design-vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import microHelper from '@/utils/microHelper';
  import microConfirm from '/@/utils/microConfirm';
  import { FormData } from './issueType.d';
  import { useUserStoreWithOut } from '/@/store/modules/user';
  import { useMessage } from '@/hooks/web/useMessage';
  import { Form, message } from 'ant-design-vue';
  import { saveOrSubmit, detailHandmade } from './api';
  import CsCard from '@/components/CsCard/index.vue';
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import { BasicColumn } from '@/components/Table';
  import { getTextFromDict } from '@/utils/dict';
  import { getControlPointList } from '@/views/rt/management/api';
  import dayjs from 'dayjs';

  const { t } = useI18n();
  const { createMessage } = useMessage();
  const route = useRoute();
  const formRef = ref<FormInstance>();
  provide('ruleFormRef', formRef);

  const id = route.params.id?.toString();
  const pageType = route.params.type;
  provide('pageType', pageType);
  const disabled = pageType === 'detail';
  const loading = ref(false);
  provide('loading', loading);

  const csTableRef = ref<InstanceType<typeof CsTable> | null>(null);
  const formState = reactive(new FormData());
  const userStore = useUserStoreWithOut();
  const userInfo = userStore.getUserInfo;
  const selectedKeys = ref<string[]>([]);

  const ruleFormRef = ref<typeof Form>();

  provide('ruleFormRef', ruleFormRef);

  provide(
    'disabled',
    computed(() => disabled)
  );

  const unitNames = computed<string[]>(() => formState.unitName?.split(',') ?? []);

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

  const handleSave = async (state: number) => {
    if (state === 1) {
      const valid = await validateForm();
      if (!valid) return false;

      const confirm = await microConfirm.confirmSubmission();
      if (!confirm) return;
    }
    const params = {
      ...formState,
      flawSource: 6,
      unitCode: Array.isArray(formState.unitCode) ? formState.unitCode.join(',') : formState.unitCode || '',
    };

    const res = await saveOrSubmit(params, state === 1);
    if (state === 1) {
      message.success(t('main.index.提交成功'));
      await microHelper.closeAndPush({ name: 'DefectLedger' });
    } else {
      // await microHelper.closeAndPush({ name: 'DefectLedgerAddForm', params: { id: id || res || res.id, type: 'edit' }, query: { tab: route.query.tab } });
      if (pageType === 'add') {
        await microHelper.closeAndPush({ name: 'DefectLedger' });
      }
      message.success(t('main.index.保存成功'));
    }
    await microHelper.reloadPage('DefectLedger');
    await microHelper.reloadPage('RectificationManagement');
  };

  const getEntity = async () => {
    loading.value = true;
    const res = await detailHandmade({ id });
    res.unitCode = res.unitCode && res.unitCode.length > 0 ? res.unitCode.split(',') : [];
    res.flawList = res.flawList && res.flawList.length > 0 ? res.flawList : [];
    Object.assign(formState, res);
    loading.value = false;
  };

  // 处理部门选择
  const handleDeptSelect = async (options?: any[] | null) => {
    formState.unitCode = options;
    // formState.unitCode = options && options.length > 0 ? options.map(val => val.value) : []
    // formState.unitName = options && options.length > 0 ? options.map(val => val.label) : []
    await clearValidate('unitCode');
  };

  // 跳转到 KCP 详情页
  const handleControlPointClick = (controlPointCode: string) => {
    if (!controlPointCode) return;
    microHelper.forcePush({
      name: 'KCPForm',
      params: { type: 'detail', id: controlPointCode },
      query: { tab: `${t('main.index.KCP管理')}-${t('main.index.查看')}` },
    });
  };

  const getControlPointsList = async () => {
    try {
      const params: any = {
        processId: formState.processId,
        region: '',
        businessDomain: formState.businessDomain,
        pageNo: 1,
        pageSize: 99999,
      };
      const reskzd = await getControlPointList(params);
      formState.controlPointsList = reskzd;
    } catch (error) {}
  };

  // 批量删除
  const handleBatchDelete = async () => {
    if (selectedKeys.value.length === 0) {
      message.warning(t('main.rt.请选择要删除的数据'));
      return;
    }
    const isDel = await microConfirm.confirmDelete(t('sys.form.是否删除选中数据'));
    if (!isDel) return;
    // 正确的批量删除逻辑
    formState.controlPointsList = formState.controlPointsList.filter((item) => !selectedKeys.value.includes(item.controlPointCode));

    csTableRef.value.tableCurrentPage = 1;
    if (formState.controlPointsList.length === 0) {
      formState.processName = '';
    }
    // 清空选中项
    selectedKeys.value = [];
  };

  const del = async (record: any, _index: number) => {
    const isDel = await microConfirm.confirmDelete();
    if (!isDel) return;

    // 使用 controlPointCode 查找索引，避免分页导致索引不一致
    const targetIndex = formState.controlPointsList.findIndex((item) => item.controlPointCode === record.controlPointCode);

    if (targetIndex !== -1) {
      formState.controlPointsList.splice(targetIndex, 1);
    }
  };

  const addFlaw = async () => {
    formState.flawList.unshift({
      coding: '',
      name: '',
      flawLevel: '',
      flawType: '',
      businessDomain: '',
      unitCode: '',
      processId: '',
      processName: '',
      flawDescribe: '',
      rectificationSuggestions: '',
      baseFiles: [],
    });
  };

  const delFlawItem = async (index: number) => {
    const isDel = await microConfirm.confirmDelete();
    if (!isDel) return;
    formState.flawList.splice(index, 1);
  };

  // 关闭
  const handleClose = () => {
    if (disabled) {
      microHelper.closeAndPush({ name: 'DefectLedger' });
      return;
    }
    microConfirm.confirmClose(true, { name: 'DefectLedger' });
  };

  const validateForm = async () => {
    const valid = ruleFormRef?.value?.validate();
    if (valid) {
      await scrollToFirstError();
    }
    return valid;
  };

  const scrollToFirstError = async (el?: string) => {
    await nextTick();

    await new Promise((r) => setTimeout(r, 30));

    const errorElements = document.querySelectorAll(el ?? '.ant-form-item-explain-error');
    if (errorElements.length > 0) {
      errorElements[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const clearValidate = async (fieldName?: any) => {
    await nextTick();
    await ruleFormRef.value?.clearValidate(fieldName);
  };

  onMounted(async () => {
    if (id) {
      getEntity();
    } else {
      formState.workNo = userInfo?.workNo;
      formState.createBy_dictText = userInfo?.realname;
      // formState.createBy = userInfo?.realname;
      formState.sysOrgCode = userInfo?.orgCode;
      formState.sysOrgCode_dictText = userInfo?.orgCodeDictText;
      formState.flawList = [];
      await addFlaw();
    }
  });
</script>

<style lang="less">
  .defect-ledger-add-form {
    .batch-delete-button {
      margin-bottom: 10px;
    }
  }
</style>
