// src/utils/oauth.ts
import { defHttp } from "@/utils/http/axios";
import { router } from "@/router";
/**
 * 地址中携带token，跳转至此页面进行登录操作
 */
import { useRoute, useRouter } from 'vue-router';
import { useMessage } from '@/hooks/web/useMessage';
import { useUserStore } from '@/store/modules/user';
import { useI18n } from '@/hooks/web/useI18n';
const CLIENT_ID = '10000597OSM';
const REDIRECT_URI = window.location.origin + '/chery/iam/oauth2/callback'; // 回调页面
const baseUrl = import.meta.env.VITE_IAM_OA_URL
const AUTH_URL = `${baseUrl}idp/oauth2/authorize`
const LOGIN_OUT = `${baseUrl}idp/profile/OAUTH2/Redirect/GLO?entityId=testapp&redirctToUrl=` + window.location.href + '&redirectToLogin=true'

//单点登入
export const loginOAuth2 = (state?: string) => {
    const route = useRoute();
    const routeQuery: any = route?.query;
    const token = routeQuery?.['oauth2LoginToken'];
    if (token !== undefined) {
        return
    }
    const redirectState = state ? encodeURIComponent(state) : Date.now().toString();

    // 保存当前路由（比如 localStorage 或 sessionStorage）
    const currentUrl = window.location.href;
    sessionStorage.setItem('OAUTH2_BACK_URL', currentUrl);

    const url = `${AUTH_URL}?client_id=${CLIENT_ID}&redirect_uri=${encodeURIComponent(REDIRECT_URI)}&response_type=code&state=${redirectState}`;

    window.location.href = url;
};


//退出登入
export const loginOut = () => {
    window.location.href = LOGIN_OUT;
}

// 回调处理函数
export const handleOAuthCallback = async () => {
    const route = useRoute();
    let router = useRouter();
    const { createMessage, notification } = useMessage()
    const { t } = useI18n();
    const routeQuery: any = route.query;
    if (!routeQuery) {
        createMessage.warning('参数无效')
    }

    const token = routeQuery['oauth2LoginToken'];
    if (!token && token != undefined) {
        createMessage.warning('token无效')
        return;
    }

    const userStore = useUserStore();
    userStore.ThirdLogin({ token, thirdType: 'IamOAuth2', goHome: false }).then(res => {
        console.log("res====>doThirdLogin", res)
        if (res && res.userInfo) {
            requestSuccess(res)
        } else {
            requestFailed(res)
        }
    });

    function requestFailed(err) {
        notification.error({
            message: '登录失败',
            description: ((err.response || {}).data || {}).message || err.message || "请求出现错误，请稍后再试",
            duration: 4,
        });
    }

    function requestSuccess(res) {
        const backUrl = sessionStorage.getItem('OAUTH2_BACK_URL');
        sessionStorage.removeItem('OAUTH2_BACK_URL'); // 用完清除

        if (backUrl) {
            window.location.href = backUrl; // 直接还原到原始页面
        } else {
            // 没有记录就跳首页
            router.replace({ path: '/dashboard/workbench' });
        }

        notification.success({
            message: t('sys.login.loginSuccessTitle'),
            description: `${t('sys.login.loginSuccessDesc')}: ${res.userInfo.realname}`,
            duration: 3,
        });
    }

}
