<template>
  <a-modal v-model:open="modalVisible" :title="t('main.pr.选择PR检查库')" :width="modalWidth" :mask-closable="false" @cancel="handleCancel">
    <div class="choose-pr-check-library">
      <a-row :gutter="16">
        <!-- 左侧树形级联 -->
        <a-col :span="collapsed ? 1 : 5" class="left-col">
          <div class="left-content p-[16px]" :class="{ collapsed: collapsed }">
            <div class="left-title-box">
              <span class="left-title-text" v-show="!collapsed">{{ t('main.pr.业务领域流程') }}</span>
              <!-- <a-button class="collapse-btn" type="link" @click="toggleCollapse">
                <DoubleLeftOutlined v-if="!collapsed" />
                <DoubleRightOutlined v-else />
              </a-button> -->
            </div>
            <div class="left-content-list" v-show="!collapsed">
              <BasicTree
                :key="treeKey"
                :loading="treeLoading"
                :treeData="treeData"
                :selectedKeys="selectedKeys"
                :expandedKeys="expandedKeys"
                :fieldNames="{ title: 'name', key: 'id', children: 'children' }"
                :toolbar="false"
                :search="false"
                :load-data="onLoadData"
                :clickRowToExpand="true"
                @select="onTreeSelect"
                @expand="onTreeExpand"
              />
            </div>
          </div>
        </a-col>

        <!-- 右侧内容区域 -->
        <a-col :span="collapsed ? 23 : 19" class="right-col" style="padding: 10px">
          <div class="right-content">
            <BasicTable @register="registerTable" :rowSelection="rowSelection">
              <!-- 使用 columns 配置渲染单元格，表格自带 ellipsis/title 展示完整内容 -->
            </BasicTable>
          </div>
        </a-col>
      </a-row>
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <div style="text-align: right">
        <a-space>
          <a-button @click="handleCancel">{{ t('sys.btn.取消') }}</a-button>
          <a-button type="primary" @click="handleConfirm" :disabled="selectedRowKeys.length === 0">{{ t('main.basic.确认') }}</a-button>
        </a-space>
      </div>
    </template>
  </a-modal>
</template>

