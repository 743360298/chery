<template>
  <cs-card :title="t('main.ct.关联控制点')">
    <div class="related-control">
      <a-form-item :wrapper-col="{ span: 20 }">
        <template #label><span v-if="!disabled" style="color: #f56c6c; margin-right: 5px">*</span>{{ t('main.ct.内控矩阵分类') }}</template>

        <a-tooltip :trigger="['focus']" placement="topLeft" overlay-class-name="numeric-input">
          <template v-if="kcpInfoName" #title>
            <span class="numeric-input-title">
              {{ kcpInfoName }}
            </span>
          </template>

          <div class="kcp-readonly-name">
            <a-tooltip>
              <template #title>{{ kcpInfoName }}</template>
              {{ kcpInfoName }}
            </a-tooltip>
          </div>
        </a-tooltip>
      </a-form-item>
      <div>
        <a-button v-if="selectedKeys.length > 0" type="primary" danger @click="batchDelete" style="margin-right: 10px">{{
          t('sys.btn.批量删除')
        }}</a-button>
        <a-button v-if="!disabled" type="primary" @click="add" style="margin-right: 10px">{{ t('main.ct.关联') }}</a-button>
      </div>
    </div>

    <CsTable
      v-model:selected-row-keys="selectedKeys"
      :columns="columns"
      :data-source="modelValue.kcpInfoList"
      :scroll-x="1500"
      row-key="kcpMaintenanceId"
      :show-selection="!disabled"
    >
      <template #bodyCell="{ column, index, record }">
        <template v-if="column.key === 'index'">
          {{ index + 1 }}
        </template>
        <template v-if="column.key === 'controlPointCode'">
          <a-button type="link" @click="toDetail(record)" style="padding: 0">
            <span class="ellipsis-button" :title="record.controlPointCode">{{ record.controlPointCode }}</span>
          </a-button>
        </template>
        <template v-if="column.key === 'docIdList'">
          <div style="width: 100%">
            <CsFiles
              v-if="record.inControDocList && record.inControDocList.length > 0"
              :model-value="record?.inControDocList"
              file-url="url"
              file-name="fileName"
            />
          </div>
        </template>
        <template v-if="column.key === 'operation'">
          <a-button size="small" v-if="!disabled" type="link" @click.stop="del(record, index)">{{ t('sys.btn.删除') }}</a-button>
        </template>
      </template>
    </CsTable>

    <a-form-item
      name="kcpInfoList"
      :rules="[{ required: true, message: `${t('main.ct.关联控制点')}${t('sys.form.不能为空')}`, trigger: 'change' }]"
      class="form-item-h0"
    />

    <MatrixCategoryModal
      v-model="modalVisible"
      @update:data="getDate"
      :default-selected-keys="defaultSelectedKeys"
      is-cover
      :data-length="modelValue?.kcpInfoList?.length"
    />
  </cs-card>
</template>

