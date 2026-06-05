<template>
  <BasicModal v-bind="$attrs" @register="registerModal" destroyOnClose width="550px" :title="getTitle" @ok="handleSubmit">
    <div style="min-height: 300px">
      <BasicForm @register="registerForm" />
    </div>
  </BasicModal>
</template>
<script lang="ts" setup>
  import { ref, computed, unref } from 'vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  import { BasicForm, useForm } from '@/components/Form';
  import { assignRolesformSchema, formSchema } from '../category.data';
  import { loadTreeData, saveOrUpdateDict, getCategoryRoleApi } from '../category.api';
  import { useI18n } from "@/hooks/web/useI18n";
  const { t } = useI18n()
  // 获取emit
  const emit = defineEmits(['register', 'success', 'successAssignRoles']);
  const isUpdate = ref(true);
  const expandedRowKeys = ref([]);
  const treeData = ref([]);
  const isSubAdd = ref(false);

  const isAssignRoles = ref(false)

  const formOptions = computed(() => {
    return isAssignRoles.value ? assignRolesformSchema : formSchema
  });

  //表单配置
  const [registerForm, { resetFields, setFieldsValue, validate, updateSchema }] = useForm({
    schemas: formOptions,
    showActionButtonGroup: false,
    labelCol: {
      xs: { span: 24 },
      sm: { span: 4 },
    },
    wrapperCol: {
      xs: { span: 24 },
      sm: { span: 18 },
    },
  });
  //表单赋值
  const [registerModal, { setModalProps, closeModal }] = useModalInner(async (data) => {
    //重置表单
    await resetFields();
    expandedRowKeys.value = [];
    setModalProps({ confirmLoading: false, minHeight: 80 });

    isAssignRoles.value = data?.isAssignRoles || false;

    isUpdate.value = !!data?.isUpdate;

    isSubAdd.value = !data?.isUpdate && data.record && data.record.id;

    if (isAssignRoles.value) {
      const res = await getCategoryRoleApi(data.record.id)
      await setFieldsValue({
        categoryId: res
      });
    }


    if (data?.record) {
      //表单赋值
      await setFieldsValue({
        ...data.record,
      });
    }
    //父级节点树信息
    treeData.value = await loadTreeData({ async: false, pcode: '' });
    updateSchema({
      field: 'pid',
      componentProps: { treeData },
    });
  });
  //设置标题
  const getTitle = computed(() => (!unref(isUpdate) ? t('layout.category.新增字典') : t('layout.category.编辑字典')));

  /**
   * 根据pid获取展开的节点
   * @param pid
   * @param arr
   */
  function getExpandKeysByPid(pid, arr) {
    if (pid && arr && arr.length > 0) {
      for (let i = 0; i < arr.length; i++) {
        if (arr[i].key == pid && unref(expandedRowKeys).indexOf(pid) < 0) {
          //需要获取同一级的key
          getSameLevelExpandKeysByPid(arr[i]);
          expandedRowKeys.value.push(arr[i].key);
          getExpandKeysByPid(arr[i]['parentId'], unref(treeData));
        } else {
          getExpandKeysByPid(pid, arr[i].children);
        }
      }
    }
  }
  //表单提交事件
  async function handleSubmit() {
    try {
      let values = await validate();
      setModalProps({ confirmLoading: true });
      if (isAssignRoles.value) {
        const params = {
          categoryId: values.id,
          roleId: values.categoryId.split(',')
        }
        emit('successAssignRoles', params);
        //关闭弹窗
        closeModal();
        return
      }
        //提交表单
        await saveOrUpdateDict(values, isUpdate.value);
      
      //关闭弹窗
      closeModal();

      //展开的节点信息
      await getExpandKeysByPid(values['pid'], unref(treeData));
      //刷新列表(isUpdate:是否编辑;values:表单信息;expandedArr:展开的节点信息)
      emit('success', { isUpdate: unref(isUpdate), isSubAdd:unref(isSubAdd), values: { ...values }, expandedArr: unref(expandedRowKeys).reverse() });
    } finally {
      setModalProps({ confirmLoading: false });
    }
  }

  /**
   * 获取同一级的id和同一级的子级id
   */
  function getSameLevelExpandKeysByPid(arr) {
    if (arr.children && arr.children.length > 0) {
      for (const children of arr.children) {
        if (unref(expandedRowKeys).indexOf(children.key) < 0 && children.children && children.children.length > 0) {
          getSameLevelExpandKeysByPid(children);
          expandedRowKeys.value.push(children.key);
        }
      }
    }
  }
</script>
