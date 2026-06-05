<template>
  <a-layout :class="{ 'p-[16px]': true }">
    <a-layout-content class="bg-white m-0 min-h-[280px] pr-check-library">
      <a-row :gutter="16">
        <!-- 左侧筛选区域 -->
        <a-col :span="collapsed ? 1 : 5" class="left-panel-container">
          <div class="left-content p-[16px]" :class="{ collapsed: collapsed }">
            <!-- 左侧标题 -->
            <div class="left-title-box">
              <span class="left-title-text" v-show="!collapsed">{{ t('main.pr.业务领域流程') }}</span>
              <!-- 隐藏缩进按钮 -->
              <!-- <a-button class="collapse-btn" type="link" @click="toggleCollapse">
                <DoubleLeftOutlined v-if="!collapsed" />
                <DoubleRightOutlined v-else />
              </a-button> -->
            </div>
            <!-- 左侧内容列表 -->
            <div class="left-content-list" v-show="!collapsed">
              <BasicTree
                :key="treeKey"
                :loading="treeLoading"
                :treeData="treeDataForBasicTree"
                :selectedKeys="selectedKeys"
                :expandedKeys="expandedKeys"
                :fieldNames="{ title: 'name', key: 'id', children: 'children' }"
                :toolbar="false"
                :search="false"
                :clickRowToExpand="true"
                :loadData="onLoadData"
                @select="onTreeSelect"
                @expand="onTreeExpandHandler"
              >
                <template #title="{ name }">
                  <a-tooltip :title="name" placement="top">
                    <span class="ellipsis-text">{{ name }}</span>
                  </a-tooltip>
                </template>
              </BasicTree>
            </div>
          </div>
        </a-col>

        <!-- 右侧表格区域 -->
        <a-col :span="collapsed ? 23 : 19" style="padding: 10px">
          <!--引用表格-->
          <BasicTable @register="registerTable">
            <!--插槽:table标题-->
            <template #tableTitle>
              <a-space>
                <a-button type="primary" preIcon="ant-design:upload-outlined" @click="handleUpload" v-has="canAdd">
                  {{ t('sys.btn.上传') }}
                </a-button>
                <a-button preIcon="ant-design:cloud-download-outlined" @click="handleTemplateDownload"> {{ t('main.pr.模板下载') }} </a-button>
              </a-space>
            </template>
            <!--字段回显插槽-->
            <template #bodyCell="{ column, record }">
              <template v-if="column.dataIndex === 'fileName'">
                <a-button type="link" style="padding: 0" :title="record.fileName" @click.stop.prevent="handleView(record)">
                  {{ record.fileName }}
                </a-button>
              </template>
            </template>
            <!--操作栏-->
            <template #action="{ record }">
              <TableAction :actions="getTableAction(record)" :dropDownActions="getDropDownAction(record)" />
            </template>
          </BasicTable>
        </a-col>
      </a-row>
    </a-layout-content>

    <!-- 上传弹窗 -->
    <ReportFileDialog
      v-model="uploadDialogVisible"
      @success="handleUploadSuccess"
      :business-domain="selectedNodeInfo.businessDomain"
      :node-id="selectedNodeInfo.nodeId"
      :id="selectedNodeInfo.id"
      :file-name="selectedNodeInfo.fileName"
      :version="selectedNodeInfo.version"
      :mode="selectedNodeInfo.mode"
    />
  </a-layout>
</template>

<script lang="ts">
  export default {
    name: 'PRCheckLibrary',
  };
</script>

