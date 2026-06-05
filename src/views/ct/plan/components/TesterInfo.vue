<template>
  <cs-card :title="t('main.ct.测试人员信息')">
    <div class="tester-info" v-if="!disabled">
      <p class="remarks" v-if="modelValue.responsibilities?.length > 0">{{
        t('main.ct.请核对人员信息，如有人员发生变更，可以在下方列表临时维护最后请在责任体系修改')
      }}</p>
      <p v-else></p>
      <a-button type="primary" @click="add" style="margin-right: 10px">{{ t('main.ct.关联') }}</a-button>
    </div>

    <CsTable
      bordered
      :columns="columns"
      :data-source="isView ? modelValue : modelValue.responsibilities"
      :pagination="false"
      :scroll="{ x: 1500 }"
      :show-index-column="false"
      :class="{ 'tester-info-form-table': !disabled }"
    >
      <template #bodyCell="{ column, index, record }">
        <template v-if="column.key === 'index'">
          {{ index + 1 }}
        </template>
        <template v-if="column.key === 'username'">
          <div class="editable-cell" v-if="!disabled">
            <a-form-item
              :name="`responsibilities.${index}.userInfo.realname`"
              :rules="[{ required: !record?.userInfo?.realname, message: t('main.index.请选择'), trigger: 'change' }]"
            >
              <PersonSelect
                :name="record?.userInfo?.realname"
                @update:user="
                  (user) => {
                    if (record && record?.userInfo) {
                      Object.assign(record.userInfo, {
                        username: user.username,
                        realname: user.realname,
                        orgCodeDictText: user.orgCodeTxt,
                      });
                      // Object.assign(record.responsibilities.userInfo, {
                      //   username: user.username,
                      //   realname: user.realname,
                      //   orgCodeDictText: user.orgCodeTxt,
                      // });
                    } else {
                      // 处理 responsibilities 为 null 的情况
                      record.userInfo = {
                        username: user.username,
                        realname: user.realname,
                        orgCodeDictText: user.orgCodeTxt,
                      };
                      // record.tester = {
                      //   username: user.username,
                      //   realname: user.realname,
                      //   orgCodeDictText: user.orgCodeTxt,
                      // };
                    }
                    nextTick();
                    clearValidate(`responsibilities.${index}.userInfo.realname`);
                  }
                "
              />
            </a-form-item>
          </div>
          <span v-else>{{ record?.userInfo?.realname }}</span>
        </template>
        <!--<template v-if="column.key === 'username'">-->
        <!--  {{ record?.tester?.username }}-->
        <!--</template>-->
        <template v-if="column.key === 'orgCodeDictText'">
          {{ record?.userInfo?.orgCodeDictText }}
        </template>
        <template v-if="column.key === 'unitName'">
          {{ record?.brandName || record?.unitName }}
        </template>
        <template v-if="column.key === 'operation'">
          <a-button size="small" v-if="!disabled" type="link" @click="del(record, index)">{{ t('sys.btn.删除') }}</a-button>
        </template>
      </template>
    </CsTable>

    <a-form-item
      v-if="!disabled"
      name="responsibilities"
      :rules="[{ required: true, message: `${t('main.ct.测试人员信息')}${t('sys.form.不能为空')}`, trigger: 'change' }]"
      class="form-item-h0"
    />
  </cs-card>

  <TesterInfoModal v-model="modalVisible" @update:user="getDate" :default-selected-keys="defaultSelectedKeys" />
</template>

