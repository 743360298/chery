<template>
  <!--异步字典下拉搜素-->
  <a-select
    v-if="async"
    v-bind="attrs"
    v-model:value="selectedAsyncValue"
    showSearch
    labelInValue
    allowClear
    :getPopupContainer="getParentContainer"
    :placeholder="placeholder"
    :filterOption="isDictTable ? false : filterOption"
    :notFoundContent="loading ? undefined : null"
    @focus="handleAsyncFocus"
    @search="loadData"
    @change="handleAsyncChange"
    @popupScroll="handlePopupScroll"
    :mode="multiple?'multiple':''"
    @select="handleSelect"
    @deselect="handleDeSelect"
  >
    <template #notFoundContent>
      <a-spin size="small" />
    </template>
    <a-select-option v-for="d in options" :key="d?.value" :value="d?.value">{{ d?.text }}</a-select-option>
  </a-select>
  <!--字典下拉搜素-->
  <a-select
    v-else
    v-model:value="selectedValue"
    v-bind="attrs"
    showSearch
    :getPopupContainer="getParentContainer"
    :placeholder="placeholder"
    :filterOption="filterOption"
    :notFoundContent="loading ? undefined : null"
    :dropdownAlign="{overflow: {adjustY: adjustY }}"
    @change="handleChange"
    :mode="multiple?'multiple':''"
    @select="handleSelect"
    @deselect="handleDeSelect"
  >
    <template #notFoundContent>
      <a-spin v-if="loading" size="small" />
    </template>
    <a-select-option v-for="d in options" :key="d?.value" :value="d?.value">{{ d?.text }}</a-select-option>
  </a-select>
</template>