<script setup lang="ts">
  /* eslint-disable max-lines */
  import { ref, nextTick, onMounted, onUnmounted, computed, watch, h } from 'vue';
  import { message, Button } from 'ant-design-vue';
  import { BasicTree } from '@/components/Tree';
  import { BasicTable } from '@/components/Table';
  import type { BasicColumn, FormSchema } from '@/components/Table';
  import { getDictItemsFromCache } from '@/utils/dict';
  import { getPCheckLibraryList } from '@/views/pr/checkLibrary/api';
  import { list as treeApi } from '@/views/basic/businessProcess/api';
  import { useI18n } from '@/hooks/web/useI18n';
  import { useListPage } from '@/hooks/system/useListPage';

  interface Props {
    modelValue?: boolean;
    defaultSelectedKeys?: string[];
  }

  const props = withDefaults(defineProps<Props>(), {
    modelValue: false,
    defaultSelectedKeys: () => [],
  });

  const { t } = useI18n();
  const emit = defineEmits(['update:modelValue', 'confirm']);

  const modalVisible = computed({
    get: () => props.modelValue,
    set: (val) => emit('update:modelValue', val),
  });

  // 弹窗宽度（响应式）
  const windowWidth = ref(typeof window !== 'undefined' ? window.innerWidth : 1920);
  const modalWidth = computed(() => {
    return windowWidth.value <= 768 ? '95%' : '1500px';
  });

  // 监听窗口大小变化
  const handleResize = () => {
    if (typeof window !== 'undefined') {
      windowWidth.value = window.innerWidth;
    }
  };

  // 控制左侧区域是否收起
  const collapsed = ref(false);

  // 左侧树相关
  const treeData = ref<any[]>([]);
  const treeLoading = ref(false);
  const selectedKeys = ref<string[]>([]);
  const expandedKeys = ref<string[]>([]);
  const treeKey = ref(0);

  // 树筛选条件
  const treeFilter = ref({
    businessDomain: '',
    businessDomainId: '',
    currentId: '',
    level: 'L0',
  });

  // 表格列配置
  const columns: BasicColumn[] = [
    {
      title: t('main.basic.文件名称'),
      dataIndex: 'fileName',
      key: 'fileName',
      align: 'center',
      width: 150,
      ellipsis: true,
      customRender: ({ record }) => {
        return h(
          Button,
          {
            type: 'link',
            style: { padding: 0 },
            disabled: !getAttachmentInfo(record).attachmentId,
            onClick: () => handlePreview(record),
          },
          () => record.fileName || '-'
        );
      },
    },
    {
      title: t('main.pr.版本'),
      dataIndex: 'version',
      key: 'version',
      align: 'center',
      width: 120,
      customRender: ({ text }) => {
        if (text === undefined || text === null || text === '') {
          return '-';
        }
        const str = typeof text === 'number' ? String(text) : String(text);
        return `V${str}`;
      },
    },
    {
      title: t('main.basic.上传人'),
      dataIndex: 'createBy_dictText',
      key: 'createBy',
      align: 'center',
      width: 150,
    },
    {
      title: t('main.pr.上传人部门'),
      dataIndex: 'sysOrgCode_dictText',
      key: 'sysOrgCode',
      align: 'center',
      width: 180,
    },
    {
      title: t('main.basic.上传时间'),
      dataIndex: 'createTime',
      key: 'createTime',
      align: 'center',
      width: 150,
    },
  ];

  const getAttachmentInfo = (record: any) => {
    const files = record?.checkFiles;
    if (Array.isArray(files) && files.length > 0) {
      return {
        attachmentId: files[0].attachmentId || files[0].url || files[0].id,
        attachmentName: files[0].attachmentName || files[0].name,
      };
    }
    if (files && typeof files === 'object') {
      return {
        attachmentId: files.attachmentId || files.url || files.id,
        attachmentName: files.attachmentName || files.name,
      };
    }
    return { attachmentId: '', attachmentName: '' };
  };

  const handlePreview = async (record: any) => {
    const { attachmentId } = getAttachmentInfo(record);
    if (!attachmentId) return;
    try {
      // dynamic import works in browser bundles
      const mod = await import('@/utils/file/preview');
      const previewFn = mod?.preview;
      if (previewFn && typeof previewFn === 'function') {
        previewFn(attachmentId);
      } else {
      }
    } catch (error) {}
  };

  // 版本号处理
  const getVersionNumber = (val: any): string => {
    if (val === undefined || val === null) return '';
    const str = String(val).trim();
    if (!str) return '';
    const s = str.replace(/^v/i, '');
    const match = s.match(/^\d+(?:\.\d+)?/);
    return match ? match[0] : '';
  };

  // 搜索表单配置
  const searchFormSchemas: FormSchema[] = [
    {
      field: 'fileName',
      label: t('main.pr.文件名称'),
      component: 'Input',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.index.请输入'),
      },
    },
    {
      field: 'version',
      label: t('main.pr.版本'),
      component: 'Input',
      colProps: { span: 8 },
      helpMessage: t('main.pr.版本格式说明'),
      componentProps: {
        placeholder: t('main.index.请输入'),
      },
      rules: [
        {
          validator: async (_, value) => {
            if (!value) return Promise.resolve();
            const v = String(value).trim();
            // 允许空值，或者符合 数字 或 V+数字 的格式
            if (v && !/^(V)?\d+(\.\d+)?$/i.test(v)) {
              // 这里为了用户体验，可以尝试自动修正或仅提示
              // 之前的逻辑是提示错误，这里保持一致
              return Promise.reject(new Error(t('main.pr.请输入正确版本格式')));
            }
            return Promise.resolve();
          },
          trigger: 'change',
        },
      ],
    },
    {
      field: 'createBy',
      label: t('main.pr.上传人'),
      component: 'JSelectUser',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.index.请选择'),
        rowKey: 'username',
        labelKey: 'realname',
        multiple: false,
        isRadioSelection: true,
        showButton: false,
      },
    },
    {
      field: 'sysOrgCode',
      label: t('main.pr.上传人部门'),
      component: 'JSelectDept',
      colProps: { span: 8 },
      componentProps: {
        rowKey: 'orgCode',
        labelKey: 'departName',
        multiple: false,
        showButton: false,
        checkStrictly: true,
        placeholder: t('main.index.请选择'),
      },
    },
    {
      field: 'uploadTime',
      label: t('main.pr.上传时间'),
      component: 'RangePicker',
      colProps: { span: 8 },
      componentProps: {
        format: 'YYYY-MM-DD',
        valueFormat: 'YYYY-MM-DD',
        placeholder: [t('main.pr.开始日期'), t('main.pr.结束日期')],
        style: { width: '100%' },
      },
    },
  ];

  // 数据请求函数
  const listApi = async (params) => {
    const { uploadTime, version, ...rest } = params;

    // 处理时间范围（兼容空值或数组）
    let createTime_begin, createTime_end;
    const rawUploadTime = Array.isArray(uploadTime) ? (uploadTime.join(',') as string) : uploadTime || '';
    const timeArray = String(rawUploadTime).split(',');
    if (timeArray.length === 2) {
      const [start, end] = timeArray;
      if (start && end) {
        createTime_begin = start.trim();
        createTime_end = end.trim();
      }
    }

    // 处理版本号
    const versionNum = version ? getVersionNumber(version) : undefined;

    const queryParams = {
      ...rest,
      version: versionNum,
      createTime_begin,
      createTime_end,
      ...treeFilter.value, // 合并左侧树的筛选条件
    };

    const response = await getPCheckLibraryList(queryParams);

    // 适配 BasicTable 期望的返回值格式 { items, total }
    if (response?.records) {
      return {
        items: response.records,
        total: response.total || 0,
      };
    } else if (Array.isArray(response)) {
      return {
        items: response,
        total: response.length,
      };
    }
    // 兼容 { data: [], total: 0 } 或 { list: [], count: 0 }
    return {
      items: response?.data || response?.list || [],
      total: response?.total || response?.count || 0,
    };
  };

  const { tableContext } = useListPage({
    tableProps: {
      api: listApi,
      columns,
      // 不显示操作列（此弹窗仅用于选择，不需要操作列）
      showActionColumn: false,
      formConfig: {
        labelWidth: 105,
        schemas: searchFormSchemas,
        autoSubmitOnEnter: true,
        autoAdvancedCol: 2,
        labelAlign: 'right',
        rowProps: {
          gutter: 10,
        },
        compact: true,
        baseColProps: {
          xs: 24,
          sm: 12,
          md: 12,
          lg: 8,
          xl: 8,
          xxl: 6,
        },
        showAdvancedButton: true,
      },
      useSearchForm: true,
      showTableSetting: false,
      bordered: true,
      showIndexColumn: true,
      rowKey: 'id',
      clickToRowSelect: false,
      scroll: { y: 400, x: 1000 },
      fetchSetting: {
        listField: 'items',
        totalField: 'total',
      },
      rowSelection: {
        type: 'checkbox',
        preserveSelectedRowKeys: true,
      },
    },
  });

  const [registerTable, { reload, clearSelectedRowKeys, getForm }, { rowSelection, selectedRowKeys, selectedRows }] = tableContext;

  /**
   * 确认选择
   */
  const handleConfirm = () => {
    if (selectedRowKeys.value.length === 0) {
      message.warning('请至少选择一条记录');
      return;
    }

    emit('confirm', {
      selectedRowKeys: selectedRowKeys.value,
      selectedRows: selectedRows.value,
    });
    handleCancel();
  };

  /**
   * 取消
   */
  const handleCancel = () => {
    modalVisible.value = false;
    selectedRowKeys.value = [];
    selectedRows.value = [];
    clearSelectedRowKeys();
    // 重置表单
    const form = getForm();
    if (form) {
      form.resetFields();
    }
  };

  // 监听弹窗打开，初始化默认选中
  watch(
    () => props.modelValue,
    async (newVal) => {
      if (newVal) {
        if (props.defaultSelectedKeys && props.defaultSelectedKeys.length > 0) {
          selectedRowKeys.value = [...props.defaultSelectedKeys];
          // 尝试重新加载以确保选中状态正确显示
          await nextTick();
          reload();
        }
      } else {
        selectedRowKeys.value = [];
        selectedRows.value = [];
        clearSelectedRowKeys();
      }
    }
  );

  /**
   * 获取流程树节点
   */
  const getTreeItem = async (id: string) => {
    try {
      const params = {
        businessDomain: id,
      };
      const data = await treeApi(params);
      return data || [];
    } catch (error) {
      return [];
    }
  };

  // 缓存已加载的业务领域数据
  const loadedBusinessDomains = new Map<string, any[]>();

  // 递归映射子节点，保留多级结构
  const mapTreeChildren = (nodes: any[], businessDomain: string, level = 'L1'): any[] => {
    if (!Array.isArray(nodes)) return [];
    return nodes.map((node: any) => ({
      ...node,
      businessDomain,
      level,
      // 递归映射子节点并设置 isLeaf（若没有子节点则为叶子）
      children: mapTreeChildren(node.children || [], businessDomain, 'L2'),
      isLeaf: !(node.children && node.children.length > 0),
    }));
  };

  /**
   * 延迟加载业务领域的子节点数据
   */
  const loadBusinessDomainChildren = async (businessDomainId: string) => {
    // 如果已经加载过，直接返回缓存
    if (loadedBusinessDomains.has(businessDomainId)) {
      return loadedBusinessDomains.get(businessDomainId);
    }

    try {
      const children = await getTreeItem(businessDomainId);
      // 缓存结果
      loadedBusinessDomains.set(businessDomainId, children);
      return children;
    } catch (error) {
      return [];
    }
  };

  /**
   * 获取树节点 - 业务领域 + 子级流程
   */
  const getTree = async () => {
    treeLoading.value = true;
    try {
      const dictArr = getDictItemsFromCache('business_domain') || [];
      // 这里只构建业务领域根节点，不预先加载每个业务领域下的全部流程
      // 具体某个业务领域的流程在展开时，通过 onTreeExpand + loadBusinessDomainChildren 按需加载
      // 构建初始节点后并发检测每个业务领域是否含有子节点（以便设置 isLeaf，避免无子节点仍显示展开图标）
      const nodes = dictArr.map((item: any) => ({
        ...item,
        name: item.text,
        id: item.value,
        businessDomain: item.value,
        // 不预先设置 children，使用 isLeaf 决定是否可展开
        level: 'L0',
      }));

      // 并发检查每个业务域是否存在子节点（通过 loadBusinessDomainChildren，包含缓存）
      // await Promise.all(
      //   nodes.map(async (node: any) => {
      //     try {
      //       const children = await loadBusinessDomainChildren(node.id);
      //       // 如果没有子节点，标记为 isLeaf，避免显示展开图标
      //       node.isLeaf = !children || children.length === 0;
      //       // 如果存在子节点，leave children undefined so lazy load will populate them on expand
      //     } catch {
      //       node.isLeaf = true;
      //     }
      //   })
      // );

      treeData.value = nodes;
    } catch (error) {
      treeData.value = [];
    } finally {
      treeLoading.value = false;
    }
  };

  const onLoadData = async (node: any) => {
    if (!node || node.level !== 'L0') return;
    try {
      const children = await getTreeItem(node.id);
      treeData.value = treeData.value.map((item) => {
        if (item.id === node.id) {
          if (!children || children.length === 0) {
            // 没有子节点，标记为叶子
            item.isLeaf = true;
            item.children = [];
          } else {
            item.children = (children || []).map((child: any) => ({
              ...child,
              businessDomain: node.id,
              level: 'L1',
              // 如果服务端未返回子 children，显式标记为叶子，避免显示可展开图标
              isLeaf: !(child.children && child.children.length > 0),
            }));
            item.isLeaf = false;
          }
        }
        return item;
      });
    } catch (error) {
      return [];
    }
  };

  /**
   * 树节点选择
   */
  async function onTreeSelect(keys: string[], { selectedNodes }: any) {
    if (!selectedNodes || selectedNodes.length === 0) return;
    const [node] = selectedNodes;
    treeFilter.value.level = node.level;
    if (node.level === 'L0') {
      treeFilter.value.businessDomain = node.id;
      treeFilter.value.currentId = '';
      treeFilter.value.businessDomainId = '';
    } else {
      treeFilter.value.businessDomain = node.businessDomain || '';
      treeFilter.value.currentId = node.id;
      treeFilter.value.businessDomainId = node.id;
    }
    selectedKeys.value = keys;
    // pagination.value.current = 1;
    // await fetchTableData();
    await nextTick();
    await reload({ page: 1 });
  }

  /**
   * 树展开 - 延迟加载子节点
   */
  async function onTreeExpand(keys: string[]) {
    expandedKeys.value = keys;

    // 检查是否有新展开的业务领域节点需要加载子节点
    // for (const key of keys) {
    //   const node = findNodeById(treeData.value, key);
    //   if (node && node.level === 'L0' && (!node.children || node.children.length === 0)) {
    //     // 加载该业务领域的子节点
    //     const children = await loadBusinessDomainChildren(node.id);
    //     node.children = children.map((child: any) => ({
    //       ...child,
    //       businessDomain: node.id,
    //       level: 'L1',
    //       isLeaf: !(child.children && child.children.length > 0),
    //     }));
    //     // 触发响应式更新
    //     treeData.value = [...treeData.value];
    //   }
    // }
  }

  /**
   * 根据ID查找树节点
   */
  function findNodeById(nodes: any[], id: string): any | null {
    for (const node of nodes) {
      if (node.id === id) {
        return node;
      }
      if (node.children && node.children.length > 0) {
        const found = findNodeById(node.children, id);
        if (found) return found;
      }
    }
    return null;
  }

  /**
   * 页面加载时获取数据
   */
  onMounted(async () => {
    await getTree();
    // if (modalVisible.value) {
    //   await fetchTableData();
    // }
    // 添加窗口大小变化监听
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', handleResize);
      handleResize(); // 初始化
    }
  });

  // 组件卸载时移除监听
  onUnmounted(() => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('resize', handleResize);
    }
  });

  // 监听弹窗打开时加载数据
  watch(
    () => modalVisible.value,
    (newVal) => {
      if (newVal) {
        // fetchTableData();
        reload();
      }
    }
  );
