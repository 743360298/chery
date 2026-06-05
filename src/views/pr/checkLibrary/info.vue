<template>
  <div class="check-library-info">
    <BasicTable @register="registerTable" @fetch-success="handleTableFetchSuccess" :scroll="tableScroll">
      <!-- 头部标题栏 -->
      <template #tableTitle>
        <div class="header-section">
          <a-tooltip :title="fileName">
            <div class="header-title">{{ displayFileName }}</div>
          </a-tooltip>
          <div class="version-wrapper">
            <a-form :model="{}" layout="inline" style="display: inline-block">
              <a-form-item :label="t('main.pr.版本记录')" :label-col="{ span: 0 }" :wrapper-col="{ span: 24 }" class="version-form-item">
                <a-select
                  v-model:value="selectedVersion"
                  :disabled="historyLoading"
                  :placeholder="t('main.pr.历史版本记录')"
                  @change="handleVersionChange"
                  show-search
                  :show-arrow="true"
                  style="width: 120px"
                >
                  <a-select-option v-for="opt in versionOptions" :key="opt.value" :value="opt.value">
                    {{ opt.text }}
                  </a-select-option>
                </a-select>
              </a-form-item>
            </a-form>
          </div>
          <!-- <a-button type="text" class="close-btn" @click="handleClose">
            <CloseOutlined />
          </a-button> -->
        </div>
      </template>

      <!-- 警告提示（仅编辑模式显示） -->
      <template #headerTop>
        <div v-if="(isEditMode || isConfirmMode) && showAlert" class="alert-section">
          <a-alert :message="t('main.pr.请确认表中检查点明细是否正确')" type="warning" show-icon closable @close="showAlert = false" />
        </div>
      </template>

      <!-- 底部按钮 -->
      <!-- <template #footer>

      </template> -->
    </BasicTable>
    <div class="footer-section bg-white">
      <!-- <a-space> -->
      <!-- 编辑模式：上传/更新后的确认 -->
      <template v-if="isEditMode || isConfirmMode">
        <a-button type="primary" :loading="saving" @click="handleSave" v-has="canConfirm" style="margin-right: 20px">
          {{ t('sys.btn.确认') }}
        </a-button>
        <a-button danger @click="handleDelete"> {{ t('sys.btn.取消') }} </a-button>
      </template>
      <!-- 详情模式：关闭 -->
      <template v-else>
        <a-button @click="handleClose"> {{ t('sys.btn.关闭') }} </a-button>
      </template>
      <!-- </a-space> -->
    </div>
  </div>
</template>

