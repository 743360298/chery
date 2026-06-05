<template>
    <a-range-picker v-model:value="rangeValue" @change="handleChange" :show-time="datetime" :placeholder="placeholderTxt" :valueFormat="valueFormat"/>
</template>

<script>
    import { defineComponent, ref, watch, computed } from 'vue';
    import { propTypes } from '@/utils/propTypes';
    import { Form } from 'ant-design-vue';
    import { useI18n } from '@/hooks/web/useI18n';

    // const placeholder = [t('layout.form.开始日期'), t('layout.form.结束日期')]
    /**
     * 用于范围查询
     */
    export default defineComponent({
        name: "JRangeDate",
        props:{
            value: propTypes.string.def(''),
            datetime: propTypes.bool.def(false),
            placeholder: propTypes.string.def(''),
        },
        emits:['change', 'update:value'],
        setup(props, {emit}){
            const { t } = useI18n();
            const rangeValue = ref([])
            const formItemContext = Form.useInjectFormItemContext();

            watch(()=>props.value, (val)=>{
                if(val){
                    rangeValue.value = val.split(',')
                }else{
                    rangeValue.value = []
                }
            }, {immediate: true});

            const placeholderTxt = computed(() => {
                const txt = [`${t('sys.form.开始日期')}`, t('sys.form.结束日期')]
                return txt
            });

            const valueFormat = computed(()=>{
                if(props.datetime === true){
                    return 'YYYY-MM-DD HH:mm:ss'
                }
                    return 'YYYY-MM-DD'
                
            });

            function handleChange(arr){
                let str = ''
                if(arr && arr.length>0){

                  str = arr.join(',')

                }
                emit('change', str);
                emit('update:value', str);
                formItemContext.onFieldChange();
            }
            return {
                rangeValue,
                placeholderTxt,
                valueFormat,
                handleChange,
                t
            }
        }
    });
</script>

<style scoped>

</style>
