<template>
  <BasicDrawer v-bind="$attrs" @register="registerDrawer" width="650px" destroyOnClose showFooter>
    <template #title>
      {{ t('layout.role.角色权限配置') }}
      <a-dropdown>
        <Icon icon="ant-design:more-outlined" class="more-icon" />
        <template #overlay>
          <a-menu @click="treeMenuClick">
            <a-menu-item key="checkAll">{{ t('layout.role.选择全部') }}</a-menu-item>
            <a-menu-item key="cancelCheck">{{ t('layout.role.取消选择') }}</a-menu-item>
            <div class="line"></div>
            <a-menu-item key="openAll">{{ t('layout.role.展开全部') }}</a-menu-item>
            <a-menu-item key="closeAll">{{ t('layout.role.折叠全部') }}</a-menu-item>
            <div class="line"></div>
            <a-menu-item key="relation">{{ t('layout.role.层级关联') }}</a-menu-item>
            <a-menu-item key="standAlone">{{ t('layout.role.层级独立') }}</a-menu-item>
          </a-menu>
        </template>
      </a-dropdown>
    </template>
    <BasicTree
      ref="treeRef"
      checkable
      :treeData="treeData"
      :checkedKeys="checkedKeys"
      :expandedKeys="expandedKeys"
      :selectedKeys="selectedKeys"
      :clickRowToExpand="false"
      :checkStrictly="false"
      :title="t('layout.role.所拥有的的权限')"
      @check="onCheck"
      @select="onTreeNodeSelect"
    >
      <template #title="{ slotTitle, ruleFlag }">
        {{ slotTitle }}
        <Icon v-if="ruleFlag" icon="ant-design:align-left-outlined" style="margin-left: 5px; color: red" />
      </template>
    </BasicTree>
    <!--右下角按钮-->
    <template #footer>
      <!-- <PopConfirmButton title="确定放弃编辑？" @confirm="closeDrawer" okText="确定" cancelText="取消"></PopConfirmButton> -->
      <a-button @click="closeDrawer">{{ t('sys.btn.取消') }}</a-button>
      <a-button @click="handleSubmit(false)" type="primary" :loading="loading" ghost style="margin-right: 0.8rem">{{ t('layout.role.仅保存') }}</a-button>
      <a-button @click="handleSubmit(true)" type="primary" :loading="loading">{{ t('layout.role.保存并关闭') }}</a-button>
    </template>
    <RoleDataRuleDrawer @register="registerDrawer1" />
  </BasicDrawer>
