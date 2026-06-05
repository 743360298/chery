<!-- 缺陷台账 -->
<template>
  <a-layout class="p-[16px]">
    <a-layout-content class="bg-white m-0 min-h-[280px] rectification-page">
      <!--引用表格-->
      <BasicTable @register="registerTable" :rowSelection="rowSelection" @selection-change="selectionChange">
        <!--插槽:table标题-->
        <template #tableTitle>
          <a-button type="primary" preIcon="ant-design:plus-outlined" v-has="'cssz:nk_defect_ledger:add'" @click="handleStart">
            {{ t('main.rectification.发起整改') }}</a-button
          >
          <a-button type="primary" preIcon="ant-design:plus-outlined" @click="handleToForm('add')"> {{ t('sys.btn.新增') }}</a-button>
        </template>
        <template #form-unitCode="{ model, field }">
          <JSelectDept
            :rowKey="'orgCode'"
            :labelKey="'departName'"
            v-model:value="model[field]"
            :placeholder="t('main.index.请选择')"
            :multiple="false"
            :sync="false"
            :showButton="false"
            :checkStrictly="true"
            defaultIds="A10,A20"
            :disabledIds="['A10', 'A20']"
          />
        </template>
        <!--操作栏-->
        <template #action="{ record }">
          <TableAction :actions="getTableAction(record)" />
        </template>
        <!--字段回显插槽-->
        <template v-slot:bodyCell="{ column, record, text }">
          <template v-if="column.dataIndex === 'coding'">
            <a v-if="[1, 2].includes(+record.source)" :title="text" @click="handleRTToDetail(record)">{{ text }}</a>
            <a v-else-if="[5].includes(+record.source)" :title="text" @click="handleToForm('detail', record)">{{ text }}</a>
            <span v-else :title="text">{{ text }}</span>
          </template>
          <template v-if="column.dataIndex === 'unitCode'">
            {{ getOrg(record) }}
          </template>
        </template>
      </BasicTable>
    </a-layout-content>
  </a-layout>
</template>

