import { uploadImage } from "../api.js"; // Импортируем функцию загрузки
import { escapeHtml } from "../helpers.js";

export function renderAddPostPageComponent({ appEl, onAddPostClick }) {
  const appHtml = `
    <div class="page-container">
      <div class="header-container"></div>
      <div class="form">
        <h1 class="form-title">Добавить пост</h1>
        <div class="form-inputs">
          <label class="form-label">
            Описание поста
            <input class="form-input" id="description-input" type="text" placeholder="Напишите что-нибудь..." />
          </label>
          <label class="form-label">
            Выберите фотографию
            <!-- Меняем текстовое поле на выбор файла -->
            <input class="form-input" id="image-input" type="file" accept="image/*" />
          </label>
        </div>
        <button class="button" id="add-button">Опубликовать</button>
      </div>
    </div>
  `;

  appEl.innerHTML = appHtml;
  // renderHeaderComponent({
  //   element: document.querySelector(".header-container"),
  // });

  const addButton = document.getElementById("add-button");

  addButton.addEventListener("click", async () => {
    const descriptionInput = document.getElementById("description-input");
    const imageInput = document.getElementById("image-input");

    const description = escapeHtml(descriptionInput.value.trim());
    const file = imageInput.files[0]; // Получаем выбранный файл

    if (!description || !file) {
      alert("Пожалуйста, заполните описание и выберите фотографию!");
      return;
    }

    addButton.disabled = true;
    addButton.textContent = "Загрузка..."; // Показываем процесс

    try {
      // 1. Сначала загружаем картинку в облако и получаем ссылку
      const imageUrl = await uploadImage({ file });

      // 2. Затем вызываем функцию из index.js, передавая описание и полученную ссылку
      await onAddPostClick({ description, imageUrl });
    } catch (err) {
      console.error("Ошибка:", err);
      alert(err.message || "Не удалось добавить пост.");
    } finally {
      addButton.disabled = false;
      addButton.textContent = "Опубликовать";
    }
  });
}