<script lang="ts">
  import { useDebounceFn } from '@vueuse/core';
  import { defineComponent, PropType, ref, reactive, watchEffect, computed, unref, watch, onMounted } from 'vue';
  import { propTypes } from '@/utils/propTypes';
  import { useAttrs } from '@/hooks/core/useAttrs';
  import { initDictOptions } from '@/utils/dict/index';
  import { defHttp } from '@/utils/http/axios';
  import { debounce } from 'lodash-es';
  import { setPopContainer } from '@/utils';
  import { isObject } from '@/utils/is';

  export default defineComponent({
    name: 'JSearchSelect',
    inheritAttrs: false,
    props: {
      value: propTypes.oneOfType([propTypes.string, propTypes.number]),
      dict: propTypes.string,
      dictOptions: {
        type: Array,
        default: () => [],
      },
      async: propTypes.bool.def(false),
      placeholder: propTypes.string,
      popContainer: propTypes.string,
      pageSize: propTypes.number.def(10),
      getPopupContainer: {
        type: Function,
        default: (node) => node?.parentNode,
      },
      //默认开启Y轴溢出位置调整，因此在可视空间不足时下拉框位置会自动上移，导致Select的输入框被遮挡。需要注意的是，默认情况是是可视空间，而不是所拥有的空间

      adjustY:propTypes.bool.def(true),

      //是否在有值后立即触发change
      immediateChange: propTypes.bool.def(false),

      //支持传入查询参数，如排序信息
      params:{
        type: Object,
        default: ()=>{}
      },


      //是否为多选
      multiple:{
        type: Boolean,
        default: false
      },

    },
    emits: ['change', 'update:value'],
    setup(props, { emit, refs }) {
      const options = ref<any[]>([]);
      const loading = ref(false);

      const attrs = useAttrs({'excludeDefaultKeys': false});

      const selectedValue = ref([]);
      const selectedAsyncValue = ref([]);
      const lastLoad = ref(0);
      // 是否根据value加载text
      const loadSelectText = ref(true);
      // 异步(字典表) - 滚动加载时会用到
      let isHasData = true;
      let scrollLoading = false;
      let pageNo = 1;
      let searchKeyword = '';

      // 是否是字典表
      const isDictTable = computed(() => {
        if (props.dict) {
          return props.dict.split(',').length >= 2
        }
        return false;
      })

      /**
       * 监听字典code
       */
      watch(() => props.dict, () => {
        if (!props.dict) {
          return
        }
        if (isDictTable.value) {
          initDictTableData();
        } else {
          initDictCodeData();
        }
      }, {immediate: true});

      /**
       * 监听value
       */
      watch(
        () => props.value,
        (val) => {
          if (val || val === 0) {
            initSelectValue();
          } else {
            selectedValue.value = [];
            selectedAsyncValue.value = [];
          }
        },
        { immediate: true }
      );
      /**
       * 监听dictOptions
       */
      watch(
        () => props.dictOptions,
        (val) => {
          if (val && val.length >= 0) {
            options.value = [...val];
          }
        },
        { immediate: true }
      );
      /**
       * 异步查询数据
       */
      const loadData = debounce(async function loadData(value) {
        if (!isDictTable.value) {
          return;
        }

        pageNo = 1;
        isHasData = true;
        searchKeyword = value;


        lastLoad.value += 1;
        const currentLoad = unref(lastLoad);
        options.value = [];
        loading.value = true;
        let keywordInfo = getKeywordParam(value);

        keywordInfo = keywordInfo.replaceAll("'", '');

        // 字典code格式：table,text,code
        defHttp
          .get({
            url: `/sys/dict/loadDict/${props.dict}`,
            params: { keyword: keywordInfo, pageSize: props.pageSize, pageNo },
          })
          .then((res) => {
            loading.value = false;
            if (res && res.length > 0) {
              if (currentLoad != unref(lastLoad)) {
                return;
              }
              options.value = res;

              pageNo++;

            } else {

              pageNo == 1 && (isHasData = false);

            }
          });
      }, 300);
      /**
       * 初始化value
       */
      function initSelectValue() {

        if (loadSelectText.value === false) {
          loadSelectText.value = true;
          return;
        }

        let { async, value, dict } = props;
        if (async) {
          if (!selectedAsyncValue || !selectedAsyncValue.key || selectedAsyncValue.key !== value) {
            defHttp.get({ url: `/sys/dict/loadDictItem/${dict}`, params: { key: value } }).then((res) => {
              if (res && res.length > 0) {

                //判断组件是否为多选
                if(props.multiple){
                  if(value){
                    let arr: any = [];
                    //多选返回的是以逗号拼接的方式
                    let values = value.toString().split(',');
                    for (let i = 0; i < res.length; i++) {
                      let obj = {
                        key: values[i],
                        label: res[i],
                      };
                      arr.push(obj);
                      selectedValue.value.push(obj.key);
                    }
                    selectedAsyncValue.value = arr;
                  }
                } else {
                  let obj = {
                    key: value,
                    label: res,
                  };
                  if (props.value == value) {
                    selectedAsyncValue.value = { ...obj };
                  }

                  if(props.immediateChange == true){
                    emit('change', props.value);
                  }


                }
              }
            });
          }
        } else {

          if(!props.multiple){
            selectedValue.value = value.toString();

            if(props.immediateChange == true){
              emit('change', value.toString());
            }

          }else{
            //多选的情况下需要转成数组
            selectedValue.value = value.toString().split(',');
          }

        }
      }

      /**
       * 初始化字典下拉数据
       */
      async function initDictTableData() {
        let { dict, async, dictOptions, pageSize } = props;
        if (!async) {
          //如果字典项集合有数据
          if (dictOptions && dictOptions.length > 0) {
            options.value = dictOptions;
          } else {
            //根据字典Code, 初始化字典数组
            let dictStr = '';
            if (dict) {
              let arr = dict.split(',');
              if (arr[0].indexOf('where') > 0) {
                let tbInfo = arr[0].split('where');
                dictStr = tbInfo[0].trim() + ',' + arr[1] + ',' + arr[2] + ',' + encodeURIComponent(tbInfo[1]);
              } else {
                dictStr = dict;
              }
              //根据字典Code, 初始化字典数组
              const dictData = await initDictOptions(dictStr);
              options.value = dictData;
            }
          }
        } else {
          if (!dict) {
            console.error('搜索组件未配置字典项');
          } else {

            pageNo = 1;
            isHasData = true;
            searchKeyword = '';


            //异步一开始也加载一点数据
            loading.value = true;
            let keywordInfo = getKeywordParam('');
            defHttp
              .get({
                url: `/sys/dict/loadDict/${dict}`,
                params: { pageSize: pageSize, keyword: keywordInfo, pageNo },
              })
              .then((res) => {
                loading.value = false;
                if (res && res.length > 0) {
                  options.value = res;

                  pageNo++;

                } else {

                  pageNo == 1 && (isHasData = false);

                }
              });
          }
        }
      }

      /**
       * 查询数据字典
       */
      async function initDictCodeData() {
        options.value = await initDictOptions(props.dict);
      }

      /**
       * 同步改变事件
       * */
      function handleChange(value) {

        //多选也会触发change事件，需要判断如果时多选不需要赋值
        if(!props.multiple){
          selectedValue.value = value;
          callback();
        }

      }
      /**
       * 异步改变事件
       * */
      function handleAsyncChange(selectedObj) {

          // 单选情况下使用change事件
          if(!props.multiple){
            if (selectedObj) {
              selectedAsyncValue.value = selectedObj;
              selectedValue.value = selectedObj.key;
            } else {
              selectedAsyncValue.value = null;
              selectedValue.value = null;
              options.value = null;
              loadData('');
            }
            callback();

            // 点x清空时需要把loadSelectText设置true
            selectedObj ?? (loadSelectText.value = true);

          }

      }


      /**
       * 异步值选中事件
       * @param selectedObj
       */
      function handleSelect(selectedObj){
        let key = selectedObj;
        if(props.async){
          key = selectedObj.key;
        }
        //多选情况下使用select事件
        if(props.multiple && key){
          //异步的时候才需要在selectedValue数组中添加值操作，同步的情况下直接走更新值操作
          if(props.async){
            selectedValue.value.push(key);
          }
          selectedObj ?? (loadSelectText.value = true);
          callback();
        }
      }

      /**
       * 异步值取消选中事件
       * @param selectedObj
       */
      function handleDeSelect(selectedObj){
        let key = selectedObj;
        if(props.async){
          key = selectedObj.key;
        }
        //多选情况下使用select事件
        if(props.multiple){
          //异步的时候才需要在selectedValue数组中删除值操作，同步的情况下直接走更新值操作
          if(props.async){
            let findIndex = selectedValue.value.findIndex(item => item === key);
            if(findIndex != -1){
              selectedValue.value.splice(findIndex,1);
            }
          }
          selectedObj ?? (loadSelectText.value = true);
          callback();
        }
      }


      /**
       *回调方法
       * */
      function callback() {
        loadSelectText.value = false;

        //单选直接走更新值操作
        if(!props.multiple){
          emit('change', unref(selectedValue));
          emit('update:value', unref(selectedValue));
        } else {
          //多选需要把数组转成字符串
          emit('change', unref(selectedValue).join(","));
          emit('update:value', unref(selectedValue).join(","));
        }

      }
      /**
       * 过滤选中option
       */
      function filterOption(input, option) {

        let value = '', label = '';
        try {
          value = option.value;
          label = option.children()[0].children;
        }catch (e) {
          console.log('获取下拉项失败', e)
        }
        let str = input.toLowerCase();
        return value.toLowerCase().indexOf(str) >= 0 || label.toLowerCase().indexOf(str) >= 0;

      }

      function getParentContainer(node) {

        if (props.popContainer) {

          return setPopContainer(node, props.popContainer);

        }
          if (typeof props.getPopupContainer === 'function') {
            return props.getPopupContainer(node);
          }
            return node?.parentNode;
          
        

      }


      //获取关键词参数 支持设置排序信息
      function getKeywordParam(text){
        // 如果设定了排序信息，需要写入排序信息，在关键词后加 [orderby:create_time,desc]
        if(props.params && props.params.column && props.params.order){
          let temp = text||''


          temp = temp+'[orderby:'+props.params.column+','+props.params.order+']'
          return encodeURI(temp);


        }
          return text;
        
      }


      const handleAsyncFocus = () => {

        if ((isObject(selectedAsyncValue.value) || selectedAsyncValue.value?.length) && isDictTable.value && props.async) {

          options.value = [];

          initDictTableData();
        }

        if (Array.isArray(selectedAsyncValue.value) && selectedAsyncValue.value.length === 0 && isDictTable.value && props.async) {
          if (pageNo > 2) {
            options.value = [];
            initDictTableData();
          }
        }

        attrs.onFocus?.();
      };


      /**
       * 2024-07-30

       * 【TV360X-1898】JsearchSelect组件传入字典表格式则支持滚动加载
       * */
      const handlePopupScroll = async (e) => {
        // 字典表才才支持滚动加载
        if (isDictTable.value) {
          const { target } = e;
          const { scrollTop, scrollHeight, clientHeight } = target;
          if (!scrollLoading && isHasData && scrollTop + clientHeight >= scrollHeight - 10) {
            scrollLoading = true;
            let keywordInfo = getKeywordParam(searchKeyword);

            defHttp
              .get({ url: `/sys/dict/loadDict/${props.dict}`, params: { pageSize: props.pageSize, keyword: keywordInfo, pageNo } })
              .then((res) => {
                loading.value = false;
                if (res?.length > 0) {
                  // 防止开源只更新了前端代码没更新后端代码（第一页和第二页面的第一条数据相同则是后端代码没更新，没分页）
                  if (JSON.stringify(res[0]) === JSON.stringify(options.value[0])) {
                    isHasData =  false;
                    return;
                  }
                  options.value.push(...res);
                  pageNo++;
                } else {
                  isHasData = false;
                }
              })
              .finally(() => {
                scrollLoading = false;
              })
              .catch(() => {
                pageNo != 1 && pageNo--;
              });
          }
        }
      };

      return {
        attrs,
        options,
        loading,
        isDictTable,
        selectedValue,
        selectedAsyncValue,
        loadData: useDebounceFn(loadData, 800),
        getParentContainer,
        filterOption,
        handleChange,
        handleAsyncChange,
        handleAsyncFocus,
        handlePopupScroll,
        handleSelect,
        handleDeSelect,
      };
    },
  });
</script>

<style scoped></style>
