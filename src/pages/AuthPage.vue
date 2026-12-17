<script setup>
import { ref } from 'vue'
import { useAuthStore } from '../stores/auth.js'
const auth=useAuthStore(),mode=ref('login'),email=ref(''),password=ref(''),error=ref(''),busy=ref(false)
async function submit(){ if(busy.value)return; error.value='';busy.value=true;try{await auth.authenticate(mode.value,email.value,password.value)}catch(e){error.value=e.message}finally{busy.value=false;password.value=''} }
function toggle(){mode.value=mode.value==='login'?'register':'login';error.value='';password.value='';auth.notice=''}
</script>
<template>
  <section class="secure-panel secure-login">
    <div class="secure-eyebrow">TASKFLOW / PRIVATE WORKSPACE</div>
    <h1>{{mode==='login'?'Вхід до TaskFlow':'Реєстрація'}}</h1>
    <p class="secure-muted">Особисті проєкти та завдання зберігаються в Cloudflare D1.</p>
    <p v-if="auth.notice" class="secure-notice" role="status">{{auth.notice}}</p>
    <form @submit.prevent="submit">
      <fieldset :disabled="busy">
        <label>Email<input v-model="email" type="email" autocomplete="email" required maxlength="254" placeholder="test-a@example.test" /></label>
        <label>Пароль<input v-model="password" type="password" :autocomplete="mode==='login'?'current-password':'new-password'" required minlength="12" maxlength="128" placeholder="Від 12 символів" /></label>
        <p v-if="error" class="secure-error" role="alert">{{error}}</p>
        <button class="secure-btn primary" type="submit">{{busy?'Зачекайте…':mode==='login'?'Увійти':'Створити акаунт'}}</button>
        <button class="secure-btn" type="button" @click="toggle">{{mode==='login'?'Реєстрація':'Вже маю акаунт'}}</button>
      </fieldset>
    </form>
  </section>
</template>
