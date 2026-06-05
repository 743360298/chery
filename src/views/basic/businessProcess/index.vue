<template>
  <a-layout class="p-[16px]">
    <a-layout-content class="bg-white m-0 min-h-[280px] business-process">
      <a-row :gutter="16">
        <a-col :span="4">
          <div class="left-title-box">
            <div class="left-content p-[16px]">
              <!-- 左侧标题 -->
              <div class="left-title-box">
                <span class="left-title-text">{{ t('main.index.业务领域') }}</span>
              </div>
              <div class="left-content-list">
                <!--<a-tabs v-model:activeKey="activeKey" tab-position="left" @change="getBusinessDomain">-->
                <!--  <a-tab-pane v-for="item in businessDomainOptions" :key="item.value" :tab="item.text" />-->
                <!--</a-tabs>-->
                <div class="process-list">
                  <div
                    v-for="item in businessDomainOptions"
                    :key="item.value"
                    class="process-item"
                    :class="{ active: activeKey === item.value }"
                    @click="getBusinessDomain(item)"
                  >
                    <span class="process-item-name" :title="item.text">
                      {{ item.text }}
                    </span>
                    <!-- <span class="process-item-domain">
                      {{ getBusinessDomainName(item.businessDomain) }}
                    </span> -->
                  </div>
                </div>
              </div>
            </div>
          </div>
        </a-col>
        <a-col :span="20">
          <a-layout-content class="bg-white m-0 min-h-[280px]">
            <!--引用表格-->
            <BasicTable @register="registerTable">
              <!--插槽:table标题-->
              <template #tableTitle>
                <!--<a-button type="primary" @click="reload()">{{ t('sys.btn.刷新') }}</a-button>-->
                <a-button type="primary" @click="add">{{ t('sys.btn.新增') }}</a-button>
              </template>
              <!--操作栏-->
              <template #action="{ record }">
                <TableAction v-bind="getTableActions(record)" />
              </template>
              <!--字段回显插槽-->
              <template v-slot:bodyCell="{ column, text, record }">
                <template v-if="column.dataIndex === 'sodName'">
                  <a :title="text" @click="toDetail(record)">{{ text }}</a>
                </template>
              </template>
              <template #form-resetBefore>
                <!-- 高级查询 -->
              </template>
            </BasicTable>
            <!-- 表单区域 -->
          </a-layout-content>
        </a-col>
      </a-row>
    </a-layout-content>
  </a-layout>
  <FormModal v-model="openModal" :key="openModal" :id="editId" @confirm="handleConfirm" :disabled="disabled" />
</template>

