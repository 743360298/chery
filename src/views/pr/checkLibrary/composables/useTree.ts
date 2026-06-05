import { ref } from 'vue';
import { getDictItemsFromCache } from '@/utils/dict';
import { list as treeApi } from '@/views/basic/businessProcess/api';

export interface TreeNode {
  id: string;
  name: string;
  level: string;
  businessDomain?: string;
  children?: TreeNode[];
}

export interface TreeFilter {
  businessDomain: string;
  businessDomainId: string;
  currentId: string;
  level: string;
}

export const useTree = () => {
  const treeData = ref<TreeNode[]>([]);
  const treeLoading = ref(false);
  const selectedKeys = ref<string[]>([]);
  const expandedKeys = ref<string[]>([]);
  const treeKey = ref(0);

  const treeFilter = ref<TreeFilter>({
    businessDomain: '',
    businessDomainId: '',
    currentId: '',
    level: 'L0',
  });

  const getTreeItem = async (id: string): Promise<TreeNode[]> => {
    try {
      const params = {
        businessDomain: id,
      };
      const data = await treeApi(params);
      const processedData = processTreeData(data || []);

      return processedData;
    } catch {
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

  const onTreeExpand = (keys: string[]) => {
    expandedKeys.value = keys;
  };

  return {
    treeData,
    treeLoading,
    selectedKeys,
    expandedKeys,
    treeKey,
    treeFilter,
    getTree,
    onLoadData,
    onTreeExpand,
  };
};