<script lang="ts" setup>
  import type { TableColumnsType } from 'ant-design-vue';
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import PersonSelect from '@/views/components/personSelect/index.vue';
  import TesterInfoModal from '@/views/components/testerInfo/TesterInfoModal.vue';
  import { computed, provide, ref, nextTick } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { getTextFromDict } from '@/utils/dict';
  import CsTable from '@/components/CsTable/index.vue';

  import { useRoute } from 'vue-router';
  import { useUserStore } from '@/store/modules/user';
  import CsCard from '@/components/CsCard/index.vue';
  import { Form } from 'ant-design-vue';
  import { createDefaultTester } from '@/views/ct/plan/type';
  import microConfirm from '@/utils/microConfirm';

  interface Props {
    modelValue?: object;
    disabled?: boolean;
    isView?: boolean;
  }
  const props = withDefaults(defineProps<Props>(), {
    disabled: false,
    isView: false,
  });

  const route = useRoute();
  const ruleFormRef = ref<typeof Form>();
  const { t } = useI18n();
  const modalVisible = ref<boolean>(false);

  provide('ruleFormRef', ruleFormRef);

  const userStore = useUserStore();

  const columns: TableColumnsType = [
    { title: t('main.ct.序号'), width: 80, dataIndex: 'index', key: 'index', fixed: 'left', align: 'center' },
    { title: t('main.ct.大区地区部'), dataIndex: 'regionName', key: '2', width: 150 },
    { title: t('main.ct.国家'), dataIndex: 'countryName', key: '2', width: 150 },
    { title: t('main.ct.子公司'), dataIndex: 'companyName', key: '2', width: 150 },
    { title: t('main.ct.作战单元'), dataIndex: 'unitName', key: 'unitName', width: 150 },
    { title: t('main.ct.PC控制人'), dataIndex: 'username', key: 'username', width: 150 },
    { title: t('main.ct.人员部门名称'), dataIndex: 'orgCodeDictText', key: 'orgCodeDictText', width: 150 },
    ...(!props.disabled ? [{ title: t('main.ct.操作'), key: 'operation', width: 80, fixed: 'right', align: 'center' }] : []),
  ];

  // 查看详情 禁用表单
  const isDetail = computed(() => {
    return route.params.type === 'detail';
  });
  provide(
    'disabled',
    computed(() => props.disabled || isDetail.value)
  );

  const defaultSelectedKeys = computed(() => {
    if (props.modelValue?.responsibilities && props.modelValue?.responsibilities?.length > 0) {
      return props.modelValue.responsibilities.map((item) => item.unitCode);
    }
    return [];
  });

  const emit = defineEmits(['update:modelValue', 'upload', 'clearValidate']);

  // 关联
  const add = () => {
    modalVisible.value = true;
  };

  // 删除
  const del = async (record: any, index: number) => {
    const isDel = await microConfirm.confirmDelete();
    if (!isDel) return;
    props.modelValue.responsibilities.splice(index, 1);
  };

  // add
  const getDate = (users = []) => {
    if (users && users.length === 0) return;
    const data = users.map((item) => {
      return {
        ...item,
        unitName: item.brandName, // 兼容
        userInfo: item.responsibilities?.userInfo || {
          avatar: '',
          delFlag: '',
          email: '',
          id: '',
          orgCode: '',
          orgCodeDictText: '',
          realname: '',
          roleCode: '',
          status: '',
          username: '',
        },
      };
    });
    if (props.modelValue.responsibilities && props.modelValue.responsibilities.length > 0) {
      const existingUnitKeys = new Set(props.modelValue.responsibilities.map((item) => item.unitCode));
      const uniqueData = data.filter((item) => !existingUnitKeys.has(item.unitCode));
      props.modelValue.responsibilities = [...props.modelValue.responsibilities, ...uniqueData];
    } else {
      props.modelValue.responsibilities = data;
    }

    clearValidate('responsibilities');
  };

  const clearValidate = async (fieldName: string | string[]) => {
    await nextTick();
    emit('clearValidate', fieldName);
  };
</script>

<style lang="less">
  .tester-info {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;

    .remarks {
      color: #ed6f6f;
    }
  }

  .tester-info-form-table {
    .ant-table-row {
      .ant-table-cell {
        padding: 0 10px !important;
      }
      .editable-cell {
        padding: 24px 0 0 !important;
      }
    }
    .mb0 {
      .ant-form-item {
        margin-bottom: 0 !important;
      }
    }
  }

  .form-item-h0 {
    margin-bottom: 0;
  }
  .form-item-h0 .ant-form-item-control-input {
    min-height: 0 !important;
  }
</style>
