import { POSTS_PAGE } from "../routes.js";

export function renderUserPostsPageComponent({
  appEl,
  posts,
  userId,
  goToPage,
}) {
  const owner = posts[0]?.user;
  const userName = owner?.name || "Пользователь";
  const userAvatar = owner?.imageUrl || "";

  const photosHtml = posts
    .map(
      (post) => `
        <li class="photo-item">
          <img class="photo-item__image" src="${post.imageUrl}" alt="" />
        </li>
      `
    )
    .join("");

  appEl.innerHTML = `
    <div class="page-container">
      <header class="page-header">
        <h1 class="logo" data-action="home">Instapro</h1>
        <button class="header-button back-button" type="button" data-action="back">
          ← Назад
        </button>
      </header>
      <div class="posts-user-header">
        ${
          userAvatar
            ? `<img class="posts-user-header__user-image" src="${userAvatar}" alt="" />`
            : ""
        }
        <p class="posts-user-header__user-name">${userName}</p>
      </div>
      ${
        posts.length
          ? `<ul class="photo-grid">${photosHtml}</ul>`
          : `<p class="post-text">У пользователя пока нет фотографий</p>`
      }
    </div>
  `;

  appEl.querySelector('[data-action="home"]').addEventListener("click", () => {
    goToPage(POSTS_PAGE);
  });

  appEl.querySelector('[data-action="back"]').addEventListener("click", () => {
    goToPage(POSTS_PAGE);
  });
}