<script setup lang="ts">
  /* eslint-disable max-lines */
  import { ref, computed, onMounted, nextTick, watch } from 'vue';
  import dayjs from 'dayjs';
  import { useRoute, useRouter } from 'vue-router';
  import { message, Modal } from 'ant-design-vue';
  import { getPCheckLibraryDetail, editPCheckLibraryDetail, getPCheckLibraryHistory } from './api';
  import microHelper from '@/utils/microHelper';
  import { useUserStoreWithOut } from '@/store/modules/user';
  import { BasicTable, useTable } from '@/components/Table';
  import type { BasicColumn } from '@/components/Table';
  import { useI18n } from '@/hooks/web/useI18n';
  // @ts-ignore
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';

  //按钮权限
  const canConfirm = 'cssz:pr_checkLiprary:save';

  const { t } = useI18n();

  defineOptions({
    name: 'CheckLibraryDetail',
  });

  // table scroll config (y may accept CSS calc string; cast to any to satisfy TS)
  const tableScroll = {
    y: `calc(100vh - 400px)`,
  } as any;

  const route = useRoute();
  const router = useRouter();
  // const { setTitle } = useTabs(); // 页签标题由微前端框架自动处理
  const userStore = useUserStoreWithOut();

  // 路由参数
  const id = route.params.id as string;
  const fileName = ref<string>('');
  const versionFromQuery = ref<string>('');
  // 如果页面是由上传/更新跳转而来，记录来源信息，便于在切换历史版本时判断是否需要回到确认（edit）模式
  const confirmOrigin = ref<{ id: string; fromUpload: boolean; fromUpdate: boolean }>({ id: '', fromUpload: false, fromUpdate: false });
  const type = computed(() => route.params.type as string);

  // 新增：标识最新版本是否未确认（通过历史列表第一条的 isNew=0 判断）
  const latestIsUnconfirmed = ref(false);
  // 新增：从路由保存的 rootId 和 newVersionId
  const routeRootId = ref<string | undefined>(undefined);
  const routeNewVersionId = ref<string | undefined>(undefined);

  // 数据
  const tableData = ref<any[]>([]);
  const saving = ref(false);
  const showAlert = ref(true); // 控制警告提示的显示

  // 历史版本相关
  const historyList = ref<any[]>([]);
  const historyLoading = ref(false);
  const selectedVersion = ref<string>('');

  // 计算属性
  const isEditMode = computed(() => type.value === 'edit');

  // 确认模式：上传/更新后进入的确认页面，字段只读但显示确认和取消按钮
  const isConfirmMode = computed(() => {
    // 如果是从上传/更新跳转过来的（通过检查 query 中是否有 fromUpload 或 fromUpdate 标记）
    return route.query.fromUpload === 'true' || route.query.fromUpdate === 'true';
  });

  // 显示的文件名（最多20个字符）
  const displayFileName = computed(() => {
    if (!fileName.value) return '';
    if (fileName.value.length <= 20) return fileName.value;
    return fileName.value.substring(0, 20) + '...';
  });

  // 将 historyList 转换为 options 格式
  const versionOptions = computed(() => {
    return historyList.value.map((item) => ({
      text: `V${item.version}`,
      value: item.id,
    }));
  });

  const buildTabTitle = (name: string, version?: string | number) => {
    let baseTitle = name || t('main.pr.检查事项详情');
    if (baseTitle && baseTitle.length > 15) {
      baseTitle = baseTitle.substring(0, 15) + '...';
    }
    if (version !== undefined && version !== null && version !== '') {
      return `${baseTitle}(V${version})`;
    }
    return baseTitle;
  };

  const setTabTitle = async () => {
    // 优先使用从路由参数传递的版本信息，其次使用历史记录中的版本
    let version = versionFromQuery.value;

    if (!version || version === 'new') {
      const current = historyList.value.find((item) => item.id === id);
      version = current?.version;
    }

    // 页签标题由微前端框架通过 query.tab 参数自动设置
    // await setTitle(buildTabTitle(fileName.value, version));
  };

  // Helper: ensure the version dropdown shows the current page's version (dropdown is for navigation only)
  const resetSelectedToCurrent = () => {
    // 只有在历史列表加载完成后才设置选中值，避免显示ID而不是版本号
    if (historyList.value.length > 0) {
      const currentVersion = historyList.value.find((item) => String(item.id) === String(id));
      if (currentVersion) {
        selectedVersion.value = currentVersion.id;
      } else if (historyList.value.length > 0) {
        selectedVersion.value = historyList.value[0].id;
      }
    }
    // 如果历史列表还没加载，保持 selectedVersion 为空，避免显示ID
  };

  // If route changes (navigating back to this page), ensure displayed selectedVersion matches current id
  watch(
    () => [route.params.id, route.query.fileName, route.query.version],
    () => {
      // update fileName/versionFromQuery from route if present
      fileName.value = (route.query.fileName as string) || fileName.value;
      versionFromQuery.value = (route.query.version as string) || versionFromQuery.value;
      // 只有在历史列表加载完成后才重置选中值
      if (historyList.value.length > 0) {
        resetSelectedToCurrent();
      }
    },
    { immediate: true }
  );

  // 表格列配置
  const tableColumns: BasicColumn[] = [
    {
      title: t('main.pr.序号'),
      dataIndex: 'index',
      key: 'index',
      align: 'center',
      width: 80,
      customRender: ({ index }) => index + 1,
    },
    {
      title: t('main.pr.检查点名称'),
      dataIndex: 'name',
      key: 'name',
      align: 'center',
      width: 200,
      ellipsis: true,
      customRender: ({ text }) => text,
    },
    {
      title: t('main.pr.必查项标识'),
      dataIndex: 'mandatory',
      key: 'mandatory',
      align: 'center',
      width: 100,
      customRender: ({ text }) => (text === '1' ? t('main.basic.是') : t('main.basic.否')),
    },
    {
      title: t('main.pr.检查程序'),
      dataIndex: 'checkProgram',
      key: 'checkProgram',
      align: 'left',
      width: 400,
      ellipsis: true,
      customRender: ({ text }) => text,
    },
    {
      title: t('main.pr.备注'),
      dataIndex: 'remark',
      key: 'remark',
      align: 'left',
      width: 300,
      ellipsis: true,
      customRender: ({ text }) => text,
    },
  ];

  // 注册表格：启用分页，使用 getPCheckLibraryDetail 接口（会自动传递 pageNo/pageSize）
  const [registerTable, tableAction] = useTable({
    columns: tableColumns,
    useSearchForm: false,
    showTableSetting: false,
    showIndexColumn: false,
    bordered: true,
    // 启用分页，默认 fetchSetting 中 pageField=sizeField 为 pageNo/pageSize
    pagination: true,
    rowKey: 'id',
    canResize: false,
    // 立即请求以加载第一页
    immediate: true,
    // 将 api 绑定到分页请求中，BasicTable 会传入 pageNo/pageSize 等参数
    api: (params: Record<string, any>) => {
      return getPCheckLibraryDetail({
        id,
        ...(params || {}),
      });
    },
    actionColumn: undefined,
  });

  // 处理表格请求成功后同步本地数据并提取元信息（fileName/version）
  const handleTableFetchSuccess = async () => {
    try {
      const raw = tableAction.getRawDataSource();
      const items = tableAction.getDataSource() || [];
      // 确保 mandatory 字段为字符串
      tableData.value = (items || []).map((item: any) => ({ ...item, mandatory: String(item.mandatory || '0') }));

      const backendFileName = (raw && (raw.fileName || raw.result?.fileName)) || null;
      const backendVersion = (raw && (raw.version || raw.result?.version)) || null;
      if (backendFileName) {
        fileName.value = backendFileName;
      }
      if (backendVersion && backendVersion !== versionFromQuery.value) {
        versionFromQuery.value = backendVersion;
        await setTabTitle();
      }
    } catch (e) {
      // 忽略回调错误
    }
  };

  // 获取当前时间字符串
  const getCurrentTime = () => dayjs().format('YYYY-MM-DD HH:mm:ss');

  // 内部关闭函数（实际执行关闭操作）
  const doClose = async () => {
    try {
      // 使用 microHelper 关闭当前页签
      await microHelper.closeCurrent();
    } catch (error) {
      // 如果 microHelper 失败，尝试使用 router 返回
      router.back();
    }
  };

  // 保存数据
  const handleSave = async () => {
    if (!id) {
      message.error(t('main.pr.缺少必要参数'));
      return;
    }

    // 验证必填项
    for (let i = 0; i < tableData.value.length; i++) {
      const item = tableData.value[i];
      if (!item.name || !item.name.trim()) {
        message.error(t('main.pr.检查点名称不能为空', { rowIndex: i + 1 }));
        return;
      }

      if (item.mandatory !== '0' && item.mandatory !== '1') {
        message.warning(t('main.pr.必查项标识必须选择是或否', { rowIndex: i + 1 }));
        return;
      }
    }

    saving.value = true;
    try {
      // 获取当前用户信息
      const userInfo = userStore.getUserInfo;
      const currentTime = getCurrentTime();

      // 封装成对象数组，格式与返回数据一致
      const params = tableData.value.map((item) => ({
        id: item.id,
        name: item.name,
        mandatory: item.mandatory,
        checkProgram: item.checkProgram || '',
        remark: item.remark || '',
        parentId: id, // 父id就是跳转时传的id
        updateBy: userInfo.username || '', // 更新人
        updateTime: currentTime, // 更新时间
        sysOrgCode: userInfo.orgCode || '', // 更新人部门
        // 保留原有字段（如果存在）
        createBy: item.createBy || '',
        createTime: item.createTime || '',
        delFlag: item.delFlag !== undefined ? item.delFlag : 0,
      }));

      await editPCheckLibraryDetail(params);
      message.success(t('main.basic.保存成功'));
      // 保存成功后刷新数据（使用表格 action）
      try {
        await tableAction.reload();
      } catch (e) {
        // ignore
      }
      // 触发列表页刷新
      await microHelper.reloadPage('PRCheckLibrary');
      // 关闭页面
      await microHelper.closeCurrent();
    } catch (error) {
      message.error(t('main.pr.保存失败请稍后再试'));
    } finally {
      saving.value = false;
    }
  };

  // 获取历史版本记录
  const fetchHistory = async () => {
    if (!id) {
      return;
    }

    historyLoading.value = true;
    try {
      const response = await getPCheckLibraryHistory(id);
      let historyData: any[] = [];

      // 处理返回数据
      if (response && Array.isArray(response)) {
        historyData = response;
      } else if (response?.result && Array.isArray(response.result)) {
        historyData = response.result;
      } else if (response?.data && Array.isArray(response.data)) {
        historyData = response.data;
      }

      // 按版本号降序排序（最新版本在前）
      historyList.value = historyData.sort((a, b) => (b.version || 0) - (a.version || 0));

      // 如果后端历史列表中没有当前页面对应的 id（例如新上传的版本尚未包含在列表中），
      // 则在列表前端插入一条基于路由或后端返回的当前版本信息，确保下拉能正确选中和展示
      const hasCurrent = historyList.value.some((item) => String(item.id) === String(id));
      if (!hasCurrent && versionFromQuery.value) {
        historyList.value.unshift({
          id,
          version: versionFromQuery.value,
          fileName: fileName.value || '',
        } as any);
      }

      // 检查最新版本是否未确认（历史列表第一条的 isNew=0 表示未确认）
      if (historyList.value.length > 0) {
        latestIsUnconfirmed.value = Number(historyList.value[0].isNew) === 0;
      }

      // 如果路由中有 rootId，保存到组件状态
      if (route.query.rootId) {
        routeRootId.value = String(route.query.rootId);
        // 可选：如果前端插入的当前版本项没有 rootId，给它注入
        if (historyList.value.length && !historyList.value[0].rootId) {
          historyList.value[0].rootId = routeRootId.value;
        }
      }
      routeNewVersionId.value = route.query.newVersionId as string | undefined;

      // 设置当前选中的版本为当前id对应的版本
      const currentVersion = historyList.value.find((item) => String(item.id) === String(id));
      if (currentVersion) {
        selectedVersion.value = currentVersion.id;
      } else if (historyList.value.length > 0) {
        selectedVersion.value = historyList.value[0].id;
      }

      // 确保版本选择器显示正确的值
      resetSelectedToCurrent();
    } catch (error) {
    } finally {
      historyLoading.value = false;
    }
  };

  // 版本切换处理
  const handleVersionChange = (versionId: string) => {
    const selectedItem = historyList.value.find((item) => item.id === versionId);
    if (!selectedItem) {
      return;
    }

    // 如果选择的是当前版本，不进行跳转
    if (selectedItem.id === id) {
      return;
    }

    const targetFileName = selectedItem.fileName || fileName.value;
    const tabTitle = buildTabTitle(targetFileName, selectedItem.version);

    // 决定跳转到详情页还是回到确认（编辑）模式：
    // - 如果该版本是来自当前页面的上传/更新（confirmOrigin），则回到 edit/确认模式
    // - 如果该版本是新上传/更新的版本（newVersionId），也回到 edit/确认模式
    // - 如果选择的是历史记录第一条且 isNew=0（未确认的最新版本），也回到 edit/确认模式
    // - 否则使用 detail 模式（只读）
    const isConfirmOriginVersion =
      String(confirmOrigin.value.id) === String(selectedItem.id) && (confirmOrigin.value.fromUpload || confirmOrigin.value.fromUpdate);

    // 检查是否是新上传/更新的版本
    const newVersionId = route.query.newVersionId as string;
    const isNewVersion = newVersionId && String(selectedItem.id) === String(newVersionId);

    // 检查是否选择的是历史记录第一条且 isNew=0（未确认的最新版本）
    const isFirstItemAndUnconfirmed =
      historyList.value.length > 0 && String(historyList.value[0].id) === String(selectedItem.id) && Number(historyList.value[0].isNew) === 0;

    // 决定是否进入编辑模式
    const shouldEdit = isConfirmOriginVersion || isNewVersion || isFirstItemAndUnconfirmed;

    microHelper.forcePush({
      name: 'CheckLibraryDetail',
      params: {
        type: shouldEdit ? 'edit' : 'detail',
        id: selectedItem.id,
      },
      query: {
        fileName: targetFileName,
        tab: tabTitle,
        version: selectedItem.version, // 添加版本信息，与上传跳转保持一致
        // 确保与上传跳转的参数逻辑完全一致
        fromUpload: shouldEdit ? 'false' : 'false', // 历史版本跳转都不是上传操作
        fromUpdate: shouldEdit ? 'true' : 'false', // 确认模式都标记为更新操作
        // 传递新版本ID，确保路径一致性
        newVersionId: selectedItem.id, // 总是传递当前选中版本的ID，与上传跳转保持一致
        rootId: routeRootId.value, // 传递 rootId 用于跨版本识别
      },
    });
    // 无论用户选中了哪个历史版本，保持下拉显示为当前页面对应的版本（下拉仅用于跳转，不用于改变当前绑定）
    selectedVersion.value = id;
  };

  // 关闭页面
  const handleClose = async () => {
    // 如果是编辑模式，先保存数据
    if (isEditMode.value || isConfirmMode.value) {
      await handleSave();
      return; // handleSave 内部会调用 doClose 关闭页面
    }

    // 非编辑模式直接关闭
    await doClose();
  };

  // 删除当前文件
  const handleDelete = () => {
    if (!id) {
      message.error(t('main.pr.缺少必要参数'));
      return;
    }
    Modal.confirm({
      title: t('main.basic.提示'),
      content: t('main.pr.确定要取消保存文件'),
      okText: t('sys.btn.取消'),
      cancelText: t('sys.btn.确认'),
      okType: 'default',
      okButtonProps: {
        danger: true,
      },
      cancelButtonProps: {
        type: 'primary',
        danger: false,
      },
      centered: true,
      onCancel: async () => {
        try {
          //await deletePCheckLibrary(id);
          // 删除成功后直接关闭当前页签，不走 handleClose 的保存逻辑以避免触发编辑跳转
          await microHelper.reloadPage('PRCheckLibrary');
          await doClose();
        } catch (error) {}
      },
    });
  };

  // 初始化
  onMounted(async () => {
    // 从路由参数获取数据
    fileName.value = (route.query.fileName as string) || '检查事项详情';
    versionFromQuery.value = (route.query.version as string) || '';
    // 记录是否为上传/更新跳转而来，保留用于切换历史版本时判断是否应回到确认模式
    confirmOrigin.value.id = id;
    confirmOrigin.value.fromUpload = route.query.fromUpload === 'true';
    confirmOrigin.value.fromUpdate = route.query.fromUpdate === 'true';

    // 如果有新版本ID，说明这是新上传/更新的版本，也应该显示确认按钮
    const newVersionId = route.query.newVersionId as string;
    if (newVersionId && String(id) === String(newVersionId)) {
      confirmOrigin.value.fromUpload = route.query.fromUpload === 'true';
      confirmOrigin.value.fromUpdate = route.query.fromUpdate === 'true';
    }

    if (!id) {
      message.error(t('main.pr.缺少必要参数'));
      return;
    }

    await nextTick();
    // 尝试触发表格加载并同步必要的元信息
    try {
      await tableAction.reload();
      await handleTableFetchSuccess();
    } catch (e) {
      // ignore
    }
    // 立即设置页签标题（不再限制只在确认模式下）
    await setTabTitle();
    // 获取历史版本记录（在设置标题后获取，以确保版本信息正确）
    await fetchHistory();
  });
