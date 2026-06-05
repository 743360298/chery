<!-- 整改管理 -->
<template>
  <a-layout class="p-[16px]">
    <a-layout-content class="bg-white m-0 min-h-[280px] rectification-page">
      <!--引用表格-->
      <BasicTable @register="registerTable" :rowSelection="rowSelection">
        <!--插槽:table标题-->
        <template #tableTitle>
          <a-button type="primary" @click="forward" v-has="'cssz:nk_rectification_mng:deliver'"> {{ t('main.rectification.转交') }}</a-button>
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
            <a :title="text" @click="toForm(record, 'detail')">{{ text }}</a>
          </template>
          <template v-if="column.dataIndex === 'unitCode'"> {{ getOrg(record) }} </template>
        </template>
      </BasicTable>
    </a-layout-content>
  </a-layout>

  <DeliverToModal v-model="openModal" :key="openModal" :ids="selectedRowKeys" @change="reload()" />
</template>

<script lang="ts" name="RectificationManagement" setup>
  import { ref } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { useRouter } from 'vue-router';
  import { BasicTable, TableAction, ActionItem } from '@/components/Table';
  import DeliverToModal from './components/DeliverToModal.vue';
  import { useMessage } from '@/hooks/web/useMessage';
  import { useEventBusListener } from '@/hooks/web/useEventBusListener';
  import microHelper from '@/utils/microHelper';
  import { useListPage } from '@/hooks/system/useListPage';
  import { Columns, useSearchSchemas } from './data';
  import { list, deleteOne } from './api';
  import { Modal } from 'ant-design-vue';
  import { useUserStoreWithOut } from '@/store/modules/user';
  import JSelectDept from '@/components/Form/src/jeecg/components/JSelectDept.vue';

  const userStore = useUserStoreWithOut();
  const userInfo = userStore.getUserInfo;

  const { createMessage } = useMessage();
  /**
   * 国际化翻译方法
   */
  const { t } = useI18n();

  /**
   * 路由
   */
  const router = useRouter();

  const openModal = ref(false);

  const { searchSchemas } = useSearchSchemas();

  const { tableContext } = useListPage({
    tableProps: {
      api: list,
      columns: Columns,
      canResize: true,
      showIndexColumn: true,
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
        getCheckboxProps: (record) => ({
          disabled: +record.state === 5,
        }),
      },
    },
  });

  const [registerTable, { reload }, { rowSelection, selectedRowKeys }] = tableContext;

  function getTableAction(record) {
    // 提取公共条件
    const isValidState = [1, 5].includes(+record.state) && +record.type !== 3;
    const isType2 = +record.type === 2;

    // 提取用户相关条件
    const isAdmPerson = record.admPersonCharge === userInfo.username;
    const isSupervisoryPerson = record.supervisoryPerson === userInfo.username;
    const isCreator = record.createBy === userInfo.username;
    const isPersonCharge = record.personCharge === userInfo.username;

    // 定义各环节的权限规则
    const stagePermissions = {
      // 第三、五环节：确认人必须是当前登录用户
      [3]: isAdmPerson,
      [5]: isAdmPerson,
      // 第六环节：创建人必须是当前登录用户
      [6]: isCreator,
      // 第一、二、四、七环节：所有人可操作
      [1]: true,
      [2]: isPersonCharge,
      [4]: isPersonCharge,
      [7]: false,
      // 8 督办人===登录人
      [8]: isSupervisoryPerson,
    };
    return [
      {
        auth: 'cssz:nk_rectification_mng:edit',
        label: t('sys.btn.编辑'),
        // stage第三第五环节 确认人===登录人，第六 创建人===登录人
        ifShow: () => {
          // 基础条件检查
          if ((!isValidState || !isType2) && +record.type !== 3) return false;

          // 根据当前环节应用对应的权限规则
          const currentStage = +record.stage;
          return stagePermissions[currentStage] ?? false;
        },
        onClick: () => {
          toForm(record, 'edit');
        },
      },
      // {
      //   // auth: 'risk:eval:del',
      //   label: t('main.rt.延期'),
      //   onClick: () => {
      //     forward();
      //   },
      // },
      {
        auth: 'cssz:nk_rectification_mng:del',
        label: t('sys.btn.删除'),
        ifShow: +record.state === 5,
        onClick: () => {
          handleDelete(record);
        },
      },
    ] as ActionItem[];
  }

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
        await reload();
      },
      onCancel() {},
    });
  }

  const forward = () => {
    if (selectedRowKeys.value.length === 0) {
      return createMessage.warning(t('main.rectification.请选择需要转交的数据'));
    }
    openModal.value = true;
  };

  const toForm = (record, type) => {
    if (+record.type === 1) {
      microHelper.forcePush({
        name: 'RTForm',
        params: { type: 'detail', id: record.id },
        query: { tab: `${record.name}-${t('main.rt.RT管理')}-${t('sys.btn.查看')}` },
      });
      return;
    }
    // 根据状态确定路由配置
    const routeConfig =
      +record.state === 5
        ? {
            name: 'DefectLedgerForm',
            title: t('main.rectification.编辑整改问题'),
          }
        : {
            name: 'RectificationManagementForm',
            title: t('main.rectification.问题整改'),
          };

    // 统一的路由跳转
    microHelper.forcePush({
      name: routeConfig.name,
      params: { type: type, id: record.id },
      query: { tab: type === 'detail' ? t('main.rectification.查看整改') : routeConfig.title },
    });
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
