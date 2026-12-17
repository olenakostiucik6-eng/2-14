<script setup>
import { onMounted,onUnmounted,ref } from 'vue'
import { useAuthStore } from './stores/auth.js'
import AuthPage from './pages/AuthPage.vue'
import SecureWorkspace from './pages/SecureWorkspace.vue'
import './css/secure-auth.css'
const auth=useAuthStore(), error=ref('')
const unauthorized=e=>auth.reset(e.detail)
async function restore(){ error.value=''; auth.ready=false; try{await auth.restore()}catch(e){error.value=e.message} }
onMounted(()=>{window.addEventListener('taskflow:unauthorized',unauthorized);restore()})
onUnmounted(()=>window.removeEventListener('taskflow:unauthorized',unauthorized))
</script>
<template>
  <f7-app name="TaskFlow" theme="auto">
    <f7-view main><f7-page class="secure-page"><f7-navbar title="TaskFlow" />
      <div class="secure-shell">
        <section v-if="!auth.ready" class="secure-panel">Перевірка сесії…</section>
        <section v-else-if="error" class="secure-panel"><p role="alert">{{error}}</p><button class="secure-btn primary" @click="restore">Повторити</button></section>
        <SecureWorkspace v-else-if="auth.authenticated" :key="auth.user.id" />
        <AuthPage v-else />
      </div>
    </f7-page></f7-view>
  </f7-app>
</template>