</script>

<style lang="less" scoped>
  .choose-pr-check-library {
    overflow: hidden; // 防止弹窗容器出现横向滚动
    max-height: calc(100vh - 200px); // 确保内容不会太高，footer 可见

    // 优化 BasicTable 表单布局和按钮间距
    // :deep(.cssz-basic-table-form-container) {
    //   .ant-form {

    //     // 确保表单行正确对齐
    //     >.ant-row {
    //       margin-left: 0 !important;
    //       margin-right: 0 !important;
    //     }
    //   }
    // }

    .left-col {
      .left-content {
        height: 100%;
        //border-right: 1px solid #e8e8e8;
        padding: 0;

        .left-title-box {
          border-bottom: 1px solid #e8e8e8;
          height: 50px;
          line-height: 50px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .left-title-text {
          font-size: 16px;
          font-weight: 600;
          padding: 16px;
          line-height: 30px;
        }

        .collapse-btn {
          margin-right: 10px;
        }
      }

      .left-content-list {
        padding: 16px 0;
        max-height: calc(100vh - 400px);
        overflow-x: hidden; // 左侧树不需要横向滚动
        overflow-y: auto;
      }
    }

    .right-col {
      overflow: hidden; // 防止右侧容器出现横向滚动

      .right-content {
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
    }

    :deep(.search-form) {
      padding: 8px 30px 4px 0;
      margin-bottom: 4px;
      border-radius: 2px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
      overflow: hidden; // 防止搜索表单出现横向滚动

      .search-actions {
        display: flex;
        justify-content: flex-end;
      }
    }

    .table-wrapper {
      flex: 1;
      min-height: 0;
      margin-right: 20px;
      /* 让分页可见，表体滚动由 scroll.y 控制 */
      overflow: visible;
    }

    // 移动端适配
    @media (max-width: 768px) {
      max-height: calc(100vh - 150px);
      padding: 8px;

      :deep(.ant-row) {
        margin-left: 0 !important;
        margin-right: 0 !important;
      }

      :deep(.ant-col) {
        padding-left: 0 !important;
        padding-right: 0 !important;
      }

      .left-col {
        .left-content {
          border-right: none;
          border-bottom: 1px solid #e8e8e8;
          margin-bottom: 16px;
        }

        .left-content-list {
          height: auto;
          max-height: 200px;
          padding: 8px 0;
        }
      }

      .right-col {
        padding: 8px;
        overflow-x: hidden;
        width: 100%;
        max-width: 100%;
      }

      :deep(.search-form) {
        padding: 12px 8px;
        margin-bottom: 8px;
        overflow-x: hidden;
        width: 100%;
        max-width: 100%;
        box-sizing: border-box;

        :deep(.ant-form-item) {
          margin-bottom: 12px;
        }

        :deep(.ant-form-item-label) {
          padding-bottom: 4px;
        }

        :deep(.ant-input),
        :deep(.ant-picker),
        :deep(.ant-select) {
          width: 100%;
          max-width: 100%;
        }
      }

      .search-actions-col {
        width: 100%;
        margin-top: 8px;

        .search-actions {
          justify-content: center;
          flex-wrap: wrap;
          gap: 8px;
        }
      }

      .table-wrapper {
        max-height: calc(100vh - 350px);
        margin-right: 0;
      }
    }
  }

  .cell-ellipsis-one {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .choose-pr-check-library :deep(.search-form .search-actions) {
    //display: block;
    //padding-left: 40px;

    @media (max-width: 768px) {
      padding-left: 0;
      text-align: center;
    }
  }

  // 确保表格内部有滚动条
  // :deep(.ant-table-wrapper) {
  //   .ant-table-body {
  //     overflow-x: auto !important;
  //     overflow-y: auto !important;
  //   }

  //   // 移动端表格优化
  //   @media (max-width: 768px) {
  //     .ant-table {
  //       font-size: 12px;
  //     }

  //     .ant-table-thead>tr>th,
  //     .ant-table-tbody>tr>td {
  //       padding: 8px 4px;
  //     }
  //   }
  // }
</style>
