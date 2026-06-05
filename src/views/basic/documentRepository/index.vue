<template>
  <a-layout :class="{ 'p-[16px]': layout !== 'modal' }">
    <a-layout-content class="bg-white m-0 min-h-[280px] document-repository">
      <a-row :gutter="16">
        <!-- 左侧筛选区域 -->
        <a-col :span="5">
          <div class="left-content p-[16px]">
            <!-- 左侧标题 -->
            <div class="left-title-box">
              <span class="left-title-text">{{ t('main.index.业务领域流程') }}</span>
            </div>
            <!-- 左侧内容列表 -->
            <div class="left-content-list">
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
        <a-col :span="19" style="padding: 10px">
          <!--引用表格-->
          <BasicTable @register="registerTable" :rowSelection="rowSelection">
            <!--插槽:table标题-->
            <template #tableTitle>
              <div class="table-form">
                <div style="display: flex; align-items: center">
                  <a-form ref="ruleFormRef" :model="formState" name="basic" :label-col="{ span: 8 }" :wrapper-col="{ span: 16 }" autocomplete="off">
                    <a-form-item :label="t('main.index.文档名称')">
                      <a-input v-model:value="formState.fileName" />
                    </a-form-item>
                  </a-form>
                  <a-button type="primary" @click="search" style="margin-right: 10px"> {{ t('sys.btn.查询') }}</a-button>
                  <a-button @click="reset"> {{ t('sys.btn.重置') }}</a-button>
                </div>
                <div v-if="layout !== 'modal'" style="display: flex">
                  <!--<a-button type="primary" @click="reload()">{{ t('sys.btn.刷新') }}</a-button>-->
                  <a-button @click="del" style="margin-right: 10px">{{ t('main.index.批量删除') }}</a-button>
                  <a-button @click="down" style="margin-right: 10px">{{ t('main.index.批量下载') }}</a-button>

                  <a-button type="primary" v-if="formState.level === 'L0'" @click="cheackCurrentId">
                    <upload-outlined />{{ t('sys.btn.上传') }}
                  </a-button>
                  <CsUploadBtn v-else @uploads="addUploads" layout="button" :max-count="1" />
                </div>
              </div>
            </template>
            <!--字段回显插槽-->
            <template v-slot:bodyCell="{ column, record, index, text }">
              <template v-if="column.dataIndex === 'card'">
                <DocumentItem :item="record" @update="reload()" />
              </template>
            </template>
          </BasicTable>
        </a-col>
      </a-row>
    </a-layout-content>
  </a-layout>
</template>

