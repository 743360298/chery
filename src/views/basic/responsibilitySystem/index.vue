<template>
  <a-layout class="p-[16px]">
    <a-layout-content class="bg-white m-0 min-h-[280px] responsibility-system">
      <a-row :gutter="16">
        <!-- 左侧筛选区域 -->
        <a-col :span="5">
          <div class="left-content p-[16px]">
            <!-- 左侧标题 -->
            <div class="left-title-box">
              <span class="left-title-text">{{ t('main.index.责任体系架构') }}</span>
            </div>
            <!-- 左侧内容列表 -->
            <div class="left-content-list">
              <a-tree
                :loading="treeLoading"
                :treeData="treeData"
                :selectedKeys="selectedKeys"
                :expandedKeys="expandedKeys"
                :field-names="{
                  children: 'children',
                  label: 'code',
                  value: 'key',
                }"
                :toolbar="false"
                :search="false"
                :clickRowToExpand="true"
                @select="onTreeSelect"
                @expand="onTreeExpand"
              />
            </div>
          </div>
        </a-col>

        <!-- 右侧表格区域 -->
        <a-col :span="19">
          <!--引用表格-->
          <BasicTable @register="registerTable">
            <!--插槽:table标题-->
            <template #tableTitle>
              <!--<a-button type="primary" @click="reload()">{{ t('sys.btn.刷新') }}</a-button>-->
              <a-button type="primary" preIcon="ant-design:plus-outlined" @click="add"> {{ t('sys.btn.新增') }}</a-button>
              <a-dropdown v-if="selectedRowKeys.length > 0"> </a-dropdown>
            </template>
            <!--操作栏-->
            <template #action="{ record }">
              <TableAction :actions="getTableAction(record)" />
            </template>
            <!--字段回显插槽-->
            <template v-slot:bodyCell="{ column, record, index, text }">
              <template v-if="column.dataIndex === 'regionName'">
                {{ record?.regionOrgPlatNodeOutDto?.regionName }}
              </template>
              <template v-if="column.dataIndex === 'countryName'">
                {{ record?.regionOrgPlatNodeOutDto?.countryName }}
              </template>
              <template v-if="column.dataIndex === 'companyName'">
                {{ record?.regionOrgPlatNodeOutDto?.companyName }}
              </template>
              <template v-if="column.dataIndex === 'jointName'">
                {{ record?.regionOrgPlatNodeOutDto?.brandName }}
              </template>
              <template v-if="column.dataIndex === 'commandBy'">
                {{ record?.userInfo?.realname }}
              </template>
              <template v-if="column.dataIndex === 'email'">
                {{ record?.userInfo?.email }}
              </template>
              <template v-if="column.dataIndex === 'orgCode_dictText'">
                {{ record?.userInfo?.orgCodeDictText }}
              </template>
            </template>
          </BasicTable>
        </a-col>
      </a-row>
    </a-layout-content>
  </a-layout>
</template>