</template>
<script lang="ts" setup>
  import { ref, unref } from 'vue';
  import * as _ from 'lodash-es';
  import { BasicDrawer, useDrawer, useDrawerInner } from '@/components/Drawer';
  import { BasicTree, TreeItem } from '@/components/Tree';
  import RoleDataRuleDrawer from './RoleDataRuleDrawer.vue';
  import { queryTreeListForRole, queryRolePermission, saveRolePermission } from '../role.api';
  import { ROLE_AUTH_CONFIG_KEY } from '@/enums/cacheEnum';
  import { useI18n } from "@/hooks/web/useI18n";
  const { t } = useI18n()
  // const emit = defineEmits(['register']);
  //树的信息
  const treeData = ref<TreeItem[]>([]);
  //树的全部节点信息
  const allTreeKeys = ref([]);
  //树的选择节点信息
  const checkedKeys = ref<any>([]);
  const defaultCheckedKeys = ref<string[]>([]);
  //树的选中的节点信息
  const selectedKeys = ref([]);
  const roleId = ref('');
  //树的实例
  const treeRef = ref(null);
  const loading = ref(false);

  //展开折叠的key
  const expandedKeys = ref<any>([]);
  //父子节点选中状态是否关联 true不关联，false关联
  const checkStrictly = ref<boolean>(false);
  const [registerDrawer1, { openDrawer: openDataRuleDrawer }] = useDrawer();
  const [registerDrawer, { setDrawerProps, closeDrawer }] = useDrawerInner(async (data) => {
    await reset();
    setDrawerProps({ confirmLoading: false, loading: true });
    roleId.value = data.roleId;
    //初始化数据
    const roleResult = await queryTreeListForRole();

    treeData.value = translateTitle(roleResult.treeList);

    allTreeKeys.value = roleResult.ids;

    const localData = localStorage.getItem(ROLE_AUTH_CONFIG_KEY);
    if (localData) {
      const obj = JSON.parse(localData);
      obj.level && treeMenuClick({ key: obj.level });
      obj.expand && treeMenuClick({ key: obj.expand });
    } else {
      expandedKeys.value = roleResult.ids;
    }

    //初始化角色菜单数据
    const permResult = await queryRolePermission({ roleId: unref(roleId) });

    const realPermitKeys = filterParentKeys(roleResult.treeList, permResult);

    checkedKeys.value = realPermitKeys;
    defaultCheckedKeys.value = realPermitKeys;
    setDrawerProps({ loading: false });
  });

  /**
   * @param {Array} treeData - 树形结构数据
   * @param {Array} permitKeys - 权限key列表
   * @returns {Array} 过滤后的权限key列表
   */
  const filterParentKeys = (treeData, permitKeys) => {
    // 创建一个set便于快速查找
    const permitKeysSet = new Set(permitKeys);
    // 存储需要移除的key
    const keysToRemove = new Set();

    // 查找所有在permitKeys中的子节点
    const findChildrenInPermitKeys = (nodes, parentKey) => {
      if (!nodes) return;

      for (const node of nodes) {
        // 如果当前节点在permitKeys中，且有父节点，且父节点也在permitKeys中
        if (permitKeysSet.has(node.key) && parentKey && permitKeysSet.has(parentKey)) {
          // 标记父节点需要被移除
          keysToRemove.add(parentKey);
        }

        // 递归查找子节点
        if (node.children && node.children.length > 0) {
          findChildrenInPermitKeys(node.children, node.key);
        }
      }
    };

    // 从根节点开始遍历
    findChildrenInPermitKeys(treeData, null);

    // 过滤掉需要移除的key
    return permitKeys.filter((key) => !keysToRemove.has(key));
  };
  /**
   * 2024-02-28

   * 翻译菜单名称
   */
  function translateTitle(data) {
    if (data?.length) {
      data.forEach((item) => {
        if (item.slotTitle) {
          const { t } = useI18n();
          if (item.slotTitle.includes("t('") && t) {
            item.slotTitle = new Function('t', `return ${item.slotTitle}`)(t);
          }
        }
        if (item.children?.length) {
          translateTitle(item.children);
        }
      });
    }
    return data;
  }
  /**
   * 点击选中
   * 2024-04-26

   */
  function onCheck(o, e) {
    // checkStrictly: true=>层级独立，false=>层级关联.
    if (checkStrictly.value) {
      checkedKeys.value = o.checked ? o.checked : o;
    } else {
      /** 本节点和子孙节点 */
      let keys = getNodeAllKey(e.node, 'children', 'key');
      if (!e.node.isLeaf) {
        keys = keys.filter((item) => item !== e.node.key);
      }
      if (e.checked) {
        // 反复操作下可能会有重复的keys，得用new Set去重下
        checkedKeys.value = [...new Set([...checkedKeys.value, ...keys])];
      } else {
        const result = removeMatchingItems(checkedKeys.value, keys);
        checkedKeys.value = result;
      }
    }
  }
  /**
   * 2024-04-26

   * 删除相匹配数组的项
   */
  function removeMatchingItems(checkedKeys, removalKeys) {
    // 使用哈希表记录 removalKeys 中的元素
    const hashTable = {};
    for (const item of removalKeys) {
      hashTable[item] = true;
    }
    // 使用 filter 方法遍历第一个数组，过滤出不在哈希表中存在的项
    return checkedKeys.filter((item) => !hashTable[item]);
  }

  /**
   * 2024-04-26
   * 获取当前节点及以下所有子孙级的key
   */
  function getNodeAllKey(node: any, path: string, key: string) {
    const result: any = [];
    result.push(node[key]);
    const recursion = (data) => {
      data.forEach((item: any) => {
        result.push(item[key]);
        if (_.get(item, path)?.length) {
          recursion(_.get(item, path));
        }
      });
    };

    _.get(node, path)?.length && recursion(_.get(node, path));
    return result;
  }

  /**
   * 选中节点，打开数据权限抽屉
   */
  function onTreeNodeSelect(key) {
    if (key && key.length > 0) {
      selectedKeys.value = key;
    }
    openDataRuleDrawer(true, { functionId: unref(selectedKeys)[0], roleId: unref(roleId) });
  }
  /**
   * 数据重置
   */
  function reset() {
    treeData.value = [];
    allTreeKeys.value = [];
    checkedKeys.value = [];
    defaultCheckedKeys.value = [];
    selectedKeys.value = [];
    roleId.value = '';
  }
  /**
   * 获取tree实例
   */
  function getTree() {
    const tree = unref(treeRef);
    if (!tree) {
      throw new Error('tree is null!');
    }
    return tree;
  }

  /**
   * 遍历realPermitKeys，参考treeData的树结构，查找所有缺失的父节点并添加到结果中
   * @param {Array} treeData - 树形结构数据
   * @param {Array} realPermitKeys - 权限key列表
   * @returns {Array} 包含所有父节点的权限key列表
   */
  const addMissingParentKeys = (treeData, realPermitKeys) => {
    // 结果集合，包含原始key和所有父节点key
    const resultKeysSet = new Set(realPermitKeys);

    // 创建一个map来存储每个节点的父节点
    const parentMap = new Map();

    // 遍历树结构，建立父子关系映射
    const buildParentMap = (nodes, parentKey) => {
      if (!nodes) return;

      for (const node of nodes) {
        // 记录当前节点的父节点
        if (parentKey) {
          parentMap.set(node.key, parentKey);
        }

        // 递归处理子节点
        if (node.children && node.children.length > 0) {
          buildParentMap(node.children, node.key);
        }
      }
    };

    // 从根节点开始构建父子映射
    buildParentMap(treeData, null);

    // 为每个权限key查找所有祖先节点
    for (const key of realPermitKeys) {
      let currentKey = key;
      // 向上查找所有父节点
      while (parentMap.has(currentKey)) {
        const parentKey = parentMap.get(currentKey);
        resultKeysSet.add(parentKey);
        currentKey = parentKey;
      }
    }

    // 转换为数组返回
    return Array.from(resultKeysSet);
  };
  /**
   * 提交
   */
  async function handleSubmit(exit) {
    const treeCheckedKeys = unref(getTree().getCheckedKeys());
    const checkedKeys = addMissingParentKeys(treeData.value, treeCheckedKeys);

    let params = {
      roleId: unref(roleId),
      permissionIds: checkedKeys.join(','),
      lastpermissionIds: unref(defaultCheckedKeys).join(','),
    };

    if (loading.value === false) {
      await doSave(params);
    } else {
      console.log('请等待上次执行完毕!');
    }
    if (exit) {
      // 如果关闭
      closeDrawer();
    } else {
      // 没有关闭需要重新获取选中数据
      const permResult = await queryRolePermission({ roleId: unref(roleId) });
      defaultCheckedKeys.value = permResult;
    }
  }

  // VUE角色授权重复保存 #352
  async function doSave(params) {
    loading.value = true;
    try {
      await saveRolePermission(params);
    } catch (e) {
      loading.value = false;
    }
    setTimeout(() => {
      loading.value = false;
    }, 500);
  }

  /**
   * 树菜单选择
   * @param key
   */
  function treeMenuClick({ key }) {
    if (key === 'checkAll') {
      checkedKeys.value = allTreeKeys.value;
    } else if (key === 'cancelCheck') {
      checkedKeys.value = [];
    } else if (key === 'openAll') {
      expandedKeys.value = allTreeKeys.value;
      saveLocalOperation('expand', 'openAll');
    } else if (key === 'closeAll') {
      expandedKeys.value = [];
      saveLocalOperation('expand', 'closeAll');
    } else if (key === 'relation') {
      checkStrictly.value = false;
      saveLocalOperation('level', 'relation');
    } else {
      checkStrictly.value = true;
      saveLocalOperation('level', 'standAlone');
    }
  }
  /**
   * 2024-05-31

   * 【TV360X-590】角色授权弹窗操作缓存
   * */
  const saveLocalOperation = (key, value) => {
    const localData = localStorage.getItem(ROLE_AUTH_CONFIG_KEY);
    const obj = localData ? JSON.parse(localData) : {};
    obj[key] = value;
    localStorage.setItem(ROLE_AUTH_CONFIG_KEY, JSON.stringify(obj));
  };
</script>

<style lang="less" scoped>
  /** 固定操作按钮 */
  .cssz-basic-tree {
    position: absolute;
    width: 618px;
  }

  .line {
    height: 1px;
    width: 100%;
    border-bottom: 1px solid #f0f0f0;
  }
  .more-icon {
    font-size: 20px !important;
    color: black;
    display: inline-flex;
    float: right;
    margin-right: 2px;
    cursor: pointer;
  }
  :deep(.cssz-tree-header) {
    border-bottom: none;
  }
</style>
