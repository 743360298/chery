<template>
  <a-modal
    v-model:open="modalVisible"
    :title="t('main.index.请选择测试人员')"
    width="1250px"
    wrap-class-name="tester-info-modal"
    @cancel="cancel"
    @ok="handleOk"
    :mask-closable="false"
  >
    <div style="padding: 20px 20px 0">
      <a-spin :spinning="loading">
        <a-form :model="formState" name="basic" :label-col="{ span: 8 }" :wrapper-col="{ span: 16 }" autocomplete="off">
          <a-row :gutter="24">
            <a-col :span="7">
              <a-form-item :label="t('main.ct.大区地区部')" name="regionUnitCode">
                <a-select v-model:value="formState.regionUnitCode" :options="regionOptions" allowClear />
              </a-form-item>
            </a-col>
            <a-col :span="7">
              <a-form-item :label="t('main.ct.国家')" name="countryUnitCode">
                <a-select v-model:value="formState.countryUnitCode" :options="countryOptions" allowClear />
              </a-form-item>
            </a-col>
            <!-- 展开/收起区域 -->
            <template v-if="advancedSearchVisible" :gutter="24">
              <a-col :span="7">
                <a-form-item :label="t('main.ct.子公司')" name="cmpUnitCode">
                  <a-select v-model:value="formState.cmpUnitCode" :options="companyOptions" allowClear />
                </a-form-item>
              </a-col>
              <a-col :span="7">
                <a-form-item :label="t('main.ct.作战单元')" name="brandDicId">
                  <a-select v-model:value="formState.brandDicId" :options="brandOptions" allowClear />
                </a-form-item>
              </a-col>
            </template>

            <a-col :span="7" offset="1">
              <a-button type="primary" @click="search(formState)">{{ t('sys.btn.查询') }}</a-button>
              <a-button style="margin-left: 10px" @click="resetFormState()">{{ t('sys.btn.重置') }}</a-button>
              <a-button type="link" @click="advancedSearchVisible = !advancedSearchVisible">
                {{ advancedSearchVisible ? t('sys.btn.收起') : t('sys.btn.展开') }}
                <DownOutlined v-if="!advancedSearchVisible" />
                <UpOutlined v-else />
              </a-button>
            </a-col>
          </a-row>
        </a-form>

        <BasicTable @register="registerTable" :rowSelection="rowSelection" @row-dbClick="rowDbClick">
          <template v-slot:bodyCell="{ column, record }">
            <template v-if="column.dataIndex === 'tester'">
              {{ record?.responsibilities?.userInfo?.realname }}
            </template>
            <template v-if="column.dataIndex === 'testerDep'">
              {{ record?.responsibilities?.userInfo?.orgCodeDictText }}
            </template>
          </template>
        </BasicTable>
      </a-spin>
    </div>
  </a-modal>
</template>