</script>

<style lang="less" scoped>
  .check-library-info {
    height: calc(100vh - 142px);
    display: flex;
    flex-direction: column;
    //background: #fff;
    margin: 16px;

    .header-section {
      display: flex;
      justify-content: center;
      align-items: center;
      // padding: 0 0 16px 0;
      // border-bottom: 1px solid #e8e8e8;
      position: relative;
      // margin-bottom: 16px;
      width: 100%; // 占满插槽宽度

      .header-title {
        // padding-top: 15px;
        font-size: 20px;
        font-weight: 600;
        text-align: center;
      }

      .version-wrapper {
        position: absolute;
        right: 80px;
        top: 50%;
        transform: translateY(-50%);
        display: flex;
        align-items: center;
        gap: 8px;

        .version-form-item {
          :deep(.ant-col) {
            flex: none;
            max-width: none;
            width: auto;
          }

          :deep(.ant-form-item) {
            margin-bottom: 0;
            display: flex;
            align-items: center;
          }

          :deep(.ant-form-item-label) {
            padding: 0;
            margin-right: 8px;
            flex: none;
            width: auto;
          }

          :deep(.ant-form-item-control) {
            flex: none;
            width: auto;
          }

          :deep(.ant-select) {
            width: 120px;
            min-width: 120px;
          }
        }
      }

      .close-btn {
        font-size: 20px;
        color: #666;
        padding-right: 40px;
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        position: absolute;
        right: 0;
        top: 50%;
        transform: translateY(-50%);

        &:hover {
          //color: #1890ff;
          //background-color: #f0f0f0;
          border-radius: 4px;
        }
      }
    }

    .alert-section {
      margin-bottom: 16px;
    }

    // .table-section {
    //   flex: 1;
    //   overflow: auto;
    //   padding: 0;
    //   margin-bottom: 0;
    // }

    .footer-section {
      display: flex;
      justify-content: center;
      margin: 16px 0;
      padding: 16px 0;
      //border-top: 1px solid #e8e8e8;
      //background: #fff;
      // margin-top: 16px;
      // margin-bottom: 16px;
    }
  }

  :deep(.ant-table) {
    .ant-table-thead > tr > th {
      //background-color: #fafafa;
      font-weight: 600;
    }

    .ant-table-tbody > tr > td {
      padding: 12px 16px;
      height: 54px; // 固定行高
      overflow: hidden; // 确保内容不溢出
    }
  }

  // 标题样式：超出隐藏
  .header-title {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 100%;
  }
</style>

<style lang="less">
  // 检查程序列样式：最多显示两行，超出隐藏
  // 必须是非 scoped 样式，因为是通过 h 函数动态渲染的 class
  .check-program-cell {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-overflow: ellipsis;
    word-break: break-word;
    white-space: pre-wrap;
    line-height: 22px;
    max-height: 44px; // 两行的高度（22px * 2）
    width: 100%; // 确保宽度占满
  }
</style>