<script lang="ts" name="DocumentRepository" setup>
  import CsUploadBtn from '@/components/CsForm/CsUploadBtn.vue';
  import { defineProps, nextTick, onMounted, provide, ref, withDefaults, watch } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { useRouter } from 'vue-router';
  import { BasicTable, TableAction } from '@/components/Table';
  import { BasicTree } from '@/components/Tree';
  import { useListPage } from '@/hooks/system/useListPage';
  import { list, deleteOne, save, deleteBatch, downApi, batchDownloadApi } from './api';
  import { columns } from './data';
  import { list as treeApi } from '@/views/basic/businessProcess/api';
  import { Modal, message, Form } from 'ant-design-vue';
  import { getDictItemsFromCache } from '@/utils/dict';
  import { DeleteOutlined, UploadOutlined, CloudDownloadOutlined } from '@ant-design/icons-vue';
  import { useUserStoreWithOut } from '@/store/modules/user';
  import DocumentItem from './DocumentItem.vue';
  import { downloadFile } from '@/api/common/api';

  const { t, f } = useI18n();
  const ruleFormRef = ref<typeof Form>();
  provide('ruleFormRef', ruleFormRef);

  interface Props {
    layout?: string;
    /** 默认选中的行key */
    defaultSelectedKeys?: string[] | string;
  }
  const props = withDefaults(defineProps<Props>(), {
    layout: '',
    defaultSelectedKeys: () => [],
  });

  const formState = ref({
    fileName: '',
    currentId: '',
    businessDomain: '',
    level: 'L0',
  });
  const router = useRouter();
  const loading = ref(false);
  const treeData = ref<any[]>([]);
  const treeLoading = ref(false);
  const selectedKeys = ref<string[]>([]);
  const expandedKeys = ref<string[]>([]);
  const userStore = useUserStoreWithOut();
  const treeKey = ref(0);

  const listApi = (params) => {
    return list({ ...params, ...formState.value });
  };

  const { tableContext, onExportXls, onImportXls } = useListPage({
    tableProps: {
      api: listApi,
      columns: columns,
      showTableSetting: false,
      showHeader: false,
      showActionColumn: false,
      bordered: false,
      // 高度控制配置
      minHeight: 100, // 表格最小高度
      maxHeight: 400, // 表格最大高度
      canResize: true, // 是否可自适应高度
      resizeHeightOffset: 0, // 自适应高度偏移量
      scroll: {
        y: `calc(100vh - 360px)`,
      }, // 滚动配置
      formConfig: {
        // 添加默认选中配置
        selectedRowKeys: Array.isArray(props.defaultSelectedKeys) ? props.defaultSelectedKeys : [props.defaultSelectedKeys],
      },
    },
  });

  const [registerTable, { reload }, { rowSelection, selectedRowKeys }] = tableContext;

  // 监听默认选中值变化
  watch(
    () => props.defaultSelectedKeys,
    (newVal) => {
      if (newVal) {
        const keys = Array.isArray(newVal) ? newVal : [newVal];
        // 更新表格选中状态
        rowSelection.selectedRowKeys = keys;
      }
    },
    { immediate: true }
  );

  /**
   * 树节点选择事件
   */
  async function onTreeSelect(keys: string[], { selectedNodes }) {
    if (!selectedNodes || selectedNodes?.length === 0) return;
    const [node] = selectedNodes;
    formState.value.level = node.level;
    if (node.level === 'L0') {
      formState.value.businessDomain = node.id;
      formState.value.currentId = '';
    } else {
      formState.value.businessDomain = '';
      formState.value.currentId = node.id;
    }
    await handleSuccess();
  }

  /**
   * 树节点展开事件
   */
  function onTreeExpand(keys: string[]) {
    expandedKeys.value = keys;
  }

  const search = async () => {
    await handleSuccess();
  };
  const reset = async () => {
    formState.value.businessDomain = '';
    formState.value.fileName = '';
    formState.value.currentId = '';
    formState.value.level = 'L0';
    await getTree();
    await handleSuccess();
    treeKey.value += 1;
  };

  const setSelectedRows = async () => {
    await nextTick();
    return rowSelection.selectedRows;
  };

  // 处理占位符 {X} 为子公司中文名称或英文名称或ID
  function replacePlaceholder(content, subsidiaryChineseName, subsidiaryEnglishName, id) {
    return content.replace(/#/, subsidiaryChineseName || subsidiaryEnglishName || id);
  }

  const down = async () => {
    if (rowSelection.selectedRows.length === 0) {
      message.warning(t('main.index.请选择要下载的文件'));
      return;
    }

    if (rowSelection.selectedRows.length === 1) {
      const [row] = rowSelection.selectedRows;
      const id = row.id;
      const name = row.fileName;
      await onDownload(id, name);
    } else {
      const fileIds = rowSelection.selectedRows.map((item) => item.id);
      await onDownload(fileIds, t('main.index.内控文档包'));
    }
  };

  const onDownload = async (id, attachmentName) => {
    let downloadUrl = '';
    if (rowSelection.selectedRows.length === 1) {
      downloadUrl = `${downApi}?id=${id}`;
      const fileName = attachmentName || extractChineseFileName(id);
      await downloadFile(downloadUrl, fileName);
      await handleSuccess();
    } else {
      downloadUrl = `${batchDownloadApi}`;
      const params = {
        fileIds: id,
      };
      await downloadFile(downloadUrl, '', params, 'post');
      await handleSuccess();
    }
  };
  const extractChineseFileName = (url) => {
    if (!url) return '';
    // 获取最后一个斜杠后的文件名部分
    const fileNameWithExt = url.substring(url.lastIndexOf('/') + 1);

    // URL 解码获取原始文件名
    try {
      const decodedFileName = decodeURIComponent(fileNameWithExt);
      return decodedFileName;
    } catch (error) {
      return fileNameWithExt;
    }
  };

  const del = async () => {
    if (rowSelection.selectedRows.length === 0) {
      message.warning(t('main.index.请选择要删除的行'));
      return;
    }
    const ids = rowSelection.selectedRows.map((item) => item.id);
    const title = t('main.index.提示');
    let content = '';
    if (rowSelection.selectedRows.length === 1) {
      const [row] = rowSelection.selectedRows;
      content = f(`main.index.是否删除删除后不可恢复`, row.fileName);
    } else {
      content = f(`main.index.是否删除选中的个文档`, rowSelection.selectedRows.length);
    }
    Modal.confirm({
      title: title,
      content: content,
      okType: 'primary',
      async onOk() {
        if (rowSelection.selectedRows.length === 1) {
          await deleteOne({ id: ids.join(',') }, handleSuccess);
        } else {
          await deleteBatch({ ids: ids }, handleSuccess);
        }
      },
      onCancel() {},
    });
  };

  const cheackCurrentId = async () => {
    if (formState.value.level === 'L0') {
      message.info(t('main.index.请先选择左侧树的子集节点'));
    }
  };

  const addUploads = async (fileList) => {
    const uploadCompleted = fileList.every((item) => item.status === 'done');
    if (!uploadCompleted) return;
    const [data] = fileList;
    const res = data.response.result;
    const params = {
      uploadBy: userStore.getUserInfo.realname,
      fileName: res.name,
      fileType: res.fileType,
      suffix: res.suffix,
      fileSizeBytes: res.fileSizeBytes,
      uploadTime: res.uploadTime,
      fileSize: res.fileSize,
      url: res.url,
      currentId: formState.value.currentId,
    };
    await save(params);
    message.success(t('main.index.上传成功'));
    await nextTick();
    await handleSuccess();
  };

  /**
   * 成功回调
   */
  const handleSuccess = async () => {
    await nextTick();
    // 重置分页到第一页
    (selectedRowKeys.value = []) && reload({ page: 1 });
  };

  const getTree = async () => {
    treeLoading.value = true;
    try {
      const dictArr = getDictItemsFromCache('business_domain');
      // 使用 Promise.all 等待所有异步操作完成
      const tree = await Promise.all(
        dictArr.map(async (item) => {
          // const children = await getTreeItem(item.value);
          return {
            ...item,
            name: item.text,
            id: item.value,
            // children: children,
            level: 'L0',
          };
        })
      );
      treeData.value = tree;
    } catch (error) {
      treeData.value = [];
    } finally {
      treeLoading.value = false;
    }
  };

  const onLoadData = async (node) => {
    if (node.level !== 'L0') return;
    try {
      const children = await getTreeItem(node.id);
      treeData.value = treeData.value.map((item) => {
        if (item.id === node.id) {
          item.children = children;
        }
        return item;
      });
    } catch (error) {
      return [];
    }
  };
  const getTreeItem = async (id) => {
    try {
      const params = {
        businessDomain: id,
      };
      const data = await treeApi(params);
      const processedData = processTreeData(data || []);

      return processedData;
    } catch (error) {
      return [];
    }
  };

  const processTreeData = (data: any[]): any[] => {
    return data.map((item) => {
      const hasChildren = item.children && item.children.length > 0;
      const processedItem = {
        ...item,
        isLeaf: !hasChildren,
      };

      // 如果有子节点，递归处理子节点
      if (hasChildren) {
        processedItem.children = processTreeData(item.children);
      }

      return processedItem;
    });
  };

  /**
   * 页面加载时获取树形数据
   */
  onMounted(async () => {
    await getTree();
  });

  defineExpose({
    setSelectedRows,
  });
</script>

<style lang="less">
  .document-repository {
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

    .ant-form-item {
      margin-bottom: 0;
    }

    .table-form {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .table-page {
      padding: 10px;
    }

    .ellipsis-text {
      display: inline-block;
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      vertical-align: middle;
    }
  }
</style>
