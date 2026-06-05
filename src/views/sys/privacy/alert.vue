<template>
  <div v-if="!isAgree" class="overlay"></div>
  <div v-if="!isAgree" class="privacy-alert">
    <div class="txt pc-only" style="font-size: 0.16rem;">
      <p>We use cookies to enhance your browsing experience and enable website functionality through third-party SDKs. If you wish to continue browsing this site, please consent to the use of cookies.</p>
      <p>I have read, understood, and agree to the <a href="javascript:void(0);" target="_blank" rel="noopener">05：Letter of Consent for Cross Border Transfer of Data_V1.1</a></p>
      <p class="txt">I have read, understood, and agree to the <a href="javascript:void(0);" target="_blank" rel="noopener">06：Website Privacy Statement User manual_(English Version)_V1.2</a></p>
    </div>
    <a-button class="agree-btn" @click="agree">Agree</a-button>
  </div>
</template>

<script setup lang="ts">
  const key = 'CHERY_PRIVACY_AGREE'
  const isAgree = true // localStorage.getItem(key)

  const agree = () => {
    localStorage.setItem(key, 'true')
  }
</script>

<style lang="less" scoped>
.overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.3);
  z-index: 9998;
}
.privacy-alert {
  position: fixed;
  bottom: 0;
  top: calc(50% - 90px);
  left: calc(50% - 500px);
  z-index: 9999;
  background-color: @white;
  width: 1000px;
  height: 150px;
  border: 5px solid rgba(0, 0, 0, 0.5);
  border-radius: 20px;
  padding: 30px;
  display: flex;
  justify-content: space-between;
  align-items: center;

  p {
    margin-bottom: 0;
  }

  .txt {
    font-size: 16px !important;
  }

  .agree-btn {
    width: 120px;
    height: 40px;
    font-size: 16px;
    color: @white;
    background-color: #0F40F5;
    border-radius: 12px;
    margin-left: 20px;
  }
}
</style>
