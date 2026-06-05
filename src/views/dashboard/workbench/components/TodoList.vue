<template>
  <a-card style=" margin: 14px 0px;" :bodyStyle="{ height: '430px', padding: 0 }">
    <div class="todo-list-container">
      <div class="todo-list-header">
        <div class="todo-header-content">
          <Tabs v-model:activeKey="activeKey" @change="handleTabChange" :tabBarStyle="{ display: 'flex' }">
            <TabPane key="todo" :tab="t('layout.workbench.待办/预警')"></TabPane>
            <TabPane key="done" :tab="t('layout.workbench.已办')"></TabPane>
          </Tabs>
          <div v-if="enableInternalRequest" class="todo-refresh-btn">
            <a-button type="text" size="small" @click="handleRefresh" :loading="internalLoading"> 
              <SyncOutlined />
            </a-button>
          </div>
        </div>
      </div>
      <div class="todo-list-content">
        <!-- 待办事项表格 -->
        <div v-if="activeKey === 'todo'">
          <BasicTable
              :columns="todoColumns"
              :dataSource="todoData"
              :pagination="todoPaginationConfig"
              :rowKey="(record) => `todo-${record.id || record.index || ''}`"
              :showIndexColumn="false"
              :loading="finalLoading"
              :min-height="270"
              :empty-text="todoData.length === 0 ? '暂无待办事项' : null"
            >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'title'">
                <a class="todo-title-ellipsis todo-title-link" :title="record.title" @click="handleTodoClick(record)" href="javascript:void(0);">
                  {{ record.title }}
                </a>
              </template>
            </template>
          </BasicTable>
        </div>
        
        <!-- 已办事项表格 -->
        <div v-else-if="activeKey === 'done'">
          <BasicTable
              :columns="doneColumns"
              :dataSource="doneData"
              :pagination="donePaginationConfig"
              :rowKey="(record) => `done-${record.id || record.index || ''}`"
              :showIndexColumn="false"
              :loading="finalLoading"
              :min-height="270"
              :empty-text="doneData.length === 0 ? '暂无已办事项' : null"
            >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'title'">
                <a class="todo-title-ellipsis todo-title-link todo-title-done" :title="record.title" @click="handleTodoClick(record)" href="javascript:void(0);">
                  {{ record.title }}
                </a>
              </template>
            </template>
          </BasicTable>
        </div>
      </div>
    </div>
  </a-card>
