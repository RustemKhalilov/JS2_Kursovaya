import { USER_POSTS_PAGE, AUTH_PAGE } from "../routes.js"; // Добавили AUTH_PAGE
import { renderHeaderComponent } from "./header-component.js";
import { posts, goToPage, user, getToken } from "../index.js"; // Добавили user и getToken
import { likePost, dislikePost } from "../api.js"; // Импортируем методы API

export function renderPostsPageComponent({ appEl }) {
  const postsHtml = posts
    .map((post) => {
      // Выбираем иконку в зависимости от того, лайкнут ли пост текущим юзером
      const likeIcon = post.isLiked
        ? "./assets/images/like-active.svg"
        : "./assets/images/like-not-active.svg";

      const dateText = new Date(post.createdAt).toLocaleDateString("ru-RU", {
        day: "numeric",
        month: "long",
        hour: "2-digit",
        minute: "2-digit",
      });

      return `
          <li class="post">
            <div class="post_body">
              <div class="post_info">
                <div class="post-header" data-user-id="${post.user.id}">
                    <img src="${post.user.imageUrl}" class="post-header__user-image">
                    <p class="post-header__user-name">${post.user.name}</p>
                </div>
                <div class="post-likes">
                    <button data-post-id="${post.id}" class="like-button">
                      <img src="${likeIcon}">
                    </button>
                    <p class="post-likes-text">
                      Нравится: <strong>${post.likes.length}</strong>
                    </p>
                </div>
              </div>
                 <!-- Добавили data-post-id к кнопке -->
              <div class="post__description">
                 <p class="post-text">
                    ${post.description}
                  </p>
                  <p class="post-date">
                    ${dateText}
                  </p> 
              </div>    
              <div class = "post_picture">
                  <div class="post-image-container">
                      <img class="post-image" src="${post.imageUrl}">
                  </div>
              </div> 
            </div>
          </li>
        `;
    })
    .join("");

  const appHtml = `
      <div class="page-container">
        <div class="header-container"></div>
        <ul class="posts">
          ${postsHtml}
        </ul>
      </div>
    `;

  appEl.innerHTML = appHtml;

  renderHeaderComponent({
    element: document.querySelector(".header-container"),
  });

  // 1. Обработчик клика по шапке поста (переход в профиль)
  for (let userEl of document.querySelectorAll(".post-header")) {
    userEl.addEventListener("click", () => {
      goToPage(USER_POSTS_PAGE, {
        userId: userEl.dataset.userId,
      });
    });
  }

  // 2. ОБРАБОТКА ЛАЙКОВ
  for (let likeButton of document.querySelectorAll(".like-button")) {
    likeButton.addEventListener("click", async () => {
      // Проверяем авторизацию (гость не может ставить лайки)
      if (!user) {
        alert("Пожалуйста, войдите, чтобы ставить лайки!");
        goToPage(AUTH_PAGE);
        return;
      }

      const postId = likeButton.dataset.postId;
      // Находим этот пост в глобальном массиве, чтобы узнать его текущий статус
      const post = posts.find((p) => p.id === postId);

      if (!post) return;

      try {
        // Блокируем кнопку, чтобы не было двойных кликов
        likeButton.disabled = true;

        let responseData;
        // Если уже лайкнут — удаляем лайк, иначе ставим
        if (post.isLiked) {
          responseData = await dislikePost({ id: postId, token: getToken() });
        } else {
          responseData = await likePost({ id: postId, token: getToken() });
        }

        // API возвращает обновленный объект поста
        const updatedPost = responseData.post;

        // Обновляем пост в нашем глобальном массиве
        const postIndex = posts.findIndex((p) => p.id === postId);
        if (postIndex !== -1) {
          posts[postIndex] = updatedPost;
        }

        // Перерисовываем страницу, чтобы обновилась иконка и счетчик
        renderPostsPageComponent({ appEl });
      } catch (error) {
        console.error("Ошибка при лайке:", error);
        alert("Не удалось обновить лайк. Попробуйте еще раз.");
        // Если ошибка — разблокируем кнопку обратно
        likeButton.disabled = false;
      }
    });
  }
}
