<template>
  <a-layout class="company-cancellation-form p-[16px]" :key="id">
    <a-spin tip="Loading..." :spinning="loading">
      <a-layout-content class="mh-[280px] m-0">
        <CsCard :title="t('main.index.基本信息')">
          <a-form ref="ruleFormRef" :model="formState" layout="vertical" :wrapper-col="{ span: 24 }" :disabled="disabled">
            <a-row :gutter="32">
              <CsFormItem :span="3" :label="t('main.index.大区/地区部')" v-model="formState.regionOrgPlatNodeOutDto.regionName" disabled-item />
              <CsFormItem
                :span="3"
                :label="t('main.index.国家')"
                v-if="formState.regionOrgPlatNodeOutDto.countryName"
                v-model="formState.regionOrgPlatNodeOutDto.countryName"
                disabled-item
              />
              <CsFormItem
                v-if="formState.regionOrgPlatNodeOutDto.unit_dictText"
                :span="3"
                :label="t('main.index.子公司')"
                v-model="formState.regionOrgPlatNodeOutDto.companyName"
                disabled-item
              />
              <CsFormItem
                v-if="formState.regionOrgPlatNodeOutDto.jointName"
                :span="3"
                :label="t('main.index.作战单元')"
                v-model="formState.regionOrgPlatNodeOutDto.jointName"
                disabled-item
              />
              <CsFormItem
                :span="3"
                :label="t('main.index.人员类型')"
                v-model="formState.memberType"
                prop="memberType"
                form-type="select"
                code="member_type"
                required
                :disabled-item="disabled"
              />
              <template v-if="['1', '2'].includes(formState.memberType)">
                <a-col class="gutter-row" :span="8">
                  <a-form-item
                    :label="t('main.index.人员名称')"
                    name="commandBy"
                    :rules="[{ required: true, message: t('sys.form.请选择'), trigger: 'change' }]"
                  >
                    <PersonSelect
                      :model-value="formState.commandBy"
                      :name="formState.userInfo.realname"
                      @update:user="getUser"
                      @update:name="
                        (name) => {
                          (formState.userInfo.realname = name), clearValidate('commandBy');
                        }
                      "
                    />
                  </a-form-item>
                </a-col>
                <CsFormItem :span="3" :label="t('main.index.部门名称')" v-model="formState.userInfo.orgCodeDictText" disabled-item />
                <CsFormItem :span="3" :label="t('main.index.邮箱')" v-model="formState.userInfo.email" form-type="input" disabled-item />
              </template>
              <a-col class="gutter-row" :span="8" v-if="formState.memberType === '3'">
                <a-form-item
                  :label="t('main.index.选择角色')"
                  name="roleCode"
                  :rules="[{ required: true, message: t('sys.form.请选择'), trigger: 'change' }]"
                >
                  <ApiSelect
                    :value="formState.roleCode"
                    @change="getRoleCode"
                    mode="multiple"
                    :api="getAllRolesListNoByTenant"
                    label-field="roleName"
                    value-field="id"
                    :immediate="false"
                  />
                </a-form-item>
              </a-col>

              <CsFormItem :span="3" :label="t('main.index.创建人')" v-model="formState.createUserInfo.realname" prop="ruleId" disabled-item />
              <CsFormItem
                :span="3"
                :label="t('main.index.创建人部门')"
                v-model="formState.createUserInfo.orgCodeDictText"
                prop="ruleId"
                disabled-item
              />
              <!--<CsFormItem-->
              <!--  :span="3"-->
              <!--  :label="t('main.index.创建时间')"-->
              <!--  v-model="formState.createTime"-->
              <!--  disabled-item-->
              <!--/>-->
            </a-row>
          </a-form>
        </CsCard>

        <div class="form-footer">
          <a-button type="primary" @click="handleSave" v-if="pageType !== 'detail'">{{ t('sys.btn.保存') }}</a-button>
          <a-button @click="handleCancel">{{ pageType === 'detail' ? t('sys.btn.关闭') : t('sys.btn.取消') }}</a-button>
        </div>
      </a-layout-content>
    </a-spin>
  </a-layout>
</template>

