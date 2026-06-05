<!-- 抽样方案配置表单 -->
<template>
  <a-layout class="company-cancellation-form p-[16px]" :key="id">
    <a-layout-content class="mh-[280px] m-0">
      <CsCard :title="t('main.index.规则信息')">
        <div class="product-release-base-info-form">
          <a-form ref="formRef" :model="formState" layout="vertical" :disabled="disabled" :wrapper-col="{ span: 24 }">
            <a-row :gutter="32">
              <a-col :span="8">
                <a-form-item :label="t('main.index.规则编号')" required>
                  <div v-if="pageType === 'add'" style="color: rgba(0, 0, 0, 0.25); font-size: 14px">
                    {{ t('main.index.系统自动生成') }}
                  </div>
                  <a-input v-else v-model:value="formState.ruleCode" required disabled />
                </a-form-item>
              </a-col>
              <CsFormItem
                :span="3"
                :rows="1"
                :label="t('main.index.规则名称')"
                v-model="formState.ruleName"
                form-type="input"
                prop="ruleName"
                required
                :disabled-item="disabled"
              />
              <!--<CsFormItem-->
              <!--  :span="3"-->
              <!--  :rows="1"-->
              <!--  :label="t('main.index.抽样方式')"-->
              <!--  v-model="formState.samplingMethod"-->
              <!--  prop="samplingMethod"-->
              <!--  form-type="select"-->
              <!--  code="sampling_method"-->
              <!--  required-->
              <!--  :disabled-item="disabled"-->
              <!--/>-->
              <!--<a-col class="gutter-row" :span="8" v-if="formState.samplingMethod !== '2'">-->
              <!--  <a-form-item-->
              <!--    :label="t('main.index.抽样方案')"-->
              <!--    :name="formState.samplingMethod === '1' ? 'samplingRuleId' : 'samplingRuleId'"-->
              <!--    :rules="[{ required: true, message: t('sys.form.请选择'), trigger: 'change' }]"-->
              <!--  >-->
              <!--    <SamplingSelect-->
              <!--      v-model="formState.samplingRuleId"-->
              <!--      :name="formState.schemeName"-->
              <!--      @update:name="-->
              <!--        (name) => {-->
              <!--          clearValidate('samplingRuleId');-->
              <!--        }-->
              <!--      "-->
              <!--    />-->
              <!--  </a-form-item>-->
              <!--</a-col>-->

              <CsFormItem
                :span="3"
                :rows="1"
                :label="t('main.index.自动分配频率')"
                v-model="formState.autoAssignFrequency"
                prop="autoAssignFrequency"
                form-type="select"
                code="auto_assign_frequency"
                required
                :disabled-item="disabled"
              />
              <!--<CsFormItem check :label="t('main.index.状态')" v-model="formState.status" :span="1" required prop="status" />-->
              <a-col class="gutter-row" :span="8">
                <a-form-item :label="t('main.index.状态')" name="status" :rules="[{ required: true, message: t('sys.form.请选择') }]">
                  <a-switch
                    v-model:checked="formState.status"
                    :checked-children="t('main.index.启用')"
                    :checked-value="1"
                    :un-checked-value="2"
                    :un-checked-children="t('main.index.禁用')"
                  />
                </a-form-item>
              </a-col>
              <CsFormItem
                :span="3"
                :rows="1"
                :label="t('main.index.创建人')"
                v-model="formState.createBy_dictText"
                prop="createBy_dictText"
                form-type="input"
                disabled-item
              />
              <CsFormItem
                :span="3"
                :rows="1"
                :label="t('main.index.创建人部门')"
                v-model="formState.sysOrgCode_dictText"
                prop="sysOrgCode_dictText"
                form-type="input"
                disabled-item
              />
              <!--<CsFormItem-->
              <!--  :span="3"-->
              <!--  :rows="1"-->
              <!--  :label="t('main.index.创建时间')"-->
              <!--  v-model="formState.createTime"-->
              <!--  prop="createTime"-->
              <!--  form-type="input"-->
              <!--  disabled-item-->
              <!--/>-->
            </a-row>
          </a-form>
        </div>
      </CsCard>
      <div class="form-footer">
        <a-button type="primary" @click="handleSave" v-if="pageType !== 'detail'">{{ t('sys.btn.保存') }}</a-button>
        <a-button @click="handleCancel">{{ t('sys.btn.取消') }}</a-button>
      </div>
    </a-layout-content>
  </a-layout>
