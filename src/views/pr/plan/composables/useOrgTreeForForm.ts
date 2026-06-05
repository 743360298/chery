import { ref, watch, type Ref } from 'vue';
import { getRegOrgTree } from '../api';

export interface OptionItem {
  label: string;
  value: string | number;
}

export const useOrgTreeForForm = (formState: Ref<any>, isPopulating: Ref<boolean>) => {
  // 选项数据
  const regionOptions = ref<OptionItem[]>([]);
  const countryOptions = ref<OptionItem[]>([]);
  const companyOptions = ref<OptionItem[]>([]);
  const unitOptions = ref<OptionItem[]>([]);
  const orgTreeData = ref<any[]>([]);

  // 递归查找指定节点
  const findNodeByCode = (items: any[], targetCode: string, targetType?: number): any => {
    for (const item of items) {
      if (item.unitCode === targetCode && (targetType === undefined || item.type === targetType)) {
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
  const filterByType = (items: any[], targetType: number): OptionItem[] => {
    const result: OptionItem[] = [];
    items.forEach((item) => {
      if (item.type === targetType) {
        result.push({
          label: item.title,
          value: item.unitCode,
        });
      }
      // 递归查找子节点
      if (item.children && Array.isArray(item.children)) {
        result.push(...filterByType(item.children, targetType));
      }
    });
    return result;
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
      } else {
        regionOptions.value = [];
        orgTreeData.value = [];
      }
    } catch {
      regionOptions.value = [];
      orgTreeData.value = [];
    }
  };

  // 根据大区筛选国家列表
  const filterCountriesByRegion = (regionUnitCode: string, keepValues = false) => {
    if (!regionUnitCode || !orgTreeData.value.length) {
      countryOptions.value = [];
      companyOptions.value = [];
      unitOptions.value = [];
      if (!keepValues) {
        formState.value.countryName = '';
        formState.value.companyName = '';
        formState.value.unitId = '';
      }
      return;
    }

    const regionNode = findNodeByCode(orgTreeData.value, regionUnitCode, 1);
    if (!regionNode || !regionNode.children) {
      countryOptions.value = [];
      companyOptions.value = [];
      unitOptions.value = [];
      if (!keepValues) {
        formState.value.countryName = '';
        formState.value.companyName = '';
        formState.value.unitId = '';
      }
      return;
    }

    countryOptions.value = filterByType(regionNode.children, 2);
    companyOptions.value = [];
    unitOptions.value = [];
    if (!keepValues) {
      formState.value.countryName = '';
      formState.value.companyName = '';
      formState.value.unitId = '';
    }
  };

  // 根据国家筛选子公司列表
  const filterCompaniesByCountry = (countryUnitCode: string, keepValues = false) => {
    if (!countryUnitCode || !orgTreeData.value.length) {
      companyOptions.value = [];
      unitOptions.value = [];
      if (!keepValues) {
        formState.value.companyName = '';
        formState.value.unitId = '';
      }
      return;
    }

    const countryNode = findNodeByCode(orgTreeData.value, countryUnitCode, 2);
    if (!countryNode || !countryNode.children) {
      companyOptions.value = [];
      unitOptions.value = [];
      if (!keepValues) {
        formState.value.companyName = '';
        formState.value.unitId = '';
      }
      return;
    }

    companyOptions.value = filterByType(countryNode.children, 3);
    unitOptions.value = [];
    if (!keepValues) {
      formState.value.companyName = '';
      formState.value.unitId = '';
    }
  };

  // 根据子公司筛选作战单元列表
  const filterUnitsByCompany = (companyUnitCode: string, keepValues = false) => {
    if (!companyUnitCode || !orgTreeData.value.length) {
      unitOptions.value = [];
      if (!keepValues) {
        formState.value.unitId = '';
      }
      return;
    }

    const companyNode = findNodeByCode(orgTreeData.value, companyUnitCode, 3);
    if (!companyNode || !companyNode.children) {
      unitOptions.value = [];
      if (!keepValues) {
        formState.value.unitId = '';
      }
      return;
    }

    unitOptions.value = filterByType(companyNode.children, 4);
    if (!keepValues) {
      formState.value.unitId = '';
    }
  };

  // 监听大区变化
  watch(
    () => formState.value.regionName,
    (newVal) => {
      filterCountriesByRegion(newVal || '', isPopulating.value);
    }
  );

  // 监听国家变化
  watch(
    () => formState.value.countryName,
    (newVal) => {
      filterCompaniesByCountry(newVal || '', isPopulating.value);
    }
  );

  // 监听子公司变化
  watch(
    () => formState.value.companyName,
    (newVal) => {
      filterUnitsByCompany(newVal || '', isPopulating.value);
    }
  );

  return {
    regionOptions,
    countryOptions,
    companyOptions,
    unitOptions,
    fetchRegionOptions,
    filterCountriesByRegion,
    filterCompaniesByCountry,
    filterUnitsByCompany,
  };
};