<script lang="ts" name="DefectLedger" setup>
  import { useI18n } from '@/hooks/web/useI18n';
  import { useRouter } from 'vue-router';
  import { BasicTable, TableAction } from '@/components/Table';
  import JSelectDept from '@/components/Form/src/jeecg/components/JSelectDept.vue';
  import { getTextFromDict } from '@/utils/dict';
  import { onMounted, ref, nextTick } from 'vue';
  import { useMessage } from '@/hooks/web/useMessage';
  import { useEventBusListener } from '@/hooks/web/useEventBusListener';
  import microHelper from '@/utils/microHelper';
  import { useListPage } from '@/hooks/system/useListPage';
  import { Columns, useSearchSchemas } from './data';
  import { list, deleteOne } from './api';
  import { useUserStoreWithOut } from '@/store/modules/user';
  import { Modal } from 'ant-design-vue';

  const { createMessage } = useMessage();
  /**
   * 国际化翻译方法
   */
  const { t } = useI18n();

  const userStore = useUserStoreWithOut();

  const selectedRows = ref([]);

  const { searchSchemas } = useSearchSchemas();

  /**
   * 路由
   */
  const router = useRouter();

  const formState = ref({
    unitCode: '',
  });

  const getList = (record) => {
    const params = { ...record };

    // 创建时间-搜索（后端要求拆开两个字段传）
    if (record.createTime) {
      const [createTimeStart, createTimeEnd] = record.createTime.split(',');
      params.createTimeStart = createTimeStart;
      params.createTimeEnd = createTimeEnd;
    }

    delete params.createTime;
    return list(params);
  };

  const { tableContext } = useListPage({
    tableProps: {
      api: getList,
      columns: Columns,
      canResize: true,
      showIndexColumn: true,
      showActionColumn: true,
      // 常规查询条件
      formConfig: {
        schemas: searchSchemas, // 传入搜索表单配置
        labelWidth: 120, // 可选：标签宽度（统一设置的搜索栏标签宽度，如果某个字段需要单独设置，可以在字段配置中设置labelWidth）
        autoAdvancedCol: 2, // 超过1个字段就显示展开/收起按钮（默认是3）
      },
      actionColumn: {
        width: 120,
        fixed: 'right',
        title: t('layout.company.操作'),
      },
      rowSelection: {
        type: 'checkbox',
        // hideSelectAll: true,
        getCheckboxProps: (record) => ({
          // 等于当前登录人 && 同类型source && 同责任人 && 只能选风险-审计/手工
          disabled:
            (![3].includes(+record.source) && +record.state !== 5) ||
            (![5].includes(+record.source) && +record.state !== 5) ||
            (selectedRows.value.length > 0 &&
              record.personCharge !== selectedRows.value[0].personCharge &&
              +record.source !== selectedRows.value[0].source),
          // && selectedRows.value.length > 0 && record.source !== selectedRows.value[0].source && record.personCharge !== selectedRows.value[0].personCharge,
        }),
      },
    },
  });

  /**
   * 操作栏
   */
  function getTableAction(record) {
    const actions: any[] = [];
    if (+record.source === 5 && +record.state === 6) {
      actions.push({
        label: t('sys.btn.编辑'),
        onClick: () => handleToForm('edit', record),
      });
    }
    if (+record.source === 5 && +record.state === 6) {
      actions.push({
        label: t('sys.btn.删除'),
        onClick: () => handleDelete(record),
      });
    }

    return actions;
  }

  const [registerTable, { reload }, { rowSelection, selectedRowKeys }] = tableContext;

  // 发起整改
  const handleStart = () => {
    if (selectedRows.value.length === 0) {
      return createMessage.warning(t('main.rectification.请选择需要整改的数据'));
    }

    // const personChargeOrg = selectedRows.value
    //   .map((item) => {
    //     return getOrg(item);
    //   })
    //   .join(',');
    const entity = {
      issueIds: selectedRows.value.map((item) => {
        return {
          id: item.id,
          unitCode: item.unitCode,
          type: item.source,
        };
      }),
      // personCharge: selectedRows.value[0].personCharge, // todo del
      // personCharge_dictText: selectedRows.value[0].personCharge_dictText, // todo del
      // personChargeOrg: personChargeOrg, // todo del
    };
    microHelper.forcePush({
      name: 'DefectLedgerForm',
      params: { type: 'add' },
      query: {
        tab: `${t('main.rectification.发起整改')}`,
        sourceType: selectedRows.value[0]?.source,
        entity: encodeURIComponent(JSON.stringify(entity)),
      },
    });

    selectedRows.value = [];
    selectedRowKeys.value = [];
  };

  /**
   * 删除事件
   */
  async function handleDelete(record) {
    const title = t('main.index.提示');
    const content = t('main.index.是否确认删除');
    Modal.confirm({
      title: title,
      content: content,
      okType: 'primary',
      async onOk() {
        await deleteOne({ id: record.id });
        await nextTick();
        await reload();
      },
      onCancel() {},
    });
  }

  // 添加缺陷
  const handleToForm = (type = 'detail', record) => {
    const tab =
      type === 'detail'
        ? `${t('main.rectification.缺陷详情')}`
        : type === 'edit'
          ? `${t('main.rectification.编辑缺陷')}`
          : `${t('main.rectification.添加缺陷')}`;
    microHelper.forcePush({
      name: 'DefectLedgerAddForm',
      params: { type: type, id: record?.id },
      query: { tab: tab },
    });
  };

  // 点击缺陷编码跳转详情
  const handleRTToDetail = async (record: any) => {
    if (+record.source === 2) {
      const url = `/app/audit/audit-mgmt/issue-rectification-log/detail/${record.id}?tab=${encodeURIComponent(t('main.rectification.审计整改问题-详情'))}`;
      await microHelper.mainPush(url);
      return;
    }

    await microHelper.forcePush({
      name: 'RTForm',
      params: { type: 'detail', id: record.id },
      query: { tab: `${record.name}-${t('main.rt.RT管理')}-${t('sys.btn.查看')}` },
    });
  };

  const toDetail = (record) => {
    microHelper.forcePush({
      name: 'DefectLedgerForm',
      params: { type: 'detail', id: record.id },
      query: { tab: `${t('main.rectification.查看整改')}` },
    });
  };

  const selectionChange = (data) => {
    const rows = data.rows;
    if (rows.length > 0) {
      const firstType = rows[0];
      const filteredRows = rows.filter((row) => row.source === firstType.source && row.personCharge === firstType.personCharge);
      selectedRowKeys.value = filteredRows.map((row) => row.id);
      selectedRows.value = filteredRows;
    } else {
      selectedRows.value = [];
      selectedRowKeys.value = [];
    }
  };

  const getOrg = (record) => {
    if (record.unit && record.unit.length > 0) {
      return record.unit.join('、');
    }
    // const lengthToPropertyMap = {
    //   4: 'regionName',
    //   8: 'countryName',
    //   12: 'companyName',
    //   16: 'unitName',
    // };
    //
    // // 兼容多种情况：数组、字符串切割、单个值
    // let unitCodes = [];
    //
    // if (Array.isArray(record.unitCode)) {
    //   // 已经是数组
    //   unitCodes = record.unitCode;
    // } else if (typeof record.unitCode === 'string') {
    //   // 字符串情况，按常见分隔符切割
    //   unitCodes = record.unitCode
    //     .split(/[,\uff0c\u3001;]/) // 支持英文逗号、中文逗号、顿号、分号
    //     .map((code) => code.trim())
    //     .filter((code) => code.length > 0); // 过滤空字符串
    // } else if (record.unitCode) {
    //   // 单个值
    //   unitCodes = record?.unitCode || [];
    // }
    //
    // // 获取对应的组织名称
    // const orgNames = unitCodes
    //   .map((unitCode) => {
    //     if (!unitCode) return '';
    //
    //     const unitCodeLength = unitCode.length;
    //     const propertyName = lengthToPropertyMap[unitCodeLength];
    //
    //     // 查找匹配的 unit 对象
    //     const matchingUnit = record.unit?.find((u) => u.unitCode === unitCode);
    //     return matchingUnit?.[propertyName] || '';
    //   })
    //   .filter((name) => name); // 过滤掉空值
    //
    // // 返回去重后的组织名称，用逗号连接
    // return [...new Set(orgNames)].join(', ');
  };

  useEventBusListener('reloadPage', reload);
</script>
