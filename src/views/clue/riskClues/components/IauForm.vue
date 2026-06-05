<template>
  <cs-card :title="t('main.clue.线索判断')">
    <a-form ref="ruleFormRef" :model="formState" name="basic" layout="vertical" autocomplete="off" :disabled="disabled">
      <a-row :gutter="32">
        <a-col :span="8">
          <a-button type="link" style="padding: 0; margin-bottom: 10px" @click="hyperlinkFn()">{{ t('main.clue.风险信息查看') }}</a-button>
        </a-col>
      </a-row>
      <a-row :gutter="32">
        <CsFormItem :span="3" v-model="formState.isAudit" :label="t('main.clue.是否为审计项目')" form-type="radio" prop="isAudit" required />
        <a-col :span="8">
          <a-form-item
            name="needRectify"
            class="mb0"
            :rules="[{ required: true, message: t('main.saca.是否需要整改') + t('sys.form.不能为空'), trigger: 'change' }]"
          >
            <template #label>{{ t('main.saca.是否需要整改') }} </template>
            <a-radio-group v-model:value="formState.needRectify" name="radioGroup" @change="changeHasDefect(formState.needRectify)">
              <a-radio value="1">{{ t('main.ct.是') }}</a-radio>
              <a-radio value="2">{{ t('main.ct.否') }}</a-radio>
            </a-radio-group>
          </a-form-item>
        </a-col>
      </a-row>
      <a-row :gutter="32" style="margin-bottom: 16px" v-if="!disabled && hasDefect">
        <a-col :span="12" :offset="6">
          <a-button type="dashed" style="width: 100%" @click="add"><PlusOutlined />{{ t('main.clue.添加问题') }}</a-button>
        </a-col>
        <a-col :span="12" :offset="6" v-if="formState.auditIssueParams?.length === 0">
          <a-form-item
            v-if="!disabled && hasDefect"
            name="auditIssueParams"
            :rules="[{ required: true, message: t('main.clue.请添加问题'), trigger: 'change' }]"
            class="form-item-h0"
          />
        </a-col>
      </a-row>

      <template v-if="hasDefect">
        <template v-for="(item, index) in formState.auditIssueParams">
          <cs-card :title="`${t('main.clue.问题')} ${formState.auditIssueParams.length - index}`" show-extra>
            <template #extra>
              <a-button v-if="!disabled" size="small" type="primary" danger @click.stop="del(item, index)">{{ t('sys.btn.删除') }}</a-button>
            </template>

            <a-row :gutter="32" style="margin-top: 16px">
              <CsFormItem :span="3" :label="t('main.ct.缺陷编号')" :model-value="item.coding || t('main.ct.系统自动生成')" disabled-item />
              <CsFormItem :span="3" :label="t('main.clue.问题名称')" v-model="item.name" required :prop="['auditIssueParams', index, 'name']" />
              <CsFormItem
                :span="3"
                :label="t('main.clue.问题涉及领域')"
                :model-value="item.businessDomain"
                disabled-item
                form-type="select"
                code="business_domain"
              />
              <CsFormItem :span="3" :label="t('main.clue.相关风险点')" :model-value="item.riskName || formState.cluesInfo?.riskName" disabled-item />
              <CsFormItem
                :span="3"
                :label="t('main.clue.问题重要性')"
                v-model="item.flawLevel"
                form-type="select"
                code="defect_level"
                :prop="['auditIssueParams', index, 'flawLevel']"
                required
              />
              <CsFormItem
                :span="3"
                :label="t('main.clue.问题类别')"
                v-model="item.flawType"
                form-type="select"
                code="defect_type"
                :prop="['auditIssueParams', index, 'flawType']"
                required
              />

              <CsFormItem
                :span="3"
                :label="t('main.clue.涉及金额（万元）')"
                v-model="item.flawMoneyInvolved"
                :prop="['auditIssueParams', index, 'flawMoneyInvolved']"
                :rules="priceRules"
              />

              <a-col :span="8">
                <a-form-item
                  :label="t('main.clue.管理责任人')"
                  :name="['auditIssueParams', index, 'admPersonCharge']"
                  :rules="[{ required: false, message: t('sys.form.请选择'), trigger: 'change' }]"
                >
                  <PersonSelect
                    :model-value="item.admPersonCharge"
                    :name="item.admPersonChargeName"
                    :disabled="disabled"
                    @update:user="
                      (user) => {
                        ((item.admPersonCharge = user.username), (item.admPersonChargeName = user.realname)),
                          clearValidate([['auditIssueParams', index, 'admPersonCharge']]);
                      }
                    "
                  />
                  <!--<JSelectUser-->
                  <!--  v-model:value="item.admPersonCharge"-->
                  <!--  @update:value="clearValidate(['auditIssueParams', index, 'admPersonCharge'])"-->
                  <!--  :disabled="disabled"-->
                  <!--  :showButton="false"-->
                  <!--  :isRadioSelection="true"-->
                  <!--  :multiple="false"-->
                  <!--  :placeholder="t('main.index.请选择')"-->
                  <!--/>-->
                </a-form-item>
              </a-col>
              <a-col :span="8">
                <a-form-item
                  :label="t('main.clue.主要责任人')"
                  :name="['auditIssueParams', index, 'principalPersonCharge']"
                  :rules="[{ required: true, message: t('sys.form.请选择'), trigger: 'change' }]"
                >
                  <PersonSelect
                    :model-value="item.principalPersonCharge"
                    :name="item.principalPersonChargeName"
                    :disabled="disabled"
                    @update:user="
                      (user) => {
                        ((item.principalPersonCharge = user.username), (item.principalPersonChargeName = user.realname)),
                          clearValidate([['auditIssueParams', index, 'principalPersonCharge']]);
                      }
                    "
                  />
                </a-form-item>
              </a-col>

              <CsFormItem :span="3" :label="t('main.clue.问题创建人')" :model-value="item.createBy_dictText" disabled-item />
              <!--<a-col :span="8">-->
              <!--  <a-form-item :label="t('main.clue.问题创建人')">-->
              <!--    &lt;!&ndash;<JSelectUser&ndash;&gt;-->
              <!--    &lt;!&ndash;  v-model:value="item.createBy"&ndash;&gt;-->
              <!--    &lt;!&ndash;  :disabled="true"&ndash;&gt;-->
              <!--    &lt;!&ndash;  :showButton="false"&ndash;&gt;-->
              <!--    &lt;!&ndash;  :isRadioSelection="true"&ndash;&gt;-->
              <!--    &lt;!&ndash;  :multiple="false"&ndash;&gt;-->
              <!--    &lt;!&ndash;  :placeholder="t('main.index.请选择')"&ndash;&gt;-->
              <!--    &lt;!&ndash;/>&ndash;&gt;-->
              <!--  </a-form-item>-->
              <!--</a-col>-->
              <a-col :span="8">
                <a-form-item :label="t('main.clue.问题发现人')">
                  <!--<JSelectUser-->
                  <!--  v-model:value="item.issueDiscoverer"-->
                  <!--  :disabled="disabled"-->
                  <!--  :showButton="false"-->
                  <!--  :isRadioSelection="true"-->
                  <!--  :multiple="false"-->
                  <!--  :placeholder="t('main.index.请选择')"-->
                  <!--/>-->
                  <PersonSelect
                    :model-value="item.issueDiscoverer"
                    :name="item.issueDiscovererName"
                    :disabled="disabled"
                    @update:user="
                      (user) => {
                        (item.issueDiscoverer = user.username), (item.issueDiscovererName = user.realname);
                      }
                    "
                  />
                </a-form-item>
              </a-col>

              <CsFormItem
                :span="1"
                :label="t('main.clue.审计问题描述')"
                v-model="item.issueDescribe"
                form-type="textarea"
                required
                :prop="['auditIssueParams', index, 'issueDescribe']"
              />
              <CsFormItem
                :span="1"
                :label="t('main.clue.审计根因分析')"
                v-model="item.rootCauseAnalysis"
                form-type="textarea"
                required
                :prop="['auditIssueParams', index, 'rootCauseAnalysis']"
              />
              <CsFormItem
                :span="1"
                :label="t('main.clue.整改措施')"
                v-model="item.rectificationMeasures"
                form-type="textarea"
                required
                :prop="['auditIssueParams', index, 'rectificationMeasures']"
              />

              <a-col>
                <a-form-item :label="t('main.clue.附件')">
                  <UploadFile v-model="item.fileList" :key="index" limit="999" :disabled="disabled" />
                </a-form-item>
              </a-col>
            </a-row>
          </cs-card>
        </template>
      </template>

      <template v-if="formState.needRectify === '2'">
        <CsFormItem :span="1" :label="t('main.clue.说明描述')" v-model="formState.noNeedReason" form-type="textarea" />
      </template>
    </a-form>
  </cs-card>
