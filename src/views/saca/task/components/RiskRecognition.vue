<template>
  <cs-card :title="title" :showExtra="true">
    <template #extra>
      <!-- cs-card 标题行的插槽 -->
    </template>
    <div>
      <div class="flex justify-end mb-2 top-button">
        <a-button v-if="!disabled" type="primary" danger @click="handleTopRisk">{{ t('main.saca.TOP风险识别') }}</a-button>
      </div>
      <a-alert v-if="true" :message="t('main.saca.请识别并筛选TOP10风险项最多选取10条')" type="warning" show-icon closable class="mb-2 tishi-alert" />
      <BasicTable @register="registerTable">
        <!--字段回显插槽-->
        <template v-slot:bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'riskWarningLevel_dictText'">
            <Tag :color="getRiskWarningLevelColer(record)" style="padding: 0 15px">
              {{ record.riskWarningLevel_dictText }}
            </Tag>
          </template>

          <template v-if="column.dataIndex === 'topAttentType_dictText'">
            <Tag :color="getTopAttent(record)" style="padding: 0 15px">
              {{ record.topAttentType_dictText }}
            </Tag>
          </template>
        </template>
        <!--操作栏-->
        <template #action="{ record }">
          <TableAction :actions="getTableAction(record)" :dropDownActions="getDropDownAction(record)" />
        </template>
      </BasicTable>

      <slot name="tableWrapper"></slot>
    </div>
  </cs-card>

  <!-- <a-modal v-model:open="open" :title="t('main.saca.风险清单库')" @ok="handleOk" width="100%" wrap-class-name="full-modal"> //全屏 -->
  <a-modal
    v-model:open="open"
    :title="t('main.saca.风险清单库')"
    @ok="handleOk"
    width="100%"
    class="risk-recognition-modal"
    :bodyStyle="{
      height: '100vh',
      overflowY: 'auto', // 确保内容超出时出现滚动条
    }"
  >
    <RiskInventory v-model="selectData" :max-length="10" />
  </a-modal>
</template>