<script lang="ts" setup>
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import type { TableColumnsType } from 'ant-design-vue';
  import { computed, provide, ref, onMounted, nextTick } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import MatrixCategoryModal from '@/views/components/matrixCategory/Modal.vue';
  import { getDictItemsFromCache, getTextFromDict } from '@/utils/dict';
  import CsTable from '@/components/CsTable/index.vue';

  import { useRoute, useRouter } from 'vue-router';
  import { useUserStore } from '@/store/modules/user';
  import CsCard from '@/components/CsCard/index.vue';
  import CsFiles from '@/components/CsForm/CsFiles.vue';
  import { Form } from 'ant-design-vue';
  import microHelper from '@/utils/microHelper';
  import microConfirm from '@/utils/microConfirm';
  import { render } from '@/utils/common/renderUtils';
  import { kcpWrappersByMatrixIds } from '@/views/ct/plan/api';

  interface Props {
    modelValue?: object;
    disabled?: boolean;
  }
  const props = withDefaults(defineProps<Props>(), {
    disabled: false,
  });

  const route = useRoute();
  const router = useRouter();
  const ruleFormRef = ref<typeof Form>();
  const { t } = useI18n();
  const modalVisible = ref<boolean>(false);

  provide('ruleFormRef', ruleFormRef);

  const userStore = useUserStore();
  const selectedKeys = ref<string[]>([]);

  const columns: TableColumnsType = [
    // { title: t('main.ct.序号'), width: 80, dataIndex: 'index', key: 'index', fixed: 'left', align: 'center' },
    // { title: t('main.ct.内控矩阵分类'), dataIndex: '', key: '2', width: 150 },
    { title: t('main.ct.流程名称'), dataIndex: 'processName', key: '2', width: 180, resizable: true },
    { title: t('main.ct.控制点编码'), dataIndex: 'controlPointCode', key: 'controlPointCode', width: 230, resizable: true },
    { title: t('main.ct.控制点名称'), dataIndex: 'controlPointName', key: '2', width: 200, ellipsis: true, resizable: true },
    {
      title: t('main.ct.是否关键控制点'),
      dataIndex: 'isKeyControlPoint',
      key: '2',
      width: 150,
      align: 'center',
      resizable: true,
      customRender: ({ text }) => {
        return render.renderSwitch(text, getDictItemsFromCache('whether'));
      },
    },
    {
      title: t('main.ct.是否影响财报内控'),
      dataIndex: 'isImpactFinancialReport',
      key: '2',
      width: 150,
      align: 'center',
      resizable: true,
      customRender: ({ text }) => {
        return render.renderSwitch(text, getDictItemsFromCache('whether'));
      },
    },
    // { title: t('main.ct.控制文档'), dataIndex: 'docIdList', key: 'docIdList', width: 300 },
    { title: t('main.ct.内控测试文档说明'), dataIndex: 'internalControlDesc', key: '2', width: 300, ellipsis: true, resizable: true },
    {
      title: t('main.ct.测试场景'),
      dataIndex: 'testScenario',
      key: '2',
      width: 150,
      align: 'center',
      resizable: true,
      customRender: ({ text }) => {
        return render.renderSwitch(text, getDictItemsFromCache('kcp_test_scenario'));
      },
    },
    { title: t('main.ct.关键控制活动'), dataIndex: 'controlActivities', key: '2', width: 300, ellipsis: true, resizable: true },
    { title: t('main.ct.内控测试程序'), dataIndex: 'internalTestProcedure', key: '2', width: 300, ellipsis: true, resizable: true },
    ...(!props.disabled ? [{ title: t('main.ct.操作'), key: 'operation', width: 80, fixed: 'right', align: 'center', resizable: true }] : []),
  ];

  const kcpInfoName = computed(() => {
    if (props.modelValue.kcpInfoList && props.modelValue.kcpInfoList.length > 0) {
      return [...new Set(props.modelValue.kcpInfoList.map((item) => item.matrixName))].join('、');
    }
    return '';
  });

  const defaultSelectedKeys = computed(() => {
    if (props.modelValue?.kcpInfoList && props.modelValue?.kcpInfoList?.length > 0) {
      return [...new Set(props.modelValue.kcpInfoList.map((item) => item.matrixName))];
    }
    return [];
  });

  // 查看详情 禁用表单
  const isDetail = computed(() => {
    return route.params.type === 'detail';
  });
  provide(
    'disabled',
    computed(() => props.disabled || isDetail.value)
  );

  const emit = defineEmits(['update:modelValue', 'clearValidate']);

  // 关联
  const add = () => {
    modalVisible.value = true;
  };

  // 批量删除
  const batchDelete = async () => {
    const isDel = await microConfirm.confirmDelete(t('sys.form.是否删除选中数据'));
    if (!isDel) return;
    // 正确的批量删除逻辑
    props.modelValue.kcpInfoList = props.modelValue.kcpInfoList.filter((item) => !selectedKeys.value.includes(item.kcpMaintenanceId));

    // 清空选中项
    selectedKeys.value = [];
  };

  // 删除
  const del = async (record: any, index: number) => {
    const isDel = await microConfirm.confirmDelete();
    if (!isDel) return;
    const targetIndex = props.modelValue.kcpInfoList.findIndex((item) => item.kcpMaintenanceId === record.kcpMaintenanceId);
    if (targetIndex !== -1) {
      props.modelValue.kcpInfoList.splice(targetIndex, 1);
      selectedKeys.value = selectedKeys.value.filter((item) => item !== record.kcpMaintenanceId);
    }
  };

  // add
  const getDate = async (data = []) => {
    if (data && data.length === 0) {
      props.modelValue.kcpInfoList = [];
      return;
    }
    const params = data.map((item) => item.id);
    const resData = await kcpWrappersByMatrixIds(params);
    // if (props.modelValue.kcpInfoList && props.modelValue.kcpInfoList.length > 0) {
    //   const existingIds = new Set(props.modelValue.kcpInfoList.map((item) => item.controlPointCode));
    //   const uniqueRecords = resData.filter((record) => !existingIds.has(record.controlPointCode));
    //   props.modelValue.kcpInfoList = [...props.modelValue.kcpInfoList, ...uniqueRecords];
    // } else {
    //   props.modelValue.kcpInfoList = resData;
    // }
    props.modelValue.kcpInfoList = resData;
    await clearValidate('kcpInfoList');
  };

  const toDetail = async (item) => {
    microHelper.forcePush({
      name: 'KCPForm',
      params: { type: 'detail', id: item.kcpMaintenanceId },
      query: { tab: `${t('main.index.KCP管理')}-${t('main.index.查看')}` },
    });
  };

  const clearValidate = async (fieldName: string) => {
    await nextTick();
    emit('clearValidate', fieldName);
  };
</script>

<style lang="less">
  .related-control {
    display: flex;
    //align-items: center;
    justify-content: space-between;
  }

  .form-item-h0 {
    margin-bottom: 0;
  }
  .form-item-h0 .ant-form-item-control-input {
    min-height: 0 !important;
  }
  .kcp-readonly-select {
    width: 500px !important;
    background-color: #ffffff;
    //border: 1px solid #d9d9d9;
    transition: all 0.2s cubic-bezier(0.645, 0.045, 0.355, 1);
  }

  .kcp-readonly-name {
    padding: 5px 8px;
    height: 34px;
    background-color: #f7f7f7;
    border: 1px solid #d9d9d9;
    border-radius: 4px;
    cursor: no-drop;
    width: 500px !important;
    overflow: hidden; // 添加：隐藏溢出内容
    white-space: nowrap; // 添加：不换行
    text-overflow: ellipsis; // 添加：文本溢出显示省略号
  }
  .ellipsis-button {
    padding: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    display: inline-block;
    width: 200px;
    text-align: left;
  }
  .dark {
    .kcp-readonly-name {
      background: #141414;
      border: 1px solid #424242;
    }
  }
</style>