<script lang="ts" name="ResponsibilitySystem" setup>
  import { nextTick, onActivated, ref, reactive, computed, getCurrentInstance, onMounted } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { useRouter } from 'vue-router';
  import { BasicTable, TableAction } from '@/components/Table';
  import { useListPage } from '@/hooks/system/useListPage';
  import { dateCountry, list, deleteOne } from './api';
  import { columns, columnsDq, columnsGj, columnsZgs, columnsZzdy } from './data';
  import { Modal, message } from 'ant-design-vue';
  import microHelper from '@/utils/microHelper';
  import { useEventBusListener } from '@/hooks/web/useEventBusListener';

  const { t } = useI18n();

  const router = useRouter();
  const treeData = ref<any[]>([]);
  const treeLoading = ref(false);
  const selectedKeys = ref<string[]>([]);
  const expandedKeys = ref<string[]>([]);
  const entity = reactive({
    area: '', // 1
    country: '', // 2
    conpany: '', // 3
    unit_dictText: '', // 4
    type: null,
    key: '',
  });

  /**
   * 操作栏
   */
  function getTableAction(record) {
    return [
      {
        label: t('sys.btn.查看'),
        onClick: () => toForm(record, 'detail'),
        // auth: 'kcp:kcp:detail',
      },
      {
        label: t('sys.btn.编辑'),
        onClick: () => toForm(record, 'edit'),
        // auth: 'kcp:kcp:detail',
      },
      // {
      //   label: t('sys.btn.删除'),
      //   onClick: () => {
      //     handleDelete(record);
      //   },
      //   // auth: 'kcp:kcp:delete',
      // },
    ];
  }

  function toForm(record, action) {
    const unit = entity;
    const baseTitle = unit.unit_dictText || unit.conpany || unit.country || unit.area;
    const actionName = action === 'detail' ? t('sys.btn.查看') : t('sys.btn.编辑');
    microHelper.forcePush({
      name: 'ResponsibilitySystemForm',
      params: { type: action, id: record.id },
      query: {
        tab: `${baseTitle}-${t('main.index.责任体系管理')}-${actionName}`,
      },
    });
  }

  /**
   * 下拉操作栏
   */
  function getDropDownAction(record) {
    const actions: any[] = [];

    actions.push({
      label: t('sys.btn.编辑'),
      onClick: () => microHelper.forcePush({ name: 'ResponsibilitySystemForm', params: { type: 'edit', id: record.id } }),
      // auth: 'kcp:kcp:edit',
    });
    actions.push({
      label: t('sys.btn.删除'),
      onClick: () => {
        handleDelete(record);
      },
      // auth: 'kcp:kcp:delete',
    });
    return actions;
  }

  const listApi = (params) => {
    if (!entity.key) return;
    const searchForm = {
      type: entity.type,
      key: entity.key,
    };
    return list(searchForm);
  };

  // 根据 entity 类型动态生成列
  const dynamicColumns = computed(() => {
    const baseColumns = [...columns];

    if (entity.type === 1) {
      return [...columnsDq, ...baseColumns];
    } else if (entity.type === 2) {
      return [...columnsGj, ...baseColumns];
    } else if (entity.type === 3) {
      return [...columnsZgs, ...baseColumns];
    }
    return [...columnsZzdy, ...baseColumns];
  });

  const { tableContext } = useListPage({
    tableProps: {
      api: listApi,
      columns: dynamicColumns,
      canResize: true,
      showTableSetting: false,
      showIndexColumn: true,
      actionColumn: {
        width: 200,
        fixed: 'right',
        title: t('layout.company.操作'),
      },
    },
  });

  const [registerTable, { reload }, { rowSelection, selectedRowKeys }] = tableContext;

  /**
   * 树节点选择事件
   */
  async function onTreeSelect(keys: string[], { selectedNodes }) {
    if (!selectedNodes || selectedNodes?.length === 0) return;
    selectedKeys.value = keys;
    const [node] = selectedNodes;
    // const parentNode = findParentNode(node.key, treeData.value);
    // console.log('父节点:', parentNode);
    // console.log(node)
    // 获取所有祖辈节点
    const ancestorNodes = findAncestorNodes(node.key, treeData.value);
    const arr = ancestorNodes && ancestorNodes.length > 0 ? [...findAncestorNodes(node.key, treeData.value), node] : [node];
    // console.log('祖辈节点:', arr);
    //
    const area = arr
      .filter((node) => node.type === 1)
      .map((val) => val.title)
      .join('-'); // 东亚大区-小华南
    const country = arr
      .filter((node) => node.type === 2)
      .map((val) => val.title)
      .join(','); // 国家
    const conpany = arr
      .filter((node) => node.type === 3)
      .map((val) => val.title)
      .join(','); // 子公司
    const unit_dictText = arr
      .filter((node) => node.type === 4)
      .map((val) => `${conpany}${val.title}`)
      .join(','); // 作战单元

    const type = node.type;
    const key = node.unitCode;

    const entityData = {
      area: area || '',
      country: country || '',
      conpany: conpany || '',
      unit_dictText: unit_dictText || '',
      type: type || '',
      key: key || '',
    };

    Object.assign(entity, entityData);

    await handleSuccess();
  }

  /**
   * 查找指定节点的所有祖先节点
   */
  function findAncestorNodes(key: string, nodes: any[], ancestors: any[] = []): any[] {
    for (const node of nodes) {
      if (node.key === key) {
        return [...ancestors]; // 返回所有祖先节点的副本
      }
      if (node.children && node.children.length > 0) {
        const found = findAncestorNodes(key, node.children, [...ancestors, node]);
        if (found.length > 0) {
          return found;
        }
      }
    }
    return [];
  }

  /**
   * 查找指定节点的父节点
   */
  function findParentNode(key: string, nodes: any[], parent: any = null): any {
    for (const node of nodes) {
      if (node.key === key) {
        return parent;
      }
      if (node.children && node.children.length > 0) {
        const found = findParentNode(key, node.children, node);
        if (found) {
          return found;
        }
      }
    }
    return null;
  }

  /**
   * 树节点展开事件
   */
  function onTreeExpand(keys: string[]) {
    expandedKeys.value = keys;
  }

  const add = () => {
    const baseTitle = entity.conpany || entity.country || entity.area;
    if (!entity.key) {
      message.info(t('main.index.请先选择左侧树节点'));
      return;
    }
    microHelper.forcePush({
      name: 'ResponsibilitySystemForm',
      params: { type: 'add' },
      query: {
        tab: `${baseTitle}-${t('main.index.责任体系管理')}-${t('main.index.新增')}`,
        entity: encodeURIComponent(JSON.stringify(entity)),
      },
    });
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
        await deleteOne({ id: record.id }, handleSuccess);
        await handleSuccess();
      },
      onCancel() {},
    });
  }

  /**
   * 成功回调
   */
  const handleSuccess = async () => {
    await nextTick();
    await reload();
  };

  const getDateCountry = async () => {
    const data = await dateCountry();
    treeLoading.value = true;
    if (data && data.length > 0) {
      treeData.value = data;
    }
    if (treeData.value.length > 0) {
      const firstItem = entity.key ? [entity] : treeData.value[0];
      selectedKeys.value = [firstItem.key];
      await onTreeSelect(selectedKeys.value, { selectedNodes: [firstItem] });
    }
    treeLoading.value = false;
  };

  // const transformTreeNode = (node) => {
  //   const transformedNode = {
  //     ...node,
  //     country_dictText: node.jointName || node.country || node.country_dictText || node.name || node.title,
  //     countryDictText: node.jointName || node.country || node.country_dictText || node.name || node.title,
  //   };
  //
  //   // 处理不同层级的子节点
  //   if (node.type === '1') {
  //     if (transformedNode.children && transformedNode.children.length > 0) {
  //       transformedNode.children = node.children.map(transformTreeNode);
  //     } else {
  //       transformedNode.children = node.countrys.map(transformTreeNode);
  //     }
  //   }
  //   if (node.type === '2' && transformedNode.companyAndUnitResults && transformedNode.companyAndUnitResults.length > 0) {
  //     transformedNode.children = node.companyAndUnitResults.map(transformTreeNode);
  //   }
  //   if (node.type === '3' && transformedNode.children && transformedNode.children.length > 0) {
  //     transformedNode.children = node.children.map(transformTreeNode);
  //   }
  //   if (node.type === '4' && transformedNode.children && transformedNode.children.length > 0) {
  //     transformedNode.children = node.children.map(transformTreeNode);
  //   }
  //
  //   if (node.companyAndUnitResults && node.companyAndUnitResults.length > 0) {
  //     transformedNode.children = node.companyAndUnitResults.map(transformTreeNode);
  //   }
  //
  //   return transformedNode;
  // };

  /**
   * 页面加载时获取树形数据
   */
  onMounted(async () => {
    await getDateCountry();
    // await reload();
  });

  useEventBusListener('reloadPage', handleSuccess);
</script>

<style lang="less">
  .responsibility-system {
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
      padding: 16px 0;
      height: calc(100vh - 200px);
      overflow-x: auto;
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
  }
</style>