<script name="RiskRecognition" lang="ts" setup>
  import { computed, h, reactive, ref } from 'vue';
  import { Tooltip, Alert as AAlert, Button as AButton } from 'ant-design-vue';
  import CsCard from '@/components/CsCard/index.vue';
  import { BasicTable, BasicColumn, TableAction, ActionItem } from '@/components/Table';
  import { useListPage } from '@/hooks/system/useListPage';
  import { useI18n } from '@/hooks/web/useI18n';
  // import RiskInventory from '../components/inventory/index.vue';
  import RiskInventory from '../components/TOPRisk/index.vue';
  import { getDictItemsFromCache } from '@/utils/dict';
  import { render } from '@/utils/common/renderUtils';
  import { useRoute } from 'vue-router';
  import { Tag } from 'ant-design-vue';

  const { t } = useI18n();

  // 路由参数获取
  const route = useRoute();
  const id = route.params.id; // 表单ID

  // 定义组件接收的props
  const props = defineProps({
    // 标题
    title: {
      type: String,
      default: '风险识别',
    },
    // 风险识别数据
    modelValue: {
      type: [Object, Array],
      default: () => [],
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    maxLength: {
      type: Number,
      default: Infinity,
    },
  });

  const dataSource = computed(() => props.modelValue);
  const disabled = computed(() => props.disabled);

  // 定义 Emits
  const emit = defineEmits(['update:modelValue']);

  /**
   * 删除风险
   */
  function deleteRisk(record) {
    emit(
      'update:modelValue',
      dataSource.value.filter((item) => item.id !== record.id)
    );
  }

  /**
   * 表格操作栏所有按钮配置
   */
  function buildActionList(record) {
    const actions: ActionItem[] = [];

    actions.push({
      label: t('sys.btn.删除'),
      onClick: () => deleteRisk(record),
      // auth: 'Rt:Rt:detail',
    });

    return actions;
  }

  // 将表格操作栏所有按钮配置分类为常驻按钮和下拉按钮
  function splitActions(actions: ActionItem[]) {
    // 如果按钮刚好是两个，判断一下第二个按钮的label属性是几个字符，如果是4个及以上就放到更多里面，如果不是则两个按钮正常现在常驻
    if (actions.length === 2) {
      const secondLabel = actions[1].label as string;
      if (secondLabel && secondLabel.length >= 4) {
        return {
          actions: actions.slice(0, 1),
          dropDownActions: actions.slice(1),
        };
      }
      return {
        actions,
        dropDownActions: [],
      };
    }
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

  // 获取表格操作栏‘常驻按钮’-通过splitActions方法分类后，返回常驻操作栏按钮
  function getTableAction(record): ActionItem[] {
    const allActions = buildActionList(record);
    return splitActions(allActions).actions;
  }

  // 获取表格操作栏’下拉按钮‘-通过splitActions方法分类后，返回下拉操作栏按钮
  function getDropDownAction(record): ActionItem[] {
    const allActions = buildActionList(record);
    return splitActions(allActions).dropDownActions;
  }

  // 定义表格列配置
  const columns: BasicColumn[] = [
    {
      title: t('main.index.一级风险名称'),
      align: 'center',
      dataIndex: 'level1Code_dictText',
      ellipsis: true,
      width: 200,
    },
    {
      title: t('main.index.二级风险名称'),
      align: 'center',
      dataIndex: 'level2Code_dictText',
      ellipsis: true,
      width: 200,
    },
    {
      title: t('main.index.三级风险名称'),
      align: 'center',
      dataIndex: 'level3Code_dictText',
      ellipsis: true,
      width: 200,
    },
    {
      title: t('main.index.四级风险名称'),
      align: 'center',
      dataIndex: 'level4Name',
      ellipsis: true,
      width: 200,
    },
    // {
    //   title: t('main.index.风险主体类型'),
    //   align: 'center',
    //   dataIndex: 'mainBodyType',
    //   ellipsis: true,
    //   width: 150,
    //   customRender: ({ text }: { text?: string }) => {
    //     if (!text) {
    //       return '';
    //     }

    //     return render.renderSwitch(text, getDictItemsFromCache('main_body_type'));
    //   },
    // },
    {
      title: t('main.index.风险主体'),
      align: 'center',
      dataIndex: 'mainBodyText',
      ellipsis: true,
      width: 300,
    },
    {
      title: t('main.index.业务领域'),
      align: 'center',
      dataIndex: 'businessDomain',
      ellipsis: true,
      width: 150,
      customRender: ({ text }: { text?: string }) => {
        if (!text) {
          return '';
        }
        return render.renderSwitch(text, getDictItemsFromCache('business_domain'));
      },
    },
    {
      title: t('main.index.风险点等级'),
      align: 'center',
      dataIndex: 'riskWarningLevel_dictText',
      ellipsis: true,
      width: 100,
    },
    {
      title: t('main.index.TOP关注'),
      align: 'center',
      dataIndex: 'topAttentType_dictText',
      ellipsis: true,
      width: 100,
    },
    {
      title: t('main.index.高层关注'),
      align: 'center',
      dataIndex: 'isExecutiveAttent',
      ellipsis: true,
      width: 100,
      customRender: ({ text }) => {
        return render.renderSwitch(text, getDictItemsFromCache('whether'));
      },
    },
    {
      title: t('main.index.风险描述'),
      align: 'center',
      dataIndex: 'description',
      ellipsis: true,
      width: 250,
    },
  ];

  // 创建表格配置
  const { tableContext } = useListPage({
    tableProps: {
      columns: columns, // 表格列配置
      dataSource: dataSource as any, // 表格数据源
      showIndexColumn: true, // 显示序号列
      showTableSetting: false, // 隐藏表格右上角设置工具栏（刷新、密度、列设置等）
      showActionColumn: !disabled.value, // 隐藏操作列
      minHeight: 350,
      maxHeight: 350,
      pagination: {
        pageSize: 5,
        pageSizeOptions: ['5', '10', '20', '50'],
      }, // 表格操作栏配置
      actionColumn: {
        width: 80,
        fixed: 'right',
        title: t('layout.company.操作'),
        align: 'left', // ✅ 在这里设置对齐方式
        customHeaderCell: () => ({
          class: 'kcp-table-action-header',
        }),
      },
    },
  });

  // 注册表格
  const [registerTable] = tableContext;

  const selectData = ref([]);

  const open = ref<boolean>(false);

  // TOP风险识别按钮点击事件
  const handleTopRisk = () => {
    const list = Array.isArray(dataSource.value) ? dataSource.value : [];
    // 拷贝一份当前父组件的数据，作为本次弹窗的初始选中
    selectData.value = list.map((item) => ({ ...item }));
    open.value = true;
  };
  const getRiskWarningLevelColer = (record) => {
    // const dictItems = getDictItemsFromCache('risk_warning_level');
    // console.log('dictItems', dictItems);
    switch (record.riskWarningLevel) {
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
        return 'success';
      default:
        return 'default';
    }
  };

  const getTopAttent = (record) => {
    // const dictItems = getDictItemsFromCache('top_attent_type');
    switch (record.topAttentType) {
      case 'annual':
        return 'warning';
      case 'region':
        return 'processing';
      case 'role':
        return 'success';
      default:
        return 'default';
    }
  };

  const handleOk = () => {
    const selectDataList = selectData.value.map((item) => ({
      riskId: item.id,
      sacaTaskId: id,
      ...item,
    }));
    emit('update:modelValue', selectDataList);
    open.value = false;
  };
</script>

<style lang="less">
  .tishi-alert,
  .top-button {
    margin: 0 16px;
  }
  .top-button {
    margin-bottom: 5px;
  }

  :deep(.full-modal) {
    .ant-modal {
      max-width: 100%;
      top: 0;
      padding-bottom: 0;
      margin: 0;
    }
    .ant-modal-content {
      display: flex;
      flex-direction: column;
      height: 100vh;
    }
    .ant-modal-body {
      flex: 1;
    }
  }
  :deep(.ant-table-thead th.kcp-table-action-header) {
    text-align: center !important;
  }
  .risk-recognition-modal {
    top: 50px;
  }
</style>
