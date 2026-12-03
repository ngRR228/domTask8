
const status = document.querySelector("#status");
const form = document.querySelector(".form");

const input = document.querySelector("#title");
const textarea = document.querySelector("#body");

const inputValidationError = document.querySelector(".inputValidationError");
const textValidationError = document.querySelector(".textValidationError");

const publishBtn = document.querySelector("#publishBtn");
const showCards = document.querySelector(".showCards");

const API_URL = "https://jsonplaceholder.typicode.com/posts";

let cards = [];

let liked = JSON.parse(localStorage.getItem("liked")) || [];


// 1. Загрузка постов


async function loadPosts() {
    status.textContent = "Загрузка...";
    status.classList.remove("error-status");

    try {
        const response = await fetch(`${API_URL}?_limit=10`);

        if (!response.ok) {
            throw new Error("Не удалось загрузить посты");
        }

        const data = await response.json();

        cards = data;

        renderCards(cards);

        status.textContent = "";

    } catch (error) {
        status.textContent = error.message;
        status.classList.add("error-status");
    }
}


// 2. Отрисовка карточек

function renderCards(data) {
    showCards.innerHTML = "";

    const fragment = document.createDocumentFragment();

    data.forEach((el) => {
        const cardDiv = document.createElement("div");
        cardDiv.classList.add("card");

        // Заголовок
        const cardTitle = document.createElement("h3");
        cardTitle.textContent = el.title;

        // Текст
        const cardBody = document.createElement("p");
        cardBody.textContent = el.body;

        // ID
        const cardId = document.createElement("p");
        cardId.textContent = `ID: ${el.id}`;

        // Кнопка избранного
        const favouriteAddBtn = document.createElement("button");

        favouriteAddBtn.type = "button";
        favouriteAddBtn.classList.add("button-like");

        favouriteAddBtn.dataset.action = "like";
        favouriteAddBtn.dataset.id = el.id;

        const isLiked = liked.includes(String(el.id));

        if (isLiked) {
            favouriteAddBtn.classList.add("active");
        }

        favouriteAddBtn.textContent = isLiked
            ? "В избранном"
            : "В избранное";

        // Кнопка удаления
        const deleteCardBtn = document.createElement("button");

        deleteCardBtn.type = "button";
        deleteCardBtn.classList.add("button-delete");

        deleteCardBtn.dataset.action = "delete";
        deleteCardBtn.dataset.id = el.id;

        deleteCardBtn.textContent = "Удалить";

        // Добавляем элементы
        cardDiv.append(
            cardTitle,
            cardBody,
            cardId,
            favouriteAddBtn,
            deleteCardBtn
        );

        fragment.append(cardDiv);
    });

    showCards.append(fragment);
}


// 3. Валидация формы

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const title = input.value.trim();
    const text = textarea.value.trim();

    let isValid = true;

    if (title.length < 3) {
        inputValidationError.textContent =
            "Заголовок должен содержать минимум 3 символа";

        input.classList.add("invalid");
        input.classList.remove("valid");

        isValid = false;
    } else {
        inputValidationError.textContent = "";

        input.classList.remove("invalid");
        input.classList.add("valid");
    }

    if (text.length < 10) {
        textValidationError.textContent =
            "Текст должен содержать минимум 10 символов";

        textarea.classList.add("invalid");
        textarea.classList.remove("valid");

        isValid = false;
    } else {
        textValidationError.textContent = "";

        textarea.classList.remove("invalid");
        textarea.classList.add("valid");
    }

    if (!isValid) return;

    await createPost(title, text);
});


// 4. POST — создание поста

async function createPost(title, body) {
    publishBtn.disabled = true;

    status.textContent = "Отправка поста...";
    status.classList.remove("error-status");

    try {
        const response = await fetch(API_URL, {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                title: title,
                body: body,
                userId: 1
            })
        });

        if (!response.ok) {
            throw new Error("Ошибка при создании поста");
        }

        const data = await response.json();

        if (response.status === 201) {
            cards.unshift(data);

            renderCards(cards);

            form.reset();

            input.classList.remove("valid", "invalid");
            textarea.classList.remove("valid", "invalid");

            inputValidationError.textContent = "";
            textValidationError.textContent = "";

            status.textContent = "Пост успешно опубликован!";
        }

    } catch (error) {
        status.textContent = error.message;
        status.classList.add("error-status");

    } finally {
        publishBtn.disabled = false;
    }
}


// 5. Делегирование событий

showCards.addEventListener("click", async (event) => {

    const buttonElem = event.target.closest("button");

    if (!buttonElem || !showCards.contains(buttonElem)) return;

    const action = buttonElem.dataset.action;
    const id = buttonElem.dataset.id;

    // Избранное
    if (action === "like") {
        toggleFavourite(id);
    }

    // Удаление
    if (action === "delete") {
        await handleDelete(id);
    }
});


// 6. Избранное и localStorage

function toggleFavourite(id) {

    const index = liked.indexOf(id);

    if (index !== -1) {
        // Удаляем из избранного
        liked.splice(index, 1);

    } else {
        // Добавляем в избранное
        liked.push(id);
    }

    localStorage.setItem("liked", JSON.stringify(liked));

    // Обновляем отображение
    renderCards(cards);
}


// 7. DELETE — удаление поста

async function handleDelete(deleteId) {

    try {
        const response = await fetch(`${API_URL}/${deleteId}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Не удалось удалить пост");
        }

        cards = cards.filter((el) => el.id !== Number(deleteId));

        liked = liked.filter((id) => id !== deleteId);

        localStorage.setItem("liked", JSON.stringify(liked));

        renderCards(cards);

        status.textContent = "Пост успешно удалён!";

    } catch (error) {
        status.textContent = error.message;
        status.classList.add("error-status");
    }
}



loadPosts();