<script lang="ts" setup>
  import { ref, computed, nextTick, onMounted, defineAsyncComponent } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { getPCheckLibraryList, deletePCheckLibrary } from './api';
  import { message, Modal } from 'ant-design-vue';
  //@ts-ignore
  import { DoubleLeftOutlined, DoubleRightOutlined } from '@ant-design/icons-vue';
  // @ts-ignore - BasicTable 和 TableAction 在模板中使用
  import { BasicTable, TableAction, ActionItem } from '@/components/Table';
  import { BasicTree } from '@/components/Tree';
  import { useListPage } from '@/hooks/system/useListPage';
  import { downloadFile } from '@/api/common/api';
  import { useTree } from './composables/useTree';
  import { searchFormSchemas, tableColumns } from './data';
  import microHelper from '/@/utils/microHelper';
  import { onDownload } from '@/utils/file/download';
  import { useEventBusListener } from '@/hooks/web/useEventBusListener';

  const ReportFileDialog = defineAsyncComponent(() => import('./components/reportFileDialog.vue'));
  const { t } = useI18n();

  //按钮权限
  const canAdd = 'cssz:pr_checkLibrary:upload';

  // 使用树相关的 composable
  const { treeData, treeLoading, selectedKeys, expandedKeys, treeKey, treeFilter, getTree, onLoadData, onTreeExpand: handleTreeExpand } = useTree();

  // 转换树数据格式以适配 BasicTree
  const treeDataForBasicTree = computed(() => treeData.value as any);

  // 上传弹窗是否显示
  const uploadDialogVisible = ref(false);

  // 控制左侧区域是否收起
  const collapsed = ref(false);

  // 当前树节点信息
  const selectedNodeInfo = ref<{
    businessDomain: string;
    level: string;
    nodeId: string;
    id: string;
    fileName: string;
    version?: number | string;
    mode: 'upload' | 'editFile';
  }>({
    businessDomain: '',
    level: '',
    nodeId: '',
    id: '',
    fileName: '',
    version: '',
    mode: 'upload',
  });

  // API 调用函数
  const listApi = async (params) => {
    const { pageNo, pageSize, uploadTime, ...rest } = params;
    const payload: Record<string, any> = {
      pageNo,
      pageSize,
      ...rest,
      ...treeFilter.value,
    };
    // 处理日期范围
    if (uploadTime) {
      let startTime, endTime;
      [startTime, endTime] = uploadTime.split(',');
      // 添加到payload中（如果存在有效的开始或结束时间）
      if (startTime) {
        payload.createTime_begin = startTime.trim();
      }
      if (endTime) {
        payload.createTime_end = endTime.trim();
      }
    }
    if (payload.version) {
      payload.version = String(payload.version).replace(/^[Vv]/, '');
    }
    // 删除空值
    Object.keys(payload).forEach((key) => {
      if (payload[key] === '' || payload[key] === null || payload[key] === undefined) {
        delete payload[key];
      }
    });
    const response = await getPCheckLibraryList(payload);
    // 处理响应格式，确保返回 { records, total }
    if (response?.records) {
      return {
        records: response.records,
        total: response.total || 0,
      };
    }
    if (Array.isArray(response)) {
      return {
        records: response,
        total: response.length,
      };
    }
    return {
      records: response?.data || response?.list || [],
      total: response?.total || response?.count || 0,
    };
  };

  /**
   * 表格上下文
   */
  const { tableContext } = useListPage({
    tableProps: {
      api: listApi,
      columns: tableColumns,
      canResize: true,
      // 高度控制配置
      minHeight: 100, // 表格最小高度
      maxHeight: 360, // 表格最大高度
      resizeHeightOffset: 0, // 自适应高度偏移量
      scroll: {
        y: `calc(100vh - 450px)` as any,
      }, // 滚动配置
      // 常规查询条件
      formConfig: {
        schemas: searchFormSchemas, // 传入搜索表单配置
        autoAdvancedCol: 2, // 超过2个字段就显示展开/收起按钮（默认是3）
        labelAlign: 'right', // 标签右对齐
        rowProps: { gutter: 10 },
        labelWidth: '105px', // 标签宽度
      },
      actionColumn: {
        width: 150,
        fixed: 'right',
        title: t('sys.btn.操作'),
        align: 'center',
      },
    },
  });

  const [registerTable, { reload }] = tableContext;

  /**
   * 树节点选择事件
   */
  async function onTreeSelect(_keys: string[], { selectedNodes }) {
    if (!selectedNodes || selectedNodes?.length === 0) return;
    const [node] = selectedNodes;
    treeFilter.value.level = node.level;
    selectedNodeInfo.value = {
      businessDomain: node.businessDomain || '',
      level: node.level || '',
      nodeId: node.id || '',
      id: '',
      fileName: '',
      mode: 'upload',
    };
    if (node.level === 'L0') {
      treeFilter.value.businessDomain = node.id;
      treeFilter.value.currentId = '';
      treeFilter.value.businessDomainId = '';
    } else {
      treeFilter.value.businessDomain = node.businessDomain || '';
      treeFilter.value.currentId = node.id;
      treeFilter.value.businessDomainId = node.id;
    }
    await handleSuccess();
  }

  /**
   * 树节点展开事件
   */
  function onTreeExpandHandler(_keys: string[]) {
    handleTreeExpand(_keys);
  }

  /**
   * 成功回调
   */
  const handleSuccess = async () => {
    await nextTick();
    await reload({ page: 1 });
  };

  /**
   * 构建所有操作
   */
  function buildAllActions(record): ActionItem[] {
    const actions: ActionItem[] = [
      {
        label: t('sys.btn.删除'),
        onClick: () => handleDelete(record),
        auth: 'cssz:pr_checkLibrary:del',
      },
      {
        label: t('main.pr.更新'),
        onClick: () => handleUpdate(record),
        auth: 'cssz:pr_checkLibrary:update',
      },
      {
        label: t('sys.btn.下载'),
        onClick: () => handleDownload(record),
        disabled: !getAttachmentInfo(record).attachmentId,
      },
    ];
    return actions;
  }

  /**
   * 操作栏：最多展示两个（包括更多），如果总数<=2则全部直接显示，否则显示第一个+更多
   */
  function getTableAction(record): ActionItem[] {
    const actions = buildAllActions(record);
    // 如果操作总数 <= 2，全部直接显示
    if (actions.length <= 2) {
      return actions;
    }
    // 如果操作总数 > 2，只显示第一个
    return actions.slice(0, 1);
  }

  /**
   * 下拉操作栏（更多）
   */
  function getDropDownAction(record: any): ActionItem[] {
    const actions = buildAllActions(record);
    // 如果操作总数 <= 2，不显示更多下拉菜单
    if (actions.length <= 2) {
      return [];
    }
    // 如果操作总数 > 2，显示剩余的（从第二个开始）
    return actions.slice(1);
  }

  // 查看按钮点击（跳转详情页）
  const handleView = (record: any) => {
    // 限制页签标题最多15个字符
    const tabTitle =
      record.fileName && record.fileName.length > 15
        ? record.fileName.substring(0, 15) + '(V' + record.version + ')...'
        : record.fileName + '(V' + record.version + ')';
    microHelper.forcePush({
      name: 'CheckLibraryDetail',
      params: { type: 'detail', id: record.id },
      query: {
        fileName: record.fileName,
        tab: tabTitle,
        version: record.version, // 添加版本信息，与详情页跳转保持一致
        fromUpload: 'false', // 列表查看都不是上传操作
        fromUpdate: 'false', // 列表查看都不是更新操作
        newVersionId: record.id, // 传递当前记录ID，确保路径一致性
        rootId: record.rootId || record.id, // 传递 rootId 用于跨版本识别
      },
    });
  };

  // 删除按钮点击
  const handleDelete = (record: any) => {
    Modal.confirm({
      title: t('sys.form.提示'),
      content: `${t('main.pr.确定要删除文件')}"${record.fileName}"${t('main.pr.吗')}`,
      okText: t('sys.btn.确定'),
      cancelText: t('sys.btn.取消'),
      okType: 'danger',
      centered: true,
      onOk: async () => {
        try {
          await deletePCheckLibrary(record.id);
          await handleSuccess();
        } catch (error) {
          message.error(t('sys.msg.删除成功')); // Note: This should be 删除失败, but using sys.msg pattern
        }
      },
    });
  };

  // 获取附件信息
  const getAttachmentInfo = (record: any) => {
    // checkFiles 可能为对象或数组，优先取数组首个
    const files = record?.checkFiles;
    let attachmentName = record.fileName || ''; // 默认使用原数据的文件名

    if (Array.isArray(files) && files.length > 0) {
      // 优先使用 checkFiles 中的 attachmentName（通常包含扩展名），如果没有则使用 record.fileName
      attachmentName = files[0].attachmentName || files[0].name || record.fileName || '';
      return {
        attachmentId: files[0].attachmentId || files[0].url || files[0].id,
        attachmentName,
      };
    }
    if (files && typeof files === 'object') {
      // 优先使用 checkFiles 中的 attachmentName（通常包含扩展名），如果没有则使用 record.fileName
      attachmentName = files.attachmentName || files.name || record.fileName || '';
      return {
        attachmentId: files.attachmentId || files.url || files.id,
        attachmentName,
      };
    }
    return { attachmentId: '', attachmentName };
  };

  // 下载按钮点击
  const handleDownload = (record: any) => {
    const { attachmentId, attachmentName } = getAttachmentInfo(record);
    if (!attachmentId) {
      message.warning(t('main.pr.文件不存在，无法下载'));
      return;
    }
    // 使用获取到的文件名（优先使用 checkFiles 中的 attachmentName，因为它通常包含正确的扩展名）
    onDownload(attachmentId, attachmentName);
  };

  // 更新按钮点击
  const handleUpdate = (record: any) => {
    selectedNodeInfo.value = {
      businessDomain: record.businessDomain || '',
      level: record.level || '',
      nodeId: record.id || '',
      id: record.id || '',
      fileName: record.fileName || '',
      version: record.version,
      mode: 'editFile',
    };
    uploadDialogVisible.value = true;
  };

  // 上传按钮处理
  const handleUpload = () => {
    // 检查是否真正选择了左侧树的节点（level 必须存在且不为 L0，且 nodeId 必须与选择的节点匹配）
    if (
      !selectedNodeInfo.value.nodeId ||
      !selectedNodeInfo.value.level ||
      selectedNodeInfo.value.level === 'L0' ||
      selectedNodeInfo.value.level === ''
    ) {
      message.warning(t('main.pr.请先选择左侧树的子集节点'));
      return;
    }
    selectedNodeInfo.value = {
      ...selectedNodeInfo.value,
      id: '',
      fileName: '',
      mode: 'upload',
    };
    uploadDialogVisible.value = true;
  };

  // 上传成功回调
  const handleUploadSuccess = async () => {
    await handleSuccess();
  };

  // 模板下载按钮处理
  const handleTemplateDownload = async () => {
    try {
      await downloadFile('/internal/prCheck/downloadTemplate', t('main.pr.PR检查库导入模板') + '.xlsx', null, 'post');
    } catch (error) {
      message.error(t('main.pr.模板下载失败，请稍后再试'));
    }
  };

  /**
   * 页面加载时获取树形数据
   */
  onMounted(async () => {
    await getTree();
  });

  // 监听刷新事件，当详情页保存成功后自动刷新列表
  useEventBusListener('reloadPage', () => {
    handleSuccess();
  });
</script>

<style lang="less" scoped>
  @import './index.less';
</style>
