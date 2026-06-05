import microHelper from '@/utils/microHelper';

export function useAssociated() {
  /**
   * 关联列表
   * @param searchForm
   * @param viewName
   */
  const handleAssociationList = (searchForm, viewName) => {
    localStorage.setItem('searchForm', JSON.stringify(searchForm));
    microHelper.forcePush({ name: viewName });
  };

  /**
   * 关联列表 设置搜索条件参数
   */
  const setSearchForm = (key?: string, clear = true) => {
    const itemKey = 'searchForm';
    const searchForm = localStorage.getItem(itemKey) ? JSON.parse(localStorage.getItem(itemKey) as string) : null;
    if (!searchForm) return null;
    if (key) {
      // if (clear) removeSearchForm();
      return searchForm[key];
    }
    // if (clear) removeSearchForm();
    return searchForm;
  };

  const hasSearchForm = (key?: string) => {
    const itemKey = 'searchForm';
    const searchForm = localStorage.getItem(itemKey) ? JSON.parse(localStorage.getItem(itemKey) as string) : null;
    if (!searchForm) return null;
    if (key) {
      return searchForm[key];
    }
    return searchForm;
  };

  /**
   * 删除关联参数
   */
  const removeSearchForm = () => {
    localStorage.removeItem('searchForm');
  };

  return {
    handleAssociationList,
    setSearchForm,
    removeSearchForm,
    hasSearchForm,
  };
}
