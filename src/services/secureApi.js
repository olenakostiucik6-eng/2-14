const key = 'taskflow.session'
export const session = { get: () => sessionStorage.getItem(key), set: token => sessionStorage.setItem(key,token), clear: () => sessionStorage.removeItem(key) }
export async function api(path, method = 'GET', data) {
  const token = session.get()
  let response
  try { response = await fetch(`/api${path}`, { method, cache:'no-store', headers: { Accept:'application/json', ...(data !== undefined ? {'Content-Type':'application/json'} : {}), ...(token ? {Authorization:`Bearer ${token}`} : {}) }, ...(data !== undefined ? {body:JSON.stringify(data)} : {}) }) }
  catch { throw new Error('Сервер недоступний. Перевірте запуск Wrangler.') }
  let result
  try { result = await response.json() } catch { throw new Error('Некоректна відповідь API. Перевірте dev proxy.') }
  if (!response.ok) {
    const messages = { SESSION_EXPIRED:'Строк дії сесії завершився. Увійдіть повторно.', UNAUTHORIZED:'Сесія недійсна. Увійдіть повторно.', INVALID_CREDENTIALS:'Неправильний email або пароль.', RATE_LIMITED:`Забагато спроб входу. Повторіть через ${response.headers.get('Retry-After') || '300'} с.` }
    const translated = {'Email already registered':'Цей email уже зареєстрований.','Project is not empty':'Спочатку видаліть або перенесіть завдання проєкту.','Project not found':'Проєкт не знайдено.','Not found':'Запис не знайдено.','Invalid email or password':'Перевірте email та пароль (12–128 символів).'}
    const e = new Error(messages[result.code] || translated[result.error] || result.error || 'Помилка API'); e.status=response.status; e.code=result.code
    if (response.status === 401 && !['/auth/login','/auth/register'].includes(path) && session.get() === token) { session.clear(); window.dispatchEvent(new CustomEvent('taskflow:unauthorized',{detail:e.message})) }
    throw e
  }
  return result
}
