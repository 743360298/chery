<template>
  <cs-card :title="t('main.pr.关联PR检查库')" :show-extra="true">
    <template #extra>
      <a-button v-if="props.showLinkButton && !props.disabled" type="primary" @click.stop="handleOpenModal">
        <PlusOutlined />{{ t('main.pr.关联') }}
      </a-button>
    </template>

    <div class="connect-pr-check-library-card">
      <div class="table-wrapper" ref="tableWrapperRef">
        <BasicTable v-if="selectedData.length > 0" @register="registerTable" :dataSource="selectedData">
          <template #action="{ record }">
            <div class="action-cell-center">
              <TableAction :actions="getTableAction(record)" :dropDownActions="getDropDownAction(record)" />
            </div>
          </template>
        </BasicTable>
      </div>

      <div v-if="selectedData.length === 0" class="empty-tip">
        <a-empty :description="t('main.pr.暂无关联的PR检查库，请点击关联按钮进行选择')" />
      </div>

      <a-form-item
        v-if="props.validationError"
        :help="props.validationError"
        :validate-status="props.validationError ? 'error' : undefined"
        class="connect-error-item"
      >
      </a-form-item>
    </div>

    <!-- 选择PR检查库弹窗 -->
    <ChoosePRCheckLibrary v-model="modalVisible" :default-selected-keys="selectedRowKeys" @confirm="handleConfirm" />
  </cs-card>
</template>

