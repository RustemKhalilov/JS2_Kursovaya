import { getPosts, createPost, getUserPosts } from "./api.js";
import { renderUserPostsPageComponent } from "./components/user-posts-page-component.js";
import { renderAddPostPageComponent } from "./components/add-post-page-component.js";
import { renderAuthPageComponent } from "./components/auth-page-component.js";
import {
  ADD_POSTS_PAGE,
  AUTH_PAGE,
  LOADING_PAGE,
  POSTS_PAGE,
  USER_POSTS_PAGE,
} from "./routes.js";
import { renderPostsPageComponent } from "./components/posts-page-component.js";
import { renderLoadingPageComponent } from "./components/loading-page-component.js";
import {
  getUserFromLocalStorage,
  removeUserFromLocalStorage,
  saveUserToLocalStorage,
} from "./helpers.js";

export let user = getUserFromLocalStorage();
console.log("Привет  состояние пользователя: " + user);
export let page = null;
export let posts = [];
let currentUserId = null;

export const getToken = () => {
  const token = user ? `Bearer ${user.token}` : undefined;
  return token;
};

export const logout = () => {
  user = null;
  removeUserFromLocalStorage();
  goToPage(POSTS_PAGE);
};

/**
 * Включает страницу приложения
 * внизу самом запускаем вот эту функцию с аргументом POSTS_PAGE
 */
export const goToPage = (newPage, data) => {
  //Если аргумент функции  newPage один из элементов массива
  if (
    [
      POSTS_PAGE,
      AUTH_PAGE,
      ADD_POSTS_PAGE,
      USER_POSTS_PAGE,
      LOADING_PAGE,
    ].includes(newPage)
  ) {
    if (newPage === ADD_POSTS_PAGE) {
      /* Если пользователь не авторизован, то отправляем его на страницу авторизации перед добавлением поста */
      if (!user) {
        console.log("Гость нажал «Добавить пост» → отправляю на AUTH_PAGE");
      }
      page = user ? ADD_POSTS_PAGE : AUTH_PAGE;
      return renderApp();
    }
    /* Если пользователь не авторизован, то отправляем его на страницу авторизации перед добавлением поста */
    /*  так как мы указали в аргументах POSTS_PAGE то при первой загрузке приходим сюда*/
    if (newPage === POSTS_PAGE) {
      page = LOADING_PAGE;
      console.log("Неавторизированный пользователь базовая загрузка");
      /*рендерим страницу*/
      renderApp();

      return getPosts({ token: getToken() })
        .then((newPosts) => {
          page = POSTS_PAGE; // в случае возвращения запроса серверу меняем странциу на POSTS_PAGE и в renderApp() обрабатываем раздел для POSTS_PAGE
          posts = newPosts;
          console.log("Список постов для неавторизированного пользователя ");
          console.log(posts);
          //далее в  renderApp уже будут печататься посты пользователя
          renderApp();
        })
        .catch((error) => {
          console.error(error);
          console.log("Не удалось загрузить посты. Проверьте интернет."); //выбрасывет когда не может загрузить список постов
          //goToPage(POSTS_PAGE); // данная конструкция вызывает бесконечный цикл, поэтому убираем его
          page = LOADING_PAGE;
          renderApp();
        });
    }

    if (newPage === USER_POSTS_PAGE) {
      if (!data || !data.userId) {
        throw new Error("USER_POSTS_PAGE требует data.userId");
      }

      currentUserId = data.userId;
      page = LOADING_PAGE;
      renderApp();

      return getUserPosts({ id: data.userId, token: getToken() })
        .then((newPosts) => {
          page = USER_POSTS_PAGE;
          posts = newPosts;
          renderApp();
        })
        .catch((error) => {
          console.error("Не удалось загрузить посты пользователя:", error);
          page = USER_POSTS_PAGE;
          posts = [];
          renderApp();
        });
    }

    page = newPage;
    renderApp();

    return;
  }

  throw new Error("страницы не существует");
};

/*  Фунция рендирит страцицу*/
const renderApp = () => {
  const appEl = document.getElementById("app");

  if (page === LOADING_PAGE) {
    return renderLoadingPageComponent({
      appEl,
      user,
      goToPage,
    });
  }

  if (page === AUTH_PAGE) {
    return renderAuthPageComponent({
      appEl,
      setUser: (newUser) => {
        user = newUser;
        saveUserToLocalStorage(user);
        goToPage(POSTS_PAGE);
      },
      user,
      goToPage,
    });
  }

  if (page === ADD_POSTS_PAGE) {
    return renderAddPostPageComponent({
      appEl,
      async onAddPostClick({ description, imageUrl }) {
        // <-- Делаем функцию асинхронной
        try {
          // Отправляем пост на сервер! Ждем, пока он сохранится
          await createPost({
            description,
            imageUrl,
            token: getToken(), // Передаем токен авторизации
          });

          console.log("Пост успешно создан на сервере!");

          // Только ПОСЛЕ успешного создания переходим на главную.
          // Там сработает getPosts, и новый пост появится в списке!
          goToPage(POSTS_PAGE);
        } catch (error) {
          console.error("Ошибка при создании поста:", error);
          alert("Не удалось создать пост. Попробуйте еще раз.");
        }
      },
    });
  }
  /*сюда приходим после того как получили посты даже для неавторизированного пользователя*/
  if (page === POSTS_PAGE) {
    return renderPostsPageComponent({
      appEl,
    });
  }

  if (page === USER_POSTS_PAGE) {
    return renderUserPostsPageComponent({
      appEl,
      posts,
      userId: currentUserId,
      goToPage,
    });
  }
};
//точка входа (пусковой код страницы)
goToPage(POSTS_PAGE);
