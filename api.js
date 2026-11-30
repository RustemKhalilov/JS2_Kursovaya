// "боевая" версия инстапро лежит в ключе prod
// Замени на свой, чтобы получить независимый от других набор данных.
const personalKey = "KhalilovRustem";
// ВНИМАНИЕ: Изменился хост в документации!
const baseHost = "https://wedev-api.sky.pro";
const postsHost = `${baseHost}/api/v1/${personalKey}/instapro`;

// 1. Получить все посты
export function getPosts({ token }) {
  const headers = {};
  if (token) headers.Authorization = token; // Добавляем токен только если он есть

  return fetch(postsHost, {
    method: "GET",
    headers,
  })
    .then((response) => {
      if (response.status === 401) throw new Error("Нет авторизации");
      return response.json();
    })
    .then((data) => data.posts);
}

// 2. Получить посты конкретного пользователя (НОВОЕ)
export function getUserPosts({ id, token }) {
  const headers = {};
  if (token) headers.Authorization = token;

  return fetch(`${postsHost}/user-posts/${id}`, {
    method: "GET",
    headers,
  })
    .then((response) => {
      if (response.status === 401) throw new Error("Нет авторизации");
      return response.json();
    })
    .then((data) => data.posts);
}

// 3. Добавить новый пост
export function createPost({ description, imageUrl, token }) {
  return fetch(postsHost, {
    method: "POST",
    headers: {
      Authorization: token,
      //"Content-Type": "application/json",
    },
    body: JSON.stringify({ description, imageUrl }),
  }).then((response) => {
    if (response.status === 400) {
      // Читаем ответ сервера, чтобы узнать точную причину
      return response.json().then((serverError) => {
        console.error("❌ Точная ошибка от сервера:", serverError);
        throw new Error("Заполните все поля");
      });
    }
    if (response.status === 401) throw new Error("Нет авторизации");
    return response.json();
  });
}

// 4. Поставить лайк (НОВОЕ)
export function likePost({ id, token }) {
  return fetch(`${postsHost}/${id}/like`, {
    method: "POST",
    headers: { Authorization: token },
  }).then((response) => {
    if (response.status === 401) throw new Error("Нет авторизации");
    return response.json();
  });
}

// 5. Убрать лайк (НОВОЕ)
export function dislikePost({ id, token }) {
  return fetch(`${postsHost}/${id}/dislike`, {
    method: "POST",
    headers: { Authorization: token },
  }).then((response) => {
    if (response.status === 401) throw new Error("Нет авторизации");
    return response.json();
  });
}

// 6. Удалить пост (НОВОЕ)
export function deletePost({ id, token }) {
  return fetch(`${postsHost}/${id}`, {
    method: "DELETE",
    headers: { Authorization: token },
  }).then((response) => {
    if (response.status === 401) throw new Error("Нет авторизации");
    return response.json();
  });
}

// --- АВТОРИЗАЦИЯ И ЗАГРУЗКА (ОБНОВЛЕНО) ---

export function registerUser({ login, password, name, imageUrl }) {
  return fetch(baseHost + "/api/user", {
    method: "POST",
    body: JSON.stringify({ login, password, name, imageUrl }),
  }).then((response) => {
    if (response.status === 400)
      throw new Error("Такой пользователь уже существует");
    return response.json();
  });
}

export function loginUser({ login, password }) {
  return fetch(baseHost + "/api/user/login", {
    method: "POST",
    body: JSON.stringify({ login, password }),
  }).then((response) => {
    if (response.status === 400) throw new Error("Неверный логин или пароль");
    return response.json();
  });
}

// Загружает картинку в облако, возвращает прямую ссылку (url) на картинку
export function uploadImage({ file }) {
  const data = new FormData();
  data.append("file", file);

  return fetch(baseHost + "/api/upload/image", {
    method: "POST",
    body: data,
  })
    .then((response) => response.json())
    .then((data) => {
      // ВАЖНО: возвращаем именно fileUrl, а не весь объект data
      return data.fileUrl;
    });
}