<script setup lang="ts">
  import { ref, computed, defineAsyncComponent, watch, reactive, h, nextTick, onMounted } from 'vue';
  import { Modal, Button } from 'ant-design-vue';
  // @ts-ignore
  import CsCard from '@/components/CsCard/index.vue';
  import { PlusOutlined } from '@ant-design/icons-vue';
  import { BasicTable, useTable, BasicColumn, TableAction, ActionItem } from '@/components/Table';
  import { detail as getProcessDetail } from '@/views/basic/businessProcess/api';
  import { list as getProcessTree } from '@/views/basic/businessProcess/api';
  import { preview } from '@/utils/file/preview';
  import { onDownload } from '@/utils/file/download';
  import { useI18n } from '@/hooks/web/useI18n';

  const ChoosePRCheckLibrary = defineAsyncComponent(() => import('./ChoosePRCheckLibrary.vue'));

  interface Props {
    modelValue?: any[];
    disabled?: boolean;
    validationError?: string;
    showLinkButton?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    modelValue: () => [],
    disabled: false,
    validationError: '',
    showLinkButton: true,
  });

  const { t } = useI18n();
  const emit = defineEmits(['update:modelValue', 'change']);

  // 选中的数据
  const selectedData = computed({
    get: () => props.modelValue || [],
    set: (val) => emit('update:modelValue', val),
  });

  // 选中的行键
  const selectedRowKeys = computed(() => {
    return selectedData.value.map((item) => item.id).filter(Boolean);
  });

  // 弹窗显示状态
  const modalVisible = ref(false);

  // 表格容器
  const tableWrapperRef = ref<HTMLElement | null>(null);

  // 流程名称缓存：key 为 record.id，value 为流程名称（响应式对象）
  const processNameMap = reactive<Record<string, string>>({});

  /**
   * 根据 businessDomainFull 获取流程名称
   * businessDomainFull 格式：如 "1990715299431817217/1990715518693253121"
   * 最后一部分是流程ID
   */
  const loadProcessName = async (record: any) => {
    const recordId = record.id;
    if (!recordId) return;

    // 如果已有缓存，直接返回
    if (processNameMap[recordId]) {
      return;
    }

    // 如果没有 businessDomainFull，使用 businessDomain 作为默认值
    if (!record.businessDomainFull) {
      processNameMap[recordId] = record.businessDomain || '-';
      return;
    }

    try {
      // 解析 businessDomainFull，获取最后一个ID（流程ID）
      const pathParts = record.businessDomainFull.split('/').filter(Boolean);
      if (pathParts.length === 0) {
        processNameMap[recordId] = record.businessDomain || '-';
        return;
      }

      const processId = pathParts[pathParts.length - 1];

      // 方法1：尝试通过详情接口获取
      try {
        const detailRes = await getProcessDetail(processId);
        const processData = detailRes?.result || detailRes?.data || detailRes;
        if (processData?.name) {
          processNameMap[recordId] = processData.name;
          return;
        }
      } catch {
        // 如果详情接口失败，尝试从流程树中查找
      }

      // 方法2：从流程树中查找
      if (record.businessDomain) {
        try {
          const treeRes = await getProcessTree({ businessDomain: record.businessDomain });
          const treeData = treeRes?.result || treeRes?.data || treeRes || [];

          // 递归查找流程节点
          const findNodeById = (nodes: any[], targetId: string): any => {
            for (const node of nodes) {
              if (node.id === targetId) {
                return node;
              }
              if (node.children && node.children.length > 0) {
                const found = findNodeById(node.children, targetId);
                if (found) return found;
              }
            }
            return null;
          };

          const processNode = findNodeById(Array.isArray(treeData) ? treeData : [], processId);
          if (processNode?.name) {
            processNameMap[recordId] = processNode.name;
            return;
          }
        } catch {
          // 如果流程树查询也失败，使用默认值
        }
      }

      // 如果都失败了，使用 businessDomain 或 '-'
      processNameMap[recordId] = record.businessDomain || '-';
    } catch {
      processNameMap[recordId] = record.businessDomain || '-';
    }
  };

  /**
   * 获取流程名称显示（响应式）
   */
  const getProcessNameDisplay = (record: any): string => {
    const recordId = record.id;
    if (!recordId) return '-';

    // 如果还没有加载，触发加载
    if (!processNameMap[recordId]) {
      loadProcessName(record);
      // 返回默认值，等待异步加载完成
      return '-';
    }

    return processNameMap[recordId] || '-';
  };

  // 监听 selectedData 变化，自动加载流程名称
  watch(
    () => selectedData.value,
    (newData) => {
      if (newData && newData.length > 0) {
        // 为每条记录加载流程名称
        newData.forEach((record) => {
          if (record.id && !processNameMap[record.id]) {
            loadProcessName(record);
          }
        });
      }
    },
    { immediate: true, deep: true }
  );

  // 表格列配置
  const tableColumns: BasicColumn[] = [
    {
      title: t('main.basic.序号'),
      dataIndex: 'index',
      key: 'index',
      align: 'center',
      width: 80,
      customRender: ({ index }) => index + 1,
    },
    {
      title: t('main.pr.文件名称'),
      dataIndex: 'fileName',
      key: 'fileName',
      align: 'center',
      width: 250,
      ellipsis: true,
      customRender: ({ record }) => {
        const text = record.fileName || '-';
        return h(
          Button,
          {
            type: 'link',
            // 让按钮撑满单元格并启用文本溢出省略
            style: {
              padding: 0,
              display: 'block',
              width: '100%',
              textAlign: 'center',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            },
            title: text,
            disabled: !getAttachmentInfo(record).attachmentId,
            onClick: () => handlePreview(record),
          },
          () =>
            h(
              'span',
              {
                style: {
                  display: 'inline-block',
                  width: '100%',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                },
              },
              text
            )
        );
      },
    },
    {
      title: t('main.pr.流程名称'),
      key: 'businessDomain',
      dataIndex: 'businessDomainLastName',
      align: 'center',
      width: 200,
      ellipsis: true,
    },
    {
      title: t('main.pr.版本'),
      dataIndex: 'version',
      key: 'version',
      align: 'center',
      width: 100,
      ellipsis: true,
      customRender: ({ text }) => {
        if (text === undefined || text === null || text === '') {
          return '-';
        }
        const versionNum = Number(text);
        if (Number.isNaN(versionNum)) {
          return text;
        }
        return `V${versionNum}`;
      },
    },
    {
      title: t('main.basic.操作'),
      key: 'action',
      align: 'center',
      width: 150,
      fixed: 'right',
      slots: { customRender: 'action' },
    },
  ];

  const [registerTable] = useTable({
    columns: tableColumns,
    useSearchForm: false,
    showTableSetting: false,
    showIndexColumn: false,
    bordered: true,
    pagination: false,
    canResize: false,
    size: 'small',
    immediate: false,
  });

  const updateHorizontalScrollState = async () => {
    await nextTick();
    const wrapper = tableWrapperRef.value;
    if (!wrapper) return;
    const body = wrapper.querySelector('.ant-table-body') as HTMLElement | null;
    if (!body) return;
    const hasOverflow = body.scrollWidth - body.clientWidth > 1;
    if (hasOverflow) {
      body.classList.remove('no-x-scroll');
    } else {
      body.classList.add('no-x-scroll');
    }
  };

  onMounted(() => {
    updateHorizontalScrollState();
  });

  // 操作构建器：返回 actions 与下拉 actions（与 RtUploadFile 风格一致）
  function buildActionList(record: any): ActionItem[] {
    const actions: ActionItem[] = [];
    actions.push({
      label: t('sys.btn.下载'),
      onClick: () => {
        if (!getAttachmentInfo(record).attachmentId) return;
        handleDownload(record);
      },
    });
    if (!props.disabled) {
      actions.push({
        label: t('main.btn.删除'),
        onClick: () => handleRemove(record),
      });
    }
    return actions;
  }

  function splitActions(actions: ActionItem[]) {
    if (!actions || actions.length <= 3) {
      return { actions: actions || [], dropDownActions: [] as ActionItem[] };
    }
    return { actions: actions.slice(0, 1), dropDownActions: actions.slice(1) };
  }

  function getTableAction(record: any) {
    return splitActions(buildActionList(record)).actions;
  }

  function getDropDownAction(record: any) {
    return splitActions(buildActionList(record)).dropDownActions;
  }

  /**
   * 打开选择弹窗
   */
  const handleOpenModal = () => {
    if (props.disabled) return;
    modalVisible.value = true;
  };

  /**
   * 确认选择
   */
  const handleConfirm = (data: { selectedRowKeys: string[]; selectedRows: any[] }) => {
    // 合并已选中的数据，避免重复
    const existingIds = new Set(selectedData.value.map((item) => item.id));
    const newRows = data.selectedRows.filter((row) => !existingIds.has(row.id));
    const updatedData = [...selectedData.value, ...newRows];
    // 直接 emit update:modelValue 确保父组件能接收到更新
    emit('update:modelValue', updatedData);
    emit('change', updatedData);
  };

  /**
   * 移除选中的项
   */
  const handleRemove = (record: any) => {
    if (props.disabled) return;
    Modal.confirm({
      title: t('main.basic.提示'),
      content: t('main.pr.确认移除该关联PR检查库吗？'),
      onOk: () => {
        const updatedData = selectedData.value.filter((item) => item.id !== record.id);
        // 直接 emit update:modelValue 确保父组件能接收到更新
        emit('update:modelValue', updatedData);
        emit('change', updatedData);
      },
    });
  };

  const getAttachmentInfo = (record: any) => {
    // checkFiles 可能为对象或数组，优先取数组首个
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

  const handlePreview = (record: any) => {
    const { attachmentId } = getAttachmentInfo(record);
    if (!attachmentId) return;
    preview(attachmentId);
  };

  const handleDownload = (record: any) => {
    const { attachmentId, attachmentName } = getAttachmentInfo(record);
    if (!attachmentId) return;
    onDownload(attachmentId, attachmentName);
  };

  watch(
    () => selectedData.value,
    () => {
      updateHorizontalScrollState();
    },
    { deep: true }
  );
</script>

<style scoped lang="less">
  .connect-pr-check-library-card {
    .table-wrapper {
      padding: 0;
      padding-right: 8px;
    }

    :deep(.ant-table-resize-handle) {
      right: 0;
    }

    .empty-tip {
      padding: 40px 0;
      text-align: center;
    }
  }

  :deep(.ant-table-body.no-x-scroll) {
    overflow-x: hidden;
  }

  .action-cell-center {
    display: flex;
    justify-content: center;
  }

  .error-tip {
    margin-top: 8px;
    color: #ff4d4f;
  }
</style>