<script lang="ts" name="ResponsibilitySystemForm" setup>
  import { getAllRolesListNoByTenant } from '@/views/system/user/user.api';
  import PersonSelect from '@/views/components/personSelect/index.vue';
  import CsCard from '@/components/CsCard/index.vue';
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import { computed, onMounted, onUnmounted, ref, nextTick, provide, reactive } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import { useI18n } from '@/hooks/web/useI18n';
  import { useUserStoreWithOut } from '@/store/modules/user';
  import { AddParam } from './type.d';
  import { Form, message } from 'ant-design-vue';
  import { saveOrUpdate, detail } from './api';
  import microHelper from '@/utils/microHelper';
  import microConfirm from '@/utils/microConfirm';
  import ApiSelect from '@/components/Form/src/components/ApiSelect.vue';

  const ruleFormRef = ref<typeof Form>();
  provide('ruleFormRef', ruleFormRef);

  const { t } = useI18n();
  const LAST_ROUTE_NAME = 'ResponsibilitySystem';
  const userStore = useUserStoreWithOut();
  const route = useRoute();
  const router = useRouter();
  const id = route.params.id;
  // 获取路由状态 add添加，edit编辑，detail详情
  const pageType = route.params.type;

  const disabled = computed(() => {
    return pageType === 'detail';
  });

  const formState = reactive(new AddParam());

  const loading = ref(false);

  const validateForm = async () => {
    try {
      await ruleFormRef.value?.validate();
      return true;
    } catch (error) {
      return false;
    }
  };

  const handleSave = async () => {
    const valid = await validateForm();
    if (!valid) return;
    const params = {
      ...formState,
      roleCode: formState.roleCode ? formState.roleCode.join() : '',
    };
    const isSubmit = await microConfirm.confirmSubmission();
    if (!isSubmit) return;
    loading.value = true;
    try {
      await saveOrUpdate(params, id);
      message.success(t('main.index.保存成功'));
      loading.value = false;
      await microHelper.closeCurrent({ name: LAST_ROUTE_NAME });
      await microHelper.reloadPage('ResponsibilitySystem');
    } catch (error) {
      loading.value = false;
    }
  };

  const clearValidate = async (key) => {
    await nextTick();
    ruleFormRef.value?.clearValidate([key]);
  };

  const getUser = (user) => {
    formState.commandBy = user.username;
    formState.userInfo.realname = user.realname;
    formState.userInfo.orgCodeDictText = user.orgCodeTxt;
    formState.userInfo.email = user.email;
  };

  const initEntity = () => {
    const entity = JSON.parse(decodeURIComponent(route.query.entity));
    formState.regionOrgPlatNodeOutDto.regionName = entity.area;
    formState.regionOrgPlatNodeOutDto.countryName = entity.country;
    formState.regionOrgPlatNodeOutDto.companyName = entity.conpany;
    formState.regionOrgPlatNodeOutDto.jointName = entity.unit_dictText;
    formState.type = entity.type;
    formState.key = entity.key;

    formState.createUserInfo.realname = userStore.getUserInfo.realname;
    formState.createUserInfo.orgCodeDictText = userStore.getUserInfo.orgCodeDictText;
  };

  const getEntity = async () => {
    loading.value = true;
    const data = await detail(id);
    data.memberType = data.memberType ? data.memberType.toString() : '';
    data.roleCode = data.roleCode ? data.roleCode.split(',') : [];
    // data.roleCode = ['1950132358645112834', '1950139556318240769', '1950801988678148097']
    Object.assign(formState, data);
    loading.value = false;
  };

  const handleCancel = async () => {
    // 显示取消确认提示
    if (pageType === 'detail') {
      await microHelper.closeAndPush({ name: LAST_ROUTE_NAME });
    } else {
      await microConfirm.confirmClose(true, { name: LAST_ROUTE_NAME });
    }
  };

  const getRoleCode = async (roleCode) => {
    formState.roleCode = roleCode;
  };

  // 初始化时获取登录用户信息
  onMounted(async () => {
    if (pageType === 'add') {
      await initEntity();
    } else {
      await getEntity();
    }
  });
</script>

<style scoped></style>