</template>
<script lang="ts" setup>
  import { computed, defineProps, ref, onMounted, watch } from 'vue';
  import { useRouter } from 'vue-router';
  import { BasicTable } from '@/components/Table';
  import type { BasicColumn } from '@/components/Table/src/types/table';
  import { SyncOutlined } from '@ant-design/icons-vue';
  import { getDoneList } from '../api';
  import { useI18n } from 'vue-i18n';
  import { Tabs, TabPane } from 'ant-design-vue';


  const activeKey = ref('todo');
  const { t } = useI18n();
  const router = useRouter();

  // 定义组件props
  const props = defineProps({
    loading: {
      type: Boolean,
      default: false,
    },
    // 注意：该属性已经不再被使用，组件现在始终使用内部请求的数据
    todos: {
      type: Array as () => any[],
      default: () => [],
    },
    // 是否启用内部请求数据
    enableInternalRequest: {
      type: Boolean,
      default: false,
    },
  });

  // 内部请求的待办数据
  const internalTodos = ref<any[]>([]);
  // 内部请求的已办数据
  const internalDoneItems = ref<any[]>([]);
  // 内部请求加载状态
  const internalLoading = ref(false);

  // 加载待办数据，添加重试机制和数据格式化
  const loadTodoData = async () => {

    const maxRetries = 2; // 最大重试次数
    let retries = 0;
    let success = false;

    while (!success && retries <= maxRetries) {
      try {
        internalLoading.value = true;
        // 调用接口时传入分页参数
        const res = await getDoneList({ pageNum: todoPaginationConfig.value.current, pageSize: todoPaginationConfig.value.pageSize });
        // 更健壮的数据处理
        if (res && res.todoVOIPage.records && Array.isArray(res.todoVOIPage.records)) {
          // 确保每个待办项有必要的属性
          internalTodos.value = res.todoVOIPage.records.map((item, index) => ({
            id: item.id || `todo-${index}`,
            title: item.title || '',
            fromByName: item.fromByName || '',
            createTime: item.createTime || new Date().toISOString(),
            businessType: item.businessType || '',
            ...item,
          }));
          // 更新总条数
          todoPaginationConfig.value.total = Number(res.todoVOIPage.total || 0);
          success = true;
        } else {

          retries++;
          if (retries > maxRetries) {
            internalTodos.value = [];
            todoPaginationConfig.value.total = 0;
          }
          // 重试前短暂延迟
          if (retries <= maxRetries) {
            await new Promise((resolve) => setTimeout(resolve, 500));
          }
        }
      } catch (error) {
        retries++;
        if (retries > maxRetries) {
          internalTodos.value = [];
          todoPaginationConfig.value.total = 0;
        }
        // 重试前短暂延迟
        if (retries <= maxRetries) {
          await new Promise((resolve) => setTimeout(resolve, 500));
        }
      } finally {
        internalLoading.value = false;
      }
    }

    // 强制触发视图更新（解决Vue响应式更新问题）
    await new Promise((resolve) => setTimeout(resolve, 100));
  };

  // 加载已办数据
  const loadDoneData = async () => {

    const maxRetries = 2; // 最大重试次数
    let retries = 0;
    let success = false;

    while (!success && retries <= maxRetries) {
      try {
        internalLoading.value = true;
        // 调用接口时传入分页参数
        const res = await getDoneList({ pageNum: donePaginationConfig.value.current, pageSize: donePaginationConfig.value.pageSize });
        // 更健壮的数据处理
        if (res && res.doneVOIPage && res.doneVOIPage.records && Array.isArray(res.doneVOIPage.records)) {
          // 确保每个待办项有必要的属性
          internalDoneItems.value = res.doneVOIPage.records.map((item, index) => ({
            id: item.id || `done-${index}`,
            title: item.title || '',
            fromByName: item.fromByName || '',
            createTime: item.createTime || new Date().toISOString(),
            businessType: item.businessType || '',
            ...item,
          }));
          // 更新总条数
          donePaginationConfig.value.total = Number(res.doneVOIPage.total || 0);
          success = true;
        } else {
          retries++;
          if (retries > maxRetries) {
            internalDoneItems.value = [];
            donePaginationConfig.value.total = 0;
          }
          // 重试前短暂延迟
          if (retries <= maxRetries) {
            await new Promise((resolve) => setTimeout(resolve, 100));
          }
        }
      } catch (error) {
        retries++;
        if (retries > maxRetries) {
          internalDoneItems.value = [];
          donePaginationConfig.value.total = 0;
        }
        // 重试前短暂延迟
        if (retries <= maxRetries) {
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
      } finally {
        internalLoading.value = false;
      }
    }

    // 强制触发视图更新（解决Vue响应式更新问题）
    await new Promise((resolve) => setTimeout(resolve, 100));
  };

  // 处理tab切换
  const handleTabChange = (key: string) => {
    activeKey.value = key;
    // 切换tab时重置对应tab的分页配置到第一页
    if (key === 'todo') {
      todoPaginationConfig.value.current = 1;
      loadTodoData();
    } else {
      donePaginationConfig.value.current = 1;
      loadDoneData();
    }
  };

  // 组件挂载时加载数据
  onMounted(() => {
    loadTodoData();
  });


  // 计算待办数据 - 始终使用内部请求数据
  const todoData = computed(() => {
    return internalTodos.value || [];
  });

  // 计算已办数据 - 始终使用内部请求数据
  const doneData = computed(() => {
    return internalDoneItems.value || [];
  });

  // 定义表格列配置
  const todoColumns: BasicColumn[] = [
    {
      title: t('layout.workbench.待办标题'),
      dataIndex: 'title',
      key: 'title',
      // 自适应宽度，优先级最低
      ellipsis: true
    },
    {
      title: t('layout.workbench.发起人'),
      dataIndex: 'fromByName',
      key: 'fromByName',
      width: '12%',
    },
    {
      title: t('layout.workbench.时间'),
      dataIndex: 'createTime',
      key: 'createTime',
      width: '12%',
      customRender: ({ text }) => {
        if (!text) {
          return '';
        }
        // 只显示日期部分，去掉时分秒
        return text.split(' ')[0];
      },
    },
    {
      title: t('layout.workbench.停留时长'),
      key: 'duration',
      width: '14%',
      customRender: ({ record }) => {
        return calculateDuration(record.createTime);
      },
    },
    {
      title: t('layout.workbench.待办类型'),
      dataIndex: 'businessType',
      key: 'businessType',
      width: '20%',
    },
  ];

  // 已办列表列配置
  const doneColumns: BasicColumn[] = [
    {
      title: t('layout.workbench.待办标题'),
      dataIndex: 'title',
      key: 'title',
      // 自适应宽度，优先级最低
      ellipsis: true
    },
    {
      title: t('layout.workbench.发起人'),
      dataIndex: 'fromByName',
      key: 'fromByName',
      width: '12%',
    },
    {
      title: t('layout.workbench.时间'),
      dataIndex: 'createTime',
      key: 'createTime',
      width: '12%',
      customRender: ({ text }) => {
        if (!text) {
          return '';
        }
        // 只显示日期部分，去掉时分秒
        return text.split(' ')[0];
      },
    },
    {
      title: t('layout.workbench.停留时长'),
      key: 'duration',
      width: '14%',
      customRender: ({ record }) => {
        return calculateDuration(record.createTime);
      },
    },
    {
      title: t('layout.workbench.待办类型'),
      dataIndex: 'businessType',
      key: 'businessType',
      width: '20%',
    },
  ];

  // 待办事项分页配置
  const todoPaginationConfig = ref({
    current: 1,
    pageSize: 5,
    total: 0, // 初始化为0，由接口返回数据后更新
    showSizeChanger: false, // 不允许用户选择每页显示条数，固定为5条每页
    // showTotal: (total) => `${t('layout.workbench.共')} ${total} ${t('layout.workbench.项')}`,
    onChange: (page) => {
      todoPaginationConfig.value.current = page;
      loadTodoData();
    }
  });

  // 已办事项分页配置
  const donePaginationConfig = ref({
    current: 1,
    pageSize: 5,
    total: 0, // 初始化为0，由接口返回数据后更新
    showSizeChanger: false, // 不允许用户选择每页显示条数，固定为5条每页
    // showTotal: (total) => `${t('layout.workbench.共')} ${total} ${t('layout.workbench.项')}`,
    onChange: (page) => {
      donePaginationConfig.value.current = page;
      loadDoneData();
    }
  });

  // 监听待办数据变化，更新分页总数
  watch(todoData, () => {
    // 数据变化时重置到第一页
    todoPaginationConfig.value.current = 1;
  }, { deep: true });

  // 监听已办数据变化，更新分页总数
  watch(doneData, () => {
    // 数据变化时重置到第一页
    donePaginationConfig.value.current = 1;
  }, { deep: true });



  // 计算最终的加载状态
  const finalLoading = computed(() => {
    return props.loading || internalLoading.value;
  });

  // 刷新当前tab数据
  const handleRefresh = () => {
    if (activeKey.value === 'todo') {
      loadTodoData();
    } else {
      loadDoneData();
    }
  };

  // 暴露刷新方法给父组件
  defineExpose({
    refresh: handleRefresh,
  });

  // 计算创建时间到当前时间的停留时长（小时）
  const calculateDuration = (createTime?: string): string => {
    if (!createTime) {
      return '0小时';
    }
    // 解析创建时间
    const createDate = new Date(createTime);
    const now = new Date();

    // 计算时间差（毫秒）
    const diffMs = now.getTime() - createDate.getTime();

    // 转换为小时
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

    return `${diffHours}小时`;
  };

  // 处理待办项点击事件，实现跳转
  const handleTodoClick = (record: any) => {
    if (!record) {
      return;
    }
    // 根据设备类型选择跳转地址
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const targetUrl = isMobile ? record.mobileUrl : record.pcUrl;

    // 为已办项添加特殊处理逻辑
    if (activeKey.value === 'done') {
      // 仍然执行跳转，但可以添加额外的日志或其他处理
      const newTargetUrl = targetUrl.replace(/\/(add|edit)\/([^/]+)$/, '/detail/$2');
      // 提取URL中的路径部分
      try {
        // 创建URL对象来提取路径
        const urlObj = new URL(newTargetUrl);
        const path = urlObj.pathname;
        if (path) {
          router.push(path);
        }
      } catch (e) {
        // 如果不是标准URL格式，尝试直接使用
        if (newTargetUrl) {
          router.push(newTargetUrl);
        }
      }
      // window.open(newTargetUrl, '_self');
      return;
    }

    if (targetUrl) {
      // 提取URL中的路径部分
      try {
        const urlObj = new URL(targetUrl);
        const path = urlObj.pathname;
        if (path) {
          router.push(path);
        }
      } catch (e) {
        // 如果不是标准URL格式，尝试直接使用
        if (targetUrl) {
          router.push(targetUrl);
        }
      }
    }
  };



</script>
<style scoped lang="less">
  /* 待办列表容器样式 */
  .todo-list-container {
    background: @component-background;
    position: relative;
    display: flex;
    flex-direction: column;
    height: 100%;
    flex-shrink: 0;
  }

  /* 待办列表头部样式 */
  .todo-list-header {
    padding: 0px 8px;
  }

  /* 待办标题链接样式 */
  .todo-title-link {
    color: @primary-color;
    text-decoration: none;
    cursor: pointer;
    display: inline-block;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    transition: color 0.3s;

    &:hover {
      color: @primary-6;
    }

   
  }

  .todo-type {
    display: inline-block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap !important;
  }

  .todo-header-content {
    width: 100%;
    position: relative;
    :deep(.ant-tabs-tab) {
      display: flex !important;
      justify-content: center;
      align-items: center;
      min-width: 100px; 
      font-size: 16px;
    }
  }

  .todo-list-title {
    margin: 0;
    font-size: 17px;
    font-weight: 600;
  }

  .todo-refresh-btn {
    display: flex;
    align-items: center;
    position: absolute;
    top: 10px;
    right: 4px;
  }

  /* 待办列表内容样式 */
  .todo-list-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    margin: -16px 0 16px 16px;
    min-height: 0;
    
  }

  /* 待办标题截断样式 */
  .todo-title-ellipsis {
    text-overflow: ellipsis;
    white-space: nowrap;
    overflow: hidden;
  }

  /* 待办列表底部样式 */
  .todo-list-footer {
    position: absolute;
    bottom: 8px;
    right: 8px;
  }

  /* 全部按钮样式 */
  .todo-all-btn {
    margin: 0;
    color: #7f7f7f;
  }

  /* 表格样式调整 - 统一使用:deep()选择器确保样式优先级 */
  .todo-list-content {
    :deep(.ant-table) {
      border: none;
      font-size: 14px;
    }

    :deep(.ant-table-wrapper) {
      margin: 0;
      border: none;
      overflow: visible !important;
      max-height: none !important;
    }

    :deep(.ant-table-container) {
      overflow: visible !important;
      max-height: none !important;
    }

    :deep(.ant-table-body) {
      overflow: visible !important;
      max-height: none !important;
    }

    

    :deep(.ant-table-thead) {
      background-color: transparent;
    }

    :deep(.ant-table-thead > tr > th) {
      background-color: transparent;
      padding: 0px 36px;
      font-weight: 500;
      border: none;
      font-size: 16px;
      text-align: left !important;
    }

    :deep(.ant-table-tbody > tr > td) {
      border: none !important;
      white-space: normal !important;
      overflow: hidden !important;
      word-break: break-all;
      text-align: left !important;
      padding: 10px 36px;
    }

    :deep(.ant-table-row) {
      height: auto;
      min-height: 36px;
    }

    :deep(.ant-table-tbody > tr.ant-table-row) {
      border: none;
    }

    :deep(.ant-table-tbody > tr.ant-table-row:hover > td) {
      border: none;
      background-color: @item-hover-bg;
    }

    /* 已办项表格行样式 */
    :deep(.ant-table-tbody > tr.todo-row-done > td) {
      color: @text-color-secondary;
    }

    /* 已办项表格行悬停样式 */
    :deep(.ant-table-tbody > tr.todo-row-done.ant-table-row:hover > td) {
      border: none;
      background-color: lighten(@item-hover-bg, 5%);
    }
  }
</style>