<script lang="ts" name="BusinessProcess" setup>
  import FormModal from './FormModal.vue';
  import { onMounted, ref, onUnmounted, nextTick } from 'vue';
  import { BasicTable, TableAction } from '@/components/Table';
  import { useListPage } from '@/hooks/system/useListPage';
  import { columns } from './data';
  import { changeStatusApi, deleteOne, list } from './api';
  import { getDictItemsFromCache } from '@/utils/dict';

  import { useI18n } from '@/hooks/web/useI18n';
  import { useRouter } from 'vue-router';
  import { BusinessState } from '@/views/basic/businessProcess/enum';

  const activeKey = ref('');
  const { t } = useI18n();
  const router = useRouter();
  const businessDomainOptions = ref<any[]>([]);
  const openModal = ref(false);
  const disabled = ref(false);
  const editId = ref('');

  // 点击跳转详情
  const handleNavigateToDetail = (event: CustomEvent) => {
    const id = event.detail.id;
    router.push({ name: 'BusinessProcessForm', params: { type: 'detail', id } });
  };

  onMounted(() => {
    businessDomainOptions.value = getDictItemsFromCache('business_domain');
    if (businessDomainOptions.value && businessDomainOptions.value.length > 0) {
      activeKey.value = businessDomainOptions.value[0].value;
    }
    window.addEventListener('navigateToDetailInfoMaintenance', handleNavigateToDetail as EventListener);
  });

  onUnmounted(() => {
    window.removeEventListener('navigateToDetailInfoMaintenance', handleNavigateToDetail as EventListener);
  });

  /**
   * 递归为树形数据添加序号
   * @param data 树形数据数组
   * @param parentPath 父级路径（如 "1" 或 "1.2"）
   */
  const addSerialNumber = (data: any[], parentPath = ''): any[] => {
    return data.map((item, index) => {
      // 生成当前节点的序号路径
      const currentPath = parentPath ? `${parentPath}.${index + 1}` : `${index + 1}`;

      // 为当前节点添加 serialNumber 字段
      const newItem = {
        ...item,
        serialNumber: currentPath,
      };

      // 如果有子节点，递归处理
      if (item.children && item.children.length > 0) {
        newItem.children = addSerialNumber(item.children, currentPath);
      }

      return newItem;
    });
  };

  const listApi = async () => {
    const searchForm = {
      businessDomain: activeKey.value,
    };
    const response = await list(searchForm);

    // 如果返回的是标准格式 { success: true, result: [...] }
    if (response && response.result) {
      return {
        ...response,
        result: addSerialNumber(response.result),
      };
    }

    // 如果直接返回数组
    if (Array.isArray(response)) {
      return addSerialNumber(response);
    }

    return response;
  };

  const expandedRowKeys = ref([]);

  //注册table数据
  const { tableContext } = useListPage({
    tableProps: {
      // title: '业务流程管理',
      api: listApi,
      pagination: false,
      isTreeTable: true, // ✅ 启用树形表格
      showTableSetting: false,
      expandRowByClick: true,
      // defaultExpandAllRows: true,
      expandedRowKeys: expandedRowKeys,
      columns: [
        {
          title: t('main.index.序号'),
          dataIndex: 'serialNumber',
          width: 200,
          align: 'center',
          customRender: ({ record }) => {
            // 方案3: 显示完整层级路径（前端动态生成）
            return record.serialNumber || '-';
          },
        },
        ...columns,
      ],
      actionColumn: {
        width: 130,
        fixed: 'right',
        align: 'left',
        title: t('main.index.操作'),
      },
    },
  });

  const [registerTable, { reload }] = tableContext;

  function toDetail(record) {
    router.push({ name: 'SODForm', params: { type: 'detail', id: record.sodId }, query: { tab: `SOD-${record.sodName}` } });
  }

  /**
   * 新增
   */
  function add() {
    editId.value = '';
    openModal.value = true;
    disabled.value = false;
    // router.push({ name: 'BusinessProcessForm', params: { type: 'add' }, query: { tab: `${t('layout.menu.业务流程管理')}-${t('sys.btn.新增')}` } });
  }

  /**
   * 删除事件
   */
  async function handleDelete(record) {
    await deleteOne({ id: record.id }, handleSuccess);
    await handleSuccess();
  }

  /**
   * 状态事件
   */
  async function changeStatus(record) {
    await changeStatusApi(record.id);
    await handleSuccess();
  }

  const handleConfirm = async (data) => {
    activeKey.value = data.businessDomain;
    expandedRowKeys.value = data.treeKeys;
    await handleSuccess();
  };

  /**
   * 成功回调
   */
  const handleSuccess = async () => {
    await nextTick();
    await reload();
  };

  /**
   * 切换抽样状态（启用/禁用）
   */
  const handleToggleStatus = async (id: string | number) => {
    try {
      await changeStatus({ id });
      reload(); // 刷新列表
    } catch (error) {
      // 错误已由接口统一处理
    }
  };

  /**
   * 操作栏
   */
  function buildActionList(record) {
    const actions: any[] = [];

    actions.push({
      label: t('sys.btn.查看'),
      onClick: () => {
        editId.value = record.id;
        openModal.value = true;
        disabled.value = true;
      },
      // auth: 'cssz:subsidiary_master:edit',
    });

    if (record.status === BusinessState.ENABLED) {
      actions.push({
        label: t('sys.btn.禁用'),
        popConfirm: {
          title: t('main.index.确认禁用'),
          confirm: () => handleToggleStatus(record.id),
          placement: 'topLeft',
        },
      });
    } else {
      actions.push({
        label: t('sys.btn.启用'),
        popConfirm: {
          title: t('main.index.确认启用'),
          confirm: () => handleToggleStatus(record.id),
          placement: 'topLeft',
        },
      });
      actions.push({
        label: t('sys.btn.编辑'),
        onClick: () => {
          editId.value = record.id;
          openModal.value = true;
          disabled.value = false;
        },
        placement: 'topLeft',
      });
      actions.push({
        label: t('sys.btn.删除'),
        popConfirm: {
          title: t('main.index.确认删除'),
          confirm: () => handleDelete(record),
          placement: 'topLeft',
        },
      });
    }

    return actions;
  }

  function splitActions(actions: any[]) {
    if (actions.length <= 2) {
      return {
        actions,
        dropDownActions: [],
      };
    }
    return {
      actions: actions.slice(0, 1),
      dropDownActions: actions.slice(1),
    };
  }

  function getTableActions(record) {
    const allActions = buildActionList(record);
    return splitActions(allActions);
  }

  const getBusinessDomain = (item) => {
    activeKey.value = item.value;
    reload();
  };
</script>

<style lang="less">
  .business-process {
    .left-content {
      height: 100%;
      border-right: 1px solid #e8e8e8;
      padding: 0;
      .left-title-box {
        border-bottom: 1px solid #e8e8e8;
        height: 50px;
        line-height: 50px;
      }
      .left-title-text {
        font-size: 16px;
        font-weight: 600;
        padding: 16px;
        line-height: 30px;
      }
    }

    .left-content-list {
      height: calc(100vh - 200px);
    }

    .process-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .process-item {
      position: relative;
      padding: 10px 12px;
      cursor: pointer;
      border: 0;
      border-inline-end: 3px solid transparent;
      background-color: transparent;
      color: var(--ant-color-text);
      transition: all 0.2s ease;
    }

    .process-item:hover {
      background-color: rgba(@primary-color, 0.3);
      border-inline-end-color: @primary-color;
      color: var(--ant-color-primary);
    }

    .process-item.active {
      background-color: rgba(@primary-color, 0.3);
      border-inline-end-color: @primary-color;
      color: var(--ant-color-primary);
      font-weight: 600;
    }

    .process-item-name {
      display: block;
      font-size: 14px;
      font-weight: 500;
      color: inherit;
    }

    .process-item-domain {
      display: block;
      margin-top: 4px;
      font-size: 12px;
      color: var(--ant-color-text-secondary);
    }

    .cssz-basic-table-header__toolbar {
      display: none;
    }
    .cssz-basic-table-header__tableTitle {
      display: flex;
      justify-content: end;
    }

    .ant-tabs-nav {
      width: 100%;
    }
    th {
      text-align: center !important;
    }
  }
</style>
