<script setup>
import { ref,onMounted,onUnmounted } from 'vue'
import { api } from '../services/secureApi.js'
import { useAuthStore } from '../stores/auth.js'
const auth=useAuthStore(),kind=ref('tasks'),rows=ref([]),projects=ref([]),editing=ref(null),title=ref(''),description=ref(''),status=ref('todo'),priority=ref('medium'),projectId=ref(null),dueDate=ref(''),error=ref(''),notice=ref(''),busy=ref(false),stats=ref({total:0,todo:0,in_progress:0,done:0})
const labels={todo:'До виконання',in_progress:'У роботі',done:'Виконано',low:'Низький',medium:'Середній',high:'Високий'}
let alive=true
onUnmounted(()=>{alive=false;rows.value=[];projects.value=[]})
function reset(){editing.value=null;title.value='';description.value='';status.value='todo';priority.value='medium';projectId.value=null;dueDate.value=''}
async function load(){const [p,t,s]=await Promise.all([api('/projects'),api('/tasks'),api('/statistics')]);if(!alive)return;projects.value=p;rows.value=kind.value==='projects'?p:t;stats.value=s}
async function run(action){if(busy.value)return;busy.value=true;error.value='';notice.value='';try{await action()}catch(e){if(alive)error.value=e.message}finally{busy.value=false}}
function change(value){kind.value=value;rows.value=[];reset();return run(load)}
function edit(row){editing.value=row.id;title.value=row.title??row.name;description.value=row.description??'';status.value=row.status??'todo';priority.value=row.priority??'medium';projectId.value=row.projectId??null;dueDate.value=row.dueDate??''}
function save(){return run(async()=>{const data=kind.value==='projects'?{name:title.value,description:description.value}:{title:title.value,description:description.value,status:status.value,priority:priority.value,projectId:projectId.value,dueDate:dueDate.value||null};await api(`/${kind.value}${editing.value?'/'+encodeURIComponent(editing.value):''}`,editing.value?'PUT':'POST',data);reset();await load();notice.value='Запис збережено.'})}
function remove(row){if(!window.confirm(`Видалити «${row.title??row.name}»?`))return;return run(async()=>{await api(`/${kind.value}/${encodeURIComponent(row.id)}`,'DELETE');reset();await load();notice.value='Запис видалено.'})}
function logout(){return run(()=>auth.logout())}
onMounted(()=>run(load))
</script>
<template>
  <section class="secure-panel">
    <div class="secure-eyebrow">TASKFLOW / AUTHENTICATED</div><h1>Приватний робочий простір</h1>
    <p>Акаунт: <strong>{{auth.user.email}}</strong></p><p class="secure-muted">Відображаються лише записи поточного користувача.</p>
    <div class="secure-actions"><button class="secure-btn" :disabled="busy" @click="run(load)">Оновити дані</button><button class="secure-btn danger" :disabled="busy" @click="logout">Вийти</button></div>
  </section>
  <section class="secure-panel"><h2>Статистика моїх завдань</h2><div class="secure-stats"><div v-for="(label,key) in {total:'Усього',todo:'До виконання',in_progress:'У роботі',done:'Виконано'}" :key="key"><span>{{label}}</span><strong>{{stats[key]}}</strong></div></div></section>
  <section class="secure-panel">
    <div class="secure-actions"><button v-for="(label,value) in {tasks:'Завдання',projects:'Проєкти'}" :key="value" class="secure-btn" :class="{primary:kind===value}" :disabled="busy" @click="change(value)">{{label}}</button></div>
    <h2>{{editing?'Редагування':'Створення'}} {{kind==='tasks'?'завдання':'проєкту'}}</h2>
    <form @submit.prevent="save"><fieldset :disabled="busy">
      <label>Назва<input v-model="title" required :maxlength="kind==='tasks'?150:100" /></label>
      <label>Опис<textarea v-model="description" maxlength="2000" rows="3" /></label>
      <div v-if="kind==='tasks'" class="secure-grid">
        <label>Статус<select v-model="status"><option value="todo">До виконання</option><option value="in_progress">У роботі</option><option value="done">Виконано</option></select></label>
        <label>Пріоритет<select v-model="priority"><option value="low">Низький</option><option value="medium">Середній</option><option value="high">Високий</option></select></label>
        <label>Проєкт<select v-model="projectId"><option :value="null">Без проєкту</option><option v-for="p in projects" :key="p.id" :value="p.id">{{p.name}}</option></select></label>
        <label>Дедлайн<input v-model="dueDate" type="date" /></label>
      </div>
      <div class="secure-actions"><button class="secure-btn primary" type="submit">{{editing?'Зберегти':'Створити'}}</button><button class="secure-btn" type="button" @click="reset">Скасувати</button></div>
    </fieldset></form>
    <p v-if="error" class="secure-error" role="alert">{{error}}</p><p v-if="notice" class="secure-notice" role="status">{{notice}}</p>
    <h2>{{kind==='tasks'?'Мої завдання':'Мої проєкти'}} · {{rows.length}}</h2>
    <p v-if="!rows.length" class="secure-muted">Немає записів.</p>
    <article class="secure-record" v-for="row in rows" :key="row.id"><h3>{{row.title??row.name}}</h3><p>{{row.description}}</p><p v-if="kind==='tasks'" class="secure-muted">{{labels[row.status]}} · {{labels[row.priority]}} · {{projects.find(p=>p.id===row.projectId)?.name??'Без проєкту'}}<template v-if="row.dueDate"> · Дедлайн: {{row.dueDate}}</template></p><div class="secure-actions"><button class="secure-btn" :disabled="busy" @click="edit(row)">Редагувати</button><button class="secure-btn danger" :disabled="busy" @click="remove(row)">Видалити</button></div></article>
  </section>
</template>