</template>

<script lang="ts" name="RuleForm" setup>
  import { computed, onMounted, provide, ref, watch } from 'vue';
  import { useRoute } from 'vue-router';
  import { addRule, updateRule, getRuleDetail } from './api';
  import { useI18n } from '@/hooks/web/useI18n';
  import { RuleFormData } from './type';
  import { useUserStore } from '@/store/modules/user';
  import { Form, message, Modal } from 'ant-design-vue';
  import CsCard from '@/components/CsCard/index.vue';
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import microHelper from '@/utils/microHelper';
  import microConfirm from '@/utils/microConfirm';

  const { t } = useI18n();

  const route = useRoute();
  const userStore = useUserStore();
  const pageType = route.params.type as string;
  const pageId = route.params.id;
  const id = pageId ?? 'new';
  const disabled = computed(() => {
    return pageType === 'detail' ? true : false;
  });

  const formRef = ref<typeof Form>();
  provide('formRef', formRef);

  const formState = ref<RuleFormData>({
    id: 0,
    createBy: '',
    createTime: '',
    updateBy: '',
    updateTime: '',
    sysOrgCode: '',
    delFlag: '',
    ruleCode: '',
    ruleName: '',
    schemeName: '',
    samplingMethod: '',
    samplingRuleId: '',
    autoAssignFrequency: '',
    createBy_dictText: '',
    sysOrgCode_dictText: '',
    createTimeStart: '',
    createTimeEnd: '',
    status: 1,
    timestamp: '',
  });

  watch(
    () => formState.value.samplingMethod,
    () => {
      if (formState.value.samplingMethod && formRef.value) {
        formRef.value.clearValidate(['samplingMethod']);
      }
    },
    { deep: true }
  );
  // watch(
  //   () => formState.value.samplingMethod,
  //   (newVal) => {
  //     if (formState.value.samplingMethod) {
  //       formRef.value.clearValidate(['samplingMethod']);
  //     }
  //   },
  //   { deep: true }
  // );
  watch(
    () => formState.value.autoAssignFrequency,
    () => {
      if (formState.value.autoAssignFrequency && formRef.value) {
        formRef.value.clearValidate(['autoAssignFrequency']);
      }
    },
    { deep: true }
  );

  // 初始化时获取登录用户信息
  onMounted(() => {
    if (pageType === 'add') {
      const userInfo = userStore.getUserInfo;
      if (userInfo) {
        // 正确的变量名
        formState.value.createBy_dictText = userInfo.realname || userInfo.username || '';
        formState.value.sysOrgCode_dictText = userInfo.orgCodeDictText || userInfo.orgCode || '';
        // 填充状态 - 默认启用
        formState.value.status = 1;
      }
    }
    if ((pageType === 'detail' || pageType === 'edit') && pageId) {
      getRuleDetail({ id: pageId }).then((res) => {
        if (res) {
          Object.assign(formState.value, res);
        }
      });
    }
  });

  // const handleSave = () => {
  //   if (pageType === 'add') {
  //     addRule(formState.value).then(() => {
  //       message.success(t('main.index.保存成功'));
  //       microHelper.closeCurrent();
  //     });
  //   } else {
  //     updateRule(formState.value).then(() => {
  //       microHelper.closeCurrent();
  //     });
  //   }
  // };

  const handleSave = async () => {
    try {
      if (formRef.value) {
        const fieldsToValidate = Object.keys(formState.value).filter((key) => key !== 'ruleCode');
        await formRef.value.validateFields(fieldsToValidate);
      }
    } catch (error) {
      return;
    }

    const isSave = await microConfirm.confirmSave();
    if (!isSave) return;

    if (pageType === 'add') {
      try {
        await addRule(formState.value);
        message.success(t('main.index.保存成功'));
        microHelper.closeCurrent({ name: 'Rule' });
        await microHelper.reloadPage('Rule');
      } catch (error) {
        // message.error(t('main.index.保存失败'));
      }
    } else {
      try {
        await updateRule(formState.value);
        microHelper.closeCurrent({ name: 'Rule' });
        await microHelper.reloadPage('Rule');
      } catch (error) {
        // message.error(t('main.index.保存失败'));
      }
    }
  };

  const handleCancel = async () => {
    if (pageType === 'detail') {
      await microHelper.closeAndPush({ name: 'Rule' });
    } else {
      await microConfirm.confirmClose(true, { name: 'Rule' });
    }
  };
</script>

<style scoped></style>