</template>

<script lang="ts" name="IauForm" setup>
  import CsCard from '@/components/CsCard/index.vue';
  import UploadFile from '@/views/components/upload/UploadFile.vue';
  import { provide, ref, nextTick, onMounted, reactive, computed, watch } from 'vue';
  import { Form } from 'ant-design-vue';
  import microHelper from '@/utils/microHelper';
  import { useRoute, useRouter } from 'vue-router';
  import { useI18n } from '@/hooks/web/useI18n';
  import { useMessage } from '@/hooks/web/useMessage';
  import microConfirm from '@/utils/microConfirm';
  import { AuditDetailItem, AuditIssueParamsItem } from '@/views/clue/riskClues/type.d';
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import { PlusOutlined } from '@ant-design/icons-vue';
  import { checkNumberFixed6 } from '@/utils/form-validate';
  import { getAuditDetail, saveAudit } from '@/views/clue/riskClues/api';
  import PersonSelect from '@/views/components/personSelect/index.vue';
  import { useUserStoreWithOut } from '@/store/modules/user';
  import { navigateToRiskInfo } from '@/views/clue/riskClues/riskNavigation';

  interface Props {
    viewId?: string;
    disabled: boolean;
  }
  const props = withDefaults(defineProps<Props>(), {
    viewId: '',
  });

  const { createMessage, createConfirm } = useMessage();
  const { t } = useI18n();
  const route = useRoute();
  const router = useRouter();
  const id = route.params.id;
  const pageType = route.params.type;
  const clueType = route.params?.clueType;
  const loading = ref(false);
  const formState = reactive(new AuditDetailItem());
  const ruleFormRef = ref<typeof Form>();
  const userStore = useUserStoreWithOut();
  const userInfo = userStore.getUserInfo;

  provide('ruleFormRef', ruleFormRef);

  const emit = defineEmits(['loading', 'getstate']);

  const disabled = computed(() => {
    return pageType === 'detail' || formState.cluesInfo?.state === '1';
  });
  const hasDefect = computed(() => {
    return formState.needRectify === '1';
  });
  provide(
    'disabled',
    computed(() => props.disabled || disabled.value)
  );

  const priceRules = computed(() => [
    {
      validator: checkNumberFixed6,
      message: t('sys.validator.请输入正确金额，最多保留六位小数'),
      trigger: 'blur',
    },
  ]);

  // watch(
  //   () => props.modelValue,
  //   (newVal) => {
  //     debugger
  //     Object.assign(formState, newVal);
  //   },
  //   { immediate: true, deep: true }
  // );

  watch(
    () => loading.value,
    (newVal) => {
      emit('loading', newVal);
    },
    { immediate: true, deep: true }
  );

  const getEntity = async () => {
    loading.value = true;
    const res = await getAuditDetail({ id });
    Object.assign(formState, {
      ...res,
      isAudit: res.cluesInfo?.isAudit || '',
      noNeedReason: res.cluesInfo?.noNeedReason || '',
      needRectify: res.cluesInfo?.needRectify || '',
      auditIssueParams: res.auditIssueDetail || [],
    });
    await nextTick();
    await emit('getstate', formState.cluesInfo?.state === '1');
    loading.value = false;
  };

  const handleSubmit = async () => {
    const isSubmit = await handleSave(false);
    if (!isSubmit) return;
    await microHelper.closeAndPush({ name: props.viewId });
    await resetForm();
  };

  const handleSave = async (close = true) => {
    const valid = await validateForm();
    if (!valid) return false;

    const isSubmit = close ? await microConfirm.confirmSave() : await microConfirm.confirmSubmission();
    if (!isSubmit) return false;

    let isYes = false;
    if (formState.needRectify === '1') {
      isYes = await microConfirm.confirmSubmission(t('main.clue.是否直接发起整改'), t('main.clue.提示'), t('main.clue.是'), t('main.clue.否'));
    }

    const params = {
      id,
      isAudit: formState.isAudit,
      noNeedReason: formState.noNeedReason,
      needRectify: formState.needRectify,
      auditIssueParams: formState.auditIssueParams,
    };
    emit('loading', true);
    try {
      const res = await saveAudit(params);
      createMessage.success(t('main.index.提交成功'));
      await microHelper.reloadPage(props.viewId);
      if (isYes) {
        const entity = {
          issueIds: res.auditIssueList.map((item) => {
            return {
              id: item.id,
              unitCode: item.unitCode,
              type: '3',
            };
          }),
        };
        // await microHelper.closeCurrent();
        // await microHelper.closeAndPush({ name: props.viewId });
        await microHelper.closeAndPush({
          name: 'DefectLedgerForm',
          params: { type: 'add' },
          query: {
            tab: `${t('main.rectification.发起整改')}`,
            sourceType: '3',
            entity: encodeURIComponent(JSON.stringify(entity)),
          },
        });
      } else {
        await microHelper.closeAndPush({ name: props.viewId });
      }
      emit('loading', false);
    } catch (error) {
      emit('loading', false);
    }
  };

  const hyperlinkFn = async () => {
    const riskRelationId = formState.cluesInfo?.riskRelationId ?? '';
    await navigateToRiskInfo((+clueType - 3).toString(), riskRelationId);
  };

  const resetForm = async () => {
    await nextTick();
    await ruleFormRef?.value?.resetFields();
  };

  const changeHasDefect = (val) => {
    if (val === '2' && formState.auditIssueParams && formState.auditIssueParams.length > 0) {
      formState.needRectify = '1';
      createConfirm({
        content: t('main.clue.将清空所有已添加的问题但同时保留问题信息'),
        onOk: () => {
          formState.needRectify = '2';
        },
        onCancel: () => {
          formState.needRectify = '1';
        },
      });
    }
  };

  // 关联
  const add = async () => {
    const newItem = new AuditIssueParamsItem();
    Object.assign(newItem, {
      createBy: userInfo.username,
      createBy_dictText: userInfo.realname,
      businessDomain: formState.cluesInfo?.businessDomain || '',
      riskName: formState.cluesInfo?.riskName || '',
      unitCode: formState.cluesInfo?.mainBody || '',
    });

    formState?.auditIssueParams?.unshift(newItem);
  };

  // 删除
  const del = async (record: any, index: number) => {
    const isDel = await microConfirm.confirmDelete();
    if (!isDel) return;
    formState.auditIssueParams.splice(index, 1);
    // hasDefect.value = formState.auditIssueParams.length > 0 ? '1' : '2';
    // await clearValidate();
  };

  const clearValidate = async (fieldName: string) => {
    await nextTick();
    await ruleFormRef?.value?.clearValidate(fieldName);
  };

  const validateForm = async () => {
    const valid = ruleFormRef?.value?.validate();
    if (valid) {
      await scrollToFirstError();
    }
    return valid;
  };

  const scrollToFirstError = async () => {
    await nextTick();
    await new Promise((r) => setTimeout(r, 30));
    const errorElements = document.querySelectorAll('.ant-form-item-explain-error');
    if (errorElements.length > 0) {
      errorElements[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  defineExpose({
    handleSubmit,
    handleSave,
    resetForm,
    getEntity,
  });
</script>
