import { nextTick, type Ref } from 'vue';
import { defHttp } from '@/utils/http/axios';
import { message } from 'ant-design-vue';

/**
 * 根据用户账号查询用户真实姓名
 */
const getUserNameByUsername = async (username: string): Promise<string> => {
  if (!username) return '';
  try {
    const params = { username };
    const url = '/sys/user/getMultiUser';
    const userList = await defHttp.get({ url, params }, { isTransformResponse: false });
    if (userList && Array.isArray(userList) && userList.length > 0) {
      return userList[0].realname || '';
    }
  } catch {
    message.error('查询用户信息失败');
  }
  return '';
};

interface UseFormDataOptions {
  formState: Ref<any>;
  isPopulating: Ref<boolean>;
  formKey: Ref<number>;
  selectedPRCheckLibraries: Ref<any[]>;
  filterCountriesByRegion: (code: string, keepValues?: boolean) => void;
  filterCompaniesByCountry: (code: string, keepValues?: boolean) => void;
  filterUnitsByCompany: (code: string, keepValues?: boolean) => void;
}

export const useFormData = (options: UseFormDataOptions) => {
  const { formState, isPopulating, formKey, selectedPRCheckLibraries, filterCountriesByRegion, filterCompaniesByCountry, filterUnitsByCompany } =
    options;
  /**
   * 通过详情接口刷新页面数据
   */
  const populateFromDetail = async (data: any) => {
    if (!data) return;

    // 标记开始回填数据
    isPopulating.value = true;

    // 先准备好级联选项，避免 watch 监听器清空值
    // 1. 先设置 regionName，并准备好国家选项
    if (data.regionName) {
      filterCountriesByRegion(data.regionName, true);
    }

    // 2. 再设置 countryName，并准备好子公司选项
    if (data.countryName) {
      filterCompaniesByCountry(data.countryName, true);
    }

    // 3. 再设置 companyName，并准备好作战单元选项
    if (data.companyName) {
      filterUnitsByCompany(data.companyName, true);
    }

    // 处理项目PM姓名：如果后端没有返回姓名，根据账号查询
    let projectPmName = data.projectPmName || data.projectPm_dictText || '';
    if (!projectPmName && data.projectPm) {
      projectPmName = await getUserNameByUsername(data.projectPm);
    }

    // 处理计划指定人姓名：如果后端没有返回姓名，根据账号查询
    let planSpecifyPersonName = data.planSpecifyPersonName || data.planSpecifyPerson_dictText || '';
    if (!planSpecifyPersonName && data.planSpecifyPerson) {
      planSpecifyPersonName = await getUserNameByUsername(data.planSpecifyPerson);
    }

    // 基础表单 - 现在可以安全地设置所有值了
    formState.value = {
      ...formState.value,
      id: data.id || formState.value.id || '',
      coding: data.coding || '',
      name: data.name || '',
      regionName: data.regionName || '',
      countryName: data.countryName || '',
      companyName: data.companyName || '',
      unitId: data.unitName || '',
      projectPm: data.projectPm || '',
      projectPmName: projectPmName || data.projectPm || '',
      planSpecifyPerson: data.planSpecifyPerson || '',
      planSpecifyPersonName: planSpecifyPersonName || data.planSpecifyPerson || '',
      businessDomain: data.businessDomain || '',
      processId: data.processId || '',
      processName: data.processName || '',
      processPath: data.processPath || formState.value.processPath || [],
      planStartTime: data.planStartTime || '',
      planAuditPeriodStart: data.planAuditPeriodStart || '',
      planAuditPeriodEnd: data.planAuditPeriodEnd || '',
      planStatus: data.planStatus || '',
      checkSubList: data.checkSubList || [],
      testExplain: data.testExplain || '',
      reviewResult: data.reviewResult || [],
      executionFiles: data.executionFiles || [],
      createBy: data.createBy || '',
      createBy_dictText: data.createBy_dictText || '',
      isCompleted: data.isCompleted || '',
      // 后端返回的驳回次数，用于控制复核历史回显与展示
      rejectCount: data.rejectCount !== undefined && data.rejectCount !== null ? Number(data.rejectCount) : formState.value.rejectCount || 0,
    };

    // 标记回填完成
    nextTick(() => {
      isPopulating.value = false;
      // 触发 BaseForm 重渲染，确保级联选项与值同步
      formKey.value += 1;
    });

    // 检查库
    selectedPRCheckLibraries.value = data.checkList || [];
  };

  /**
   * 构建保存参数
   */
  const buildSaveParams = (opts?: { includeIsCompleted?: boolean }) => {
    const includeIsCompleted = opts?.includeIsCompleted ?? true;
    const checkList = (selectedPRCheckLibraries.value || [])
      .map((item: any) => ({
        id: item?.id || '',
      }))
      .filter((item) => item.id);

    const params: any = {
      coding: formState.value.coding,
      name: formState.value.name,
      regionName: formState.value.regionName,
      countryName: formState.value.countryName,
      companyName: formState.value.companyName,
      unitName: formState.value.unitId,
      projectPm: formState.value.projectPm,
      projectPmName: formState.value.projectPmName,
      planSpecifyPerson: formState.value.planSpecifyPerson,
      businessDomain: formState.value.businessDomain,
      processId: formState.value.processId ? String(formState.value.processId) : undefined,
      processName: formState.value.processName,
      planAuditPeriodStart: formState.value.planAuditPeriodStart,
      planAuditPeriodEnd: formState.value.planAuditPeriodEnd,
      planStartTime: formState.value.planStartTime,
      planStatus: formState.value.planStatus ? String(formState.value.planStatus) : undefined,
      checkSubList: formState.value.checkSubList || [],
      testExplain: formState.value.testExplain || '',
      reviewResult: formState.value.reviewResult || [],
      executionFiles: formState.value.executionFiles || [],
      id: formState.value.id,
      checkList,
    };
    if (includeIsCompleted) {
      params.isCompleted = formState.value.isCompleted ?? '';
    }
    return params;
  };

  return {
    populateFromDetail,
    buildSaveParams,
  };
};
