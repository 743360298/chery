<!-- PR任务管理列表 -->
<template>
  <a-layout class="p-[16px]">
    <a-layout-content class="bg-white m-0 min-h-[280px]">
      <!--引用表格-->
      <BasicTable @register="registerTable">
        <!--插槽:table标题-->
        <!-- <template #tableTitle>
          <a-button type="primary" preIcon="ant-design:plus-outlined" @click="handleAdd"> 新建 </a-button>
        </template> -->
        <!--操作栏-->
        <template #action="{ record }">
          <TableAction :actions="getTableAction(record)" :dropDownActions="getDropDownAction(record)" />
        </template>
        <!--字段回显插槽-->
        <template v-slot:bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'coding'">
            <a-button type="link" @click="handleProjectCodeClick(record)" style="padding: 0" :title="record.coding">
              {{ record.coding }}
            </a-button>
          </template>
        </template>
      </BasicTable>
    </a-layout-content>
  </a-layout>
</template>

<script lang="ts">
  export default {
    name: 'PRTaskList',
  };
</script>

<script setup lang="ts">
  import { ref, onMounted, nextTick, onActivated } from 'vue';
  import { BasicTable, TableAction, ActionItem } from '@/components/Table';
  import { useListPage } from '@/hooks/system/useListPage';
  import { getPRPlanList, getRegOrgTree } from '../plan/api';
  import { columns } from '../plan/data';
  import microHelper from '@/utils/microHelper';
  import { useI18n } from '@/hooks/web/useI18n';

  // 完整的树形数据
  const orgTreeData = ref<any[]>([]);
  // 区域选项列表
  const regionOptions = ref<Array<{ label: string; value: string }>>([]);
  // 国家选项列表
  const countryOptions = ref<Array<{ label: string; value: string }>>([]);
  // 子公司选项列表
  const companyOptions = ref<Array<{ label: string; value: string }>>([]);
  // 作战单元选项列表
  const unitOptions = ref<Array<{ label: string; value: string }>>([]);
  const { t } = useI18n();

  // 递归查找指定节点
  const findNodeByCode = (items: any[], targetCode: string, targetType?: number): any => {
    for (const item of items) {
      if (item.unitCode === targetCode && (!targetType || item.type === targetType)) {
        return item;
      }
      if (item.children && Array.isArray(item.children)) {
        const found = findNodeByCode(item.children, targetCode, targetType);
        if (found) return found;
      }
    }
    return null;
  };

  // 筛选指定类型的所有节点（递归）
  const filterByType = (items: any[], targetType: number): any[] => {
    const result: any[] = [];
    items.forEach((item) => {
      if (item.type === targetType) {
        result.push({
          label: item.title,
          value: item.unitCode,
        });
      }
      if (item.children && Array.isArray(item.children)) {
        result.push(...filterByType(item.children, targetType));
      }
    });
    return result;
  };

  // 根据大区筛选国家列表
  const filterCountriesByRegion = (regionUnitCode: string) => {
    if (!regionUnitCode || !orgTreeData.value.length) {
      countryOptions.value = [];
      companyOptions.value = [];
      unitOptions.value = [];
      return;
    }
    const regionNode = findNodeByCode(orgTreeData.value, regionUnitCode, 1);
    if (!regionNode || !regionNode.children) {
      countryOptions.value = [];
      companyOptions.value = [];
      unitOptions.value = [];
      return;
    }
    countryOptions.value = filterByType(regionNode.children, 2);
    companyOptions.value = [];
    unitOptions.value = [];
  };

  // 根据国家筛选子公司列表
  const filterCompaniesByCountry = (countryUnitCode: string) => {
    if (!countryUnitCode || !orgTreeData.value.length) {
      companyOptions.value = [];
      unitOptions.value = [];
      return;
    }
    const countryNode = findNodeByCode(orgTreeData.value, countryUnitCode, 2);
    if (!countryNode || !countryNode.children) {
      companyOptions.value = [];
      unitOptions.value = [];
      return;
    }
    companyOptions.value = filterByType(countryNode.children, 3);
    unitOptions.value = [];
  };

  // 根据子公司筛选作战单元列表
  const filterUnitsByCompany = (companyUnitCode: string) => {
    if (!companyUnitCode || !orgTreeData.value.length) {
      unitOptions.value = [];
      return;
    }
    const companyNode = findNodeByCode(orgTreeData.value, companyUnitCode, 3);
    if (!companyNode || !companyNode.children) {
      unitOptions.value = [];
      return;
    }
    unitOptions.value = filterByType(companyNode.children, 4);
  };

  // 获取组织树数据
  const fetchRegionOptions = async () => {
    try {
      const res = await getRegOrgTree();
      let data = res;
      if (res && typeof res === 'object' && !Array.isArray(res)) {
        data = res.result || res.data || res;
      }
      if (data && Array.isArray(data)) {
        orgTreeData.value = data;
        regionOptions.value = data
          .filter((item: any) => String(item.type) === '1')
          .map((item: any) => ({
            label: item.title,
            value: item.unitCode,
          }));
      }
    } catch (error) {
      // 静默处理错误
    }
  };

  // PR任务列表查询参数处理（所有参数都作为 query 参数）
  const getPRTaskListParams = (record) => {
    const params: Record<string, any> = { ...record };

    // 计划审视期间-搜索（后端要求拆开两个字段传）
    if (record.planAuditPeriod && Array.isArray(record.planAuditPeriod)) {
      const [planAuditPeriodStart, planAuditPeriodEnd] = record.planAuditPeriod;
      if (planAuditPeriodStart) params.planAuditPeriodStart = planAuditPeriodStart;
      if (planAuditPeriodEnd) params.planAuditPeriodEnd = planAuditPeriodEnd;
    }

    // 计划启动时间-搜索（后端要求拆开两个字段传）
    if (record.planStartTimeRange && Array.isArray(record.planStartTimeRange)) {
      const [planStartTimeStart, planStartTimeEnd] = record.planStartTimeRange;
      if (planStartTimeStart) params.planStartTimeStart = planStartTimeStart;
      if (planStartTimeEnd) params.planStartTimeEnd = planStartTimeEnd;
    }

    // 创建时间-搜索（后端要求拆开两个字段传）
    if (record.createTime && Array.isArray(record.createTime)) {
      const [createTime_begin, createTime_end] = record.createTime;
      if (createTime_begin) params.createTime_begin = createTime_begin;
      if (createTime_end) params.createTime_end = createTime_end;
    }

    // 删除原始日期范围字段（已拆分为独立字段）
    delete params.planAuditPeriod;
    delete params.planStartTimeRange;
    delete params.createTime;

    // 处理分页参数：useListPage 传递的是 pageNo 和 pageSize，需要转换为 current 和 size
    if (params.pageNo !== undefined) {
      params.current = params.pageNo;
      delete params.pageNo;
    }
    if (params.pageSize !== undefined) {
      params.size = params.pageSize;
      delete params.pageSize;
    }

    return params;
  };

  /**
   * 表格上下文
   */
  const { tableContext } = useListPage({
    tableProps: {
      api: async (params) => {
        const processedParams = getPRTaskListParams(params);
        const res = await getPRPlanList(processedParams);
        return {
          records: res?.records || [],
          total: res?.total || 0,
        };
      },
      columns: columns,
      canResize: true,
      // 常规查询条件
      formConfig: {
        schemas: [], // 传入搜索表单配置
        autoAdvancedCol: 2, // 超过3个字段就显示展开/收起按钮（默认是3）
        labelAlign: 'right', // 标签右对齐
        rowProps: { gutter: 10 },
        labelWidth: 105, // 标签宽度
      },
      actionColumn: {
        width: 200,
        fixed: 'right',
        title: '操作',
        align: 'center',
      },
    },
  });

  /**
   * 操作栏
   */
  function getTableAction(record): ActionItem[] {
    const actions: ActionItem[] = [
      {
        label: '编辑',
        onClick: () => {
          const tab = record.coding ? `${record.coding}-${t('main.pr.PR计划编辑')}` : t('main.pr.PR计划编辑');
          microHelper.forcePush({
            name: 'PlanInfo',
            params: { type: 'edit', id: record.id },
            query: { tab, from: 'task' },
          });
        },
      },
      {
        label: '查看',
        onClick: () => {
          const tab = record.coding ? `${record.coding}-${t('main.pr.PR计划详情')}` : t('main.pr.PR计划详情');
          microHelper.forcePush({
            name: 'PlanInfo',
            params: { type: 'detail', id: record.id },
            query: { tab, from: 'task' },
          });
        },
      },
    ];

    if (record.status === 'draft') {
      actions.push({
        label: '删除',
        onClick: () => {
          handleDelete(record);
        },
      });
    }

    if (record.status === 'active') {
      actions.push({
        label: '作废',
        onClick: () => {
          handleVoid(record);
        },
      });
    }

    return actions;
  }

  /**
   * 下拉操作栏
   */
  function getDropDownAction(_record: any): ActionItem[] {
    return [];
  }

  /**
   * 删除事件
   */
  function handleDelete(_record: any) {}

  /**
   * 作废
   */
  function handleVoid(_record: any) {}

  const [registerTable, { reload, getForm }] = tableContext;

  const handleAdd = () => {
    microHelper.forcePush({
      name: 'PlanInfo',
      params: { type: 'add' },
      query: {
        tab: t('main.pr.PR计划发起'),
        from: 'task',
      },
    });
  };

  // 点击PR项目编码跳转详情
  const handleProjectCodeClick = (record: any) => {
    const tab = record.coding ? `${record.coding}-${t('main.pr.PR计划详情')}` : t('main.pr.PR计划详情');
    microHelper.forcePush({
      name: 'PlanInfo',
      params: { type: 'detail', id: record.id },
      query: { tab, from: 'task' },
    });
  };

  onMounted(async () => {
    await fetchRegionOptions();
    await nextTick();

    try {
      const form = getForm();

      // 获取表单初始值，根据已选择的值初始化下级选项
      const formValues = form.getFieldsValue();
      if (formValues?.regionName) {
        filterCountriesByRegion(formValues.regionName);
      }
      if (formValues?.countryName) {
        filterCompaniesByCountry(formValues.countryName);
      }
      if (formValues?.companyName) {
        filterUnitsByCompany(formValues.companyName);
      }

      // 更新所有选项的 schema
      if (formValues?.regionName) {
        form.updateSchema({
          field: 'countryName',
          componentProps: {
            options: countryOptions.value,
          },
        });
        form.updateSchema({
          field: 'companyName',
          componentProps: {
            options: companyOptions.value,
          },
        });
        form.updateSchema({
          field: 'unitId',
          componentProps: {
            options: unitOptions.value,
          },
        });
      }

      // 更新大区选项
      form.updateSchema({
        field: 'regionName',
        componentProps: {
          options: regionOptions.value,
          onChange: (value: string) => {
            filterCountriesByRegion(value);
            form.updateSchema({
              field: 'countryName',
              componentProps: {
                options: countryOptions.value,
              },
            });
            form.updateSchema({
              field: 'companyName',
              componentProps: {
                options: companyOptions.value,
              },
            });
            form.updateSchema({
              field: 'unitId',
              componentProps: {
                options: unitOptions.value,
              },
            });
            form.setFieldsValue({
              countryName: undefined,
              companyName: undefined,
              unitId: undefined,
            });
          },
        },
      });

      // 更新国家选项
      form.updateSchema({
        field: 'countryName',
        componentProps: {
          options: countryOptions.value,
          onChange: (value: string) => {
            filterCompaniesByCountry(value);
            form.updateSchema({
              field: 'companyName',
              componentProps: {
                options: companyOptions.value,
              },
            });
            form.updateSchema({
              field: 'unitId',
              componentProps: {
                options: unitOptions.value,
              },
            });
            form.setFieldsValue({
              companyName: undefined,
              unitId: undefined,
            });
          },
        },
      });

      // 更新子公司选项
      form.updateSchema({
        field: 'companyName',
        componentProps: {
          options: companyOptions.value,
          onChange: (value: string) => {
            filterUnitsByCompany(value);
            form.updateSchema({
              field: 'unitId',
              componentProps: {
                options: unitOptions.value,
              },
            });
            form.setFieldsValue({
              unitId: undefined,
            });
          },
        },
      });

      // 更新作战单元选项
      form.updateSchema({
        field: 'unitId',
        componentProps: {
          options: unitOptions.value,
        },
      });
    } catch (error) {
      // 静默处理错误
    }
  });

  onActivated(async () => {
    await reload();
  });
</script>

<style lang="less" scoped>
  @import '../plan/index.less';
</style>