<script lang="ts" setup>
  import { defineProps, withDefaults, ref, computed, watch, nextTick, onMounted, reactive } from 'vue';
  import { useListPage } from '@/hooks/system/useListPage';
  import { useI18n } from '@/hooks/web/useI18n';
  import { testerInfoSearch, flatUnits } from '@/views/ct/plan/api';
  import { testerInfoSearchFormSchema, testerInfoColumns } from '@/views/ct/plan/data';
  import { DownOutlined, UpOutlined } from '@ant-design/icons-vue';
  import { BasicTable } from '@/components/Table';
  import { cloneDeep } from 'lodash-es';

  const { t } = useI18n();

  interface Props {
    modelValue?: boolean;
    /** 是否多选 */
    multiple?: boolean;
    /** 默认选中的行key */
    defaultSelectedKeys?: string[] | string;
  }
  const props = withDefaults(defineProps<Props>(), {
    modelValue: false,
    multiple: true,
    defaultSelectedKeys: () => [],
  });

  const formState = ref({
    regionUnitCode: '',
    countryUnitCode: '',
    cmpUnitCode: '',
    brandDicId: '',
    total: 0,
    pageNo: 1,
    pageSize: 10,
  });

  /** 重置表单状态 */
  const resetFormState = () => {
    formState.value = {
      regionUnitCode: '',
      countryUnitCode: '',
      cmpUnitCode: '',
      brandDicId: '',
      total: 0,
      pageNo: 1,
      pageSize: 10,
    };
  };

  const advancedSearchVisible = ref(true);

  const dataSource = ref([]);
  /** 搜索 */
  const search = async (params = {}) => {
    // loading.value = true;
    // try {
    //   const res = await flatUnits(params);
    //   dataSource.value = res.records || [];
    //   formState.value.pageNo = Number(res.current) || 1;
    //   formState.value.pageSize = Number(res.size) || 10;
    //   formState.value.total = Number(res.total) || 0;
    // } finally {
    //   loading.value = false;
    // }
  };
  const flatUnitsApi = async (p) => {
    const params = {
      ...formState.value,
      ...p,
      pageNo: p.pageNo || 1,
    };
    return await flatUnits(params);
  };

  // 创建搜索表单配置
  const testerInfoSearchFormSchemas = ref(testerInfoSearchFormSchema([], [], [], []));
  // 列表页面公共参数、方法
  const { prefixCls, tableContext } = useListPage({
    designScope: 'user-list',
    tableProps: {
      api: flatUnitsApi,
      columns: testerInfoColumns,
      rowKey: 'unitCode',
      size: 'small',
      showActionColumn: false,
      showTableSetting: false,
      // 高度控制配置
      minHeight: 100, // 表格最小高度
      maxHeight: 500, // 表格最大高度
      canResize: true, // 是否可自适应高度
      resizeHeightOffset: 0, // 自适应高度偏移量
      scroll: { y: 550 }, // 滚动配置
      rowSelection: {
        type: props.multiple ? 'checkbox' : 'radio',
        fixed: true, // 固定选择列
        preserveSelectedRowKeys: true, // 保留选中项
        // 添加默认选中配置
        selectedRowKeys: Array.isArray(props.defaultSelectedKeys) ? props.defaultSelectedKeys : [props.defaultSelectedKeys],
      },
    },
  });

  const [registerTable, { reload, updateTableDataRecord }, { rowSelection, selectedRows, selectedRowKeys }] = tableContext;

  const emit = defineEmits(['update:modelValue', 'change', 'update:user']);

  const modalVisible = computed({
    get: () => props.modelValue,
    set: (value) => {
      emit('update:modelValue', value);
    },
  });

  const cancel = () => {
    emit('change', '');
    emit('update:user', []);
    modalVisible.value = false;
  };

  const handleOk = () => {
    if (selectedRowKeys.value) {
      emit('change', cloneDeep(selectedRowKeys.value));
      emit('update:user', cloneDeep(selectedRows.value));
    }
    modalVisible.value = false;
  };

  // 处理单行选中变化
  const onSelect = (record, selected) => {
    if (selected) {
      // 避免重复添加
      if (!selectedRows.value.some((row) => row.unitCode === record.unitCode)) {
        selectedRows.value.push(record);
        // selectedRowKeys.value.push(record.unitCode);
      }
    } else {
      // 移除取消选中的行
      const delIndex = selectedRows.value.findIndex((val) => val.unitCode === record.unitCode);
      if (delIndex > -1) {
        selectedRows.value.splice(delIndex, 1);
        // selectedRowKeys.value.filter((val) => val !== record.unitCode)
      }
    }
  };

  // 处理行选择变化（批量操作）
  const onSelectChange = (newSelectedRowKeys, newSelectedRows) => {
    // 更新选中的keys
    const arr = selectedRows.value.map((item) => item.unitCode);
    if (selectedRowKeys.value.length < arr.length) {
      selectedRowKeys.value = [...new Set([...selectedRowKeys.value, ...arr])];
    } else {
      let differentItems = selectedRowKeys.value.filter((item) => !arr.includes(item));
      selectedRowKeys.value = selectedRowKeys.value.filter((item) => !differentItems.includes(item));
    }
  };

  const rowDbClick = async (data) => {
    await nextTick();
    emit('change', [data]);
    emit('update:user', [data]);
    modalVisible.value = false;
  };

  // 区域选项列表 (与data.ts中的regionUnitCode字段对应)
  const regionOptions = ref<Array<{ label: string; value: string }>>([]);
  // 国家选项列表 (与data.ts中的countryUnitCode字段对应)
  const countryOptions = ref<Array<{ label: string; value: string }>>([]);
  // 子公司选项列表 (与data.ts中的cmpUnitCode字段对应)
  const companyOptions = ref<Array<{ label: string; value: string }>>([]);
  // 作战单元选项列表 (与data.ts中的brandDicId字段对应)
  const brandOptions = ref<Array<{ label: string; value: string }>>([]);

  // 加载中状态
  const loading = ref(false);

  /**
   * 调用testerInfoSearch接口获取数据并更新表单下拉列表
   * @param params 查询参数，字段名与data.ts保持一致
   */
  const loadCascadeData = async (params = {}) => {
    try {
      loading.value = true;

      const response = await testerInfoSearch(params);

      // 检查响应格式
      if (response && typeof response === 'object') {
        const { regions, countries, companies, brands } = response;

        // 转换数据格式：label为cname，value为unitCode
        regionOptions.value = regions?.map((item) => ({ label: item.cname, value: item.unitCode })) || [];
        countryOptions.value = countries?.map((item) => ({ label: item.cname, value: item.unitCode })) || [];
        companyOptions.value = companies?.map((item) => ({ label: item.cname, value: item.unitCode })) || [];
        brandOptions.value = brands?.map((item) => ({ label: item.cname, value: item.dictId })) || [];

        // 等待DOM更新完成后再更新下拉列表选项
        await nextTick();

        return true;
      }
      return false;
    } catch (error) {
      return false;
    } finally {
      loading.value = false;
    }
  };

  // 监听modalVisible变化，当modal打开时重新加载数据
  watch(
    () => modalVisible.value,
    async (newVal) => {
      if (newVal) {
        await loadCascadeData({});
        await search();
      }
    },
    { immediate: true }
  );

  // 监听表单字段变化，实现级联筛选
  watch(
    () => formState.value,
    async (newVal) => {
      // if (!newVal.brandDicId) {
      // }
      // if (!newVal.cmpUnitCode) {
      //   formState.value.brandDicId = '';
      // }
      // if (!newVal.countryUnitCode) {
      //   formState.value.cmpUnitCode = '';
      //   formState.value.brandDicId = '';
      // }
      // if (!newVal.regionUnitCode) {
      //   formState.value.countryUnitCode = '';
      //   formState.value.cmpUnitCode = '';
      //   formState.value.brandDicId = '';
      // }

      search(newVal);
      loadCascadeData(newVal);
      await reload();
    },
    { deep: true } // 深度监听对象内部属性变化
  );

  watch(
    () => props.defaultSelectedKeys,
    (newVal) => {
      selectedRowKeys.value = newVal;
      selectedRows.value = newVal.map((item) => {
        return {
          unitCode: item,
        };
      });
    },
    { immediate: true, deep: true }
  );
</script>

<style lang="less">
  .tester-info-modal {
    .ant-modal {
      top: 50px;
    }
  }
</style>
