const createUserForm = document.querySelector("[data-create-user-form]");
const editUserFormDialog = document.querySelector("[data-edit-user-form-dialog]");
const usersContainer = document.querySelector("[data-users-container]");

const MOCK_API_URL = "https://my-user-api.onrender.com/users";

let users = [];

// - Клик по всему контейнеру (делегирование событий) -
usersContainer.addEventListener("click", (e) => {
    if(e.target.hasAttribute("data-user-remove-btn")) {
        const isRemoveUser = confirm("Вы точно хотите удалить этого пользователя?");
        isRemoveUser && removeExistingUserAsync(e.target.dataset.userId);
        return;
    }

    if(e.target.hasAttribute("data-user-edit-btn")) {
        populateDialog(e.target.dataset.userId);
        editUserFormDialog.showModal();
    }
})

// - Событие отправки формы создания пользователя -
createUserForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const formData = new FormData(createUserForm);
    const formUserData = Object.fromEntries(formData);

    const newUserData = {
        name: formUserData.userName,
        city: formUserData.userCity,
        email: formUserData.userEmail,
        avatar: formUserData.userImageUrl
    }

    createNewUserAsync(newUserData);
})

//  - Редактирование существующего пользователя -
const editExistingUserAsync = async (newUserData) => {
    try {
        const response = await fetch(`${MOCK_API_URL}/${newUserData.id}`, {
            method: "PUT",
            body: JSON.stringify(newUserData),
            headers: {
                "Content-type": "application/json"
            }
        });

        if(!response.ok) {
            throw new Error(`${userId} не найден`)
        }
        
        const editedUser = await response.json();

        users = users.map((user) => {
            if(user.id === editedUser.id) {
                return editedUser;
            }
            return user;
        })

        editUserFormDialog.close();
        renderUsers();

        createUserForm.reset();

        alert("Пользователь успешно отредактирован!")
    } catch (error) {
        console.error("Ошибка при редактировании пользователя: ", error.message);
    }
}

//  - Удаление существующего пользователя -
const removeExistingUserAsync = async (userId) => {
    try {
        const response = await fetch(`${MOCK_API_URL}/${userId}`, {
            method: "DELETE"
        });

        if(!response.ok) {
            throw new Error(`${userId} не найден`)
        }

        users = users.filter(user => user.id !== Number(userId));
        renderUsers();

        alert("Пользователь успешно удалён!")
    } catch (error) {
        console.error("Ошибка при удалении пользователя: ", error.message);
    }
}

//  - Создание нового пользователя -
const createNewUserAsync = async (newUserData) => {
    try {
        const response = await fetch(MOCK_API_URL, {
            method: "POST",
            body: JSON.stringify(newUserData),
            headers: {
                "Content-type": "application/json"
            }
        });
        const newCreatedUser = await response.json();

        users.unshift(newCreatedUser);
        renderUsers();

        createUserForm.reset();

        alert("Новый пользователь успешно создан!")
    } catch (error) {
        console.error("Ошибка при создании пользователя: ", error.message);
    }
}

//  - Получение всех пользователей -
const getUsersAsync = async () => {
    try {
        const response = await fetch(MOCK_API_URL);
        users = await response.json();

        renderUsers();
    } catch (error) {
        console.error("ПОЙМАНАЯ ОШИБКА ", error.message);
    }
}

// - Отрисовка всех пользователей -
const renderUsers = () => {
    usersContainer.innerHTML = "";

    users.forEach((user) => {
        usersContainer.insertAdjacentHTML("beforeend", `
            <div class="user-card">
                <h3 class="user-card-title">${user.name}</h3>
                <p class="user-card-description">City: ${user.city}</p>
                <span class="user-card-email">Email: ${user.email}</span>
                <img src="${user.avatar}" class="user-card-img"/>
                <button class="user-edit-btn" data-user-id="${user.id}" data-user-edit-btn>🛠</button>
                <button class="user-remove-btn" data-user-id="${user.id}" data-user-remove-btn>❌</button>
            </div>    
        `)
    })
}

// - Заполнение модального окна разметкой формы -
const populateDialog = (userId) => {
    editUserFormDialog.innerHTML = "";

    const editForm = document.createElement("form");
    const closeFormBtn = document.createElement("button");

    closeFormBtn.classList.add("close-edit-form-btn");
    closeFormBtn.textContent = "❌";
    closeFormBtn.addEventListener("click", () => editUserFormDialog.close());

    editForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const formData = new FormData(editForm);
        const formUserData = Object.fromEntries(formData);

        const newUserData = {
            id: formUserData.userId,
            name: formUserData.userName,
            city: formUserData.userCity,
            email: formUserData.userEmail,
            avatar: formUserData.userImageUrl
        }

        editExistingUserAsync(newUserData);
    })

    editForm.classList.add("form");
    editForm.innerHTML = `
        <input type="text" name="userId" value="${userId}" hidden/>
        <div class="control-field">
            <label for="nameId" class="form-label">Name</label>
            <input type="text" class="form-control" id="nameId" name="userName" required minlength="2" maxlength="16">
        </div>

        <div class="control-field">
            <label for="cityId" class="form-label">City</label>
            <input type="text" class="form-control" id="cityId" name="userCity" required minlength="2" maxlength="16">
        </div>

        <div class="control-field">
            <label for="emailId" class="form-label">Email</label>
            <input type="email" class="form-control form-control--email" id="emailId" name="userEmail" required>
        </div>

        <div class="control-field">
            <label for="imagesUrlId" class="form-label">Images</label>
            <select name="userImageUrl" id="imagesUrlId" class="form-control form-control--images" required>
                <option value="">Image URL</option>
                <hr>
                <option value="https://lapkins.ru/upload/iblock/155/1551a67206f254d7314425b17f1d57f1.jpg">Bull Terrier</option>
                <option value="https://images.prismic.io/doge/c5350e6d-97ac-4643-b8d4-abcb53c88e13_4-6.jpg?auto=compress,format&rect=149,0,381,381&w=456&h=456">American Bandog</option>
                <option value="https://capcitybullys.com/wp-content/uploads/2023/01/DSC03596.webp">American Bully</option>
                <option value="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR53gB-0GEFgKY18J6Dl3JHKDE_NvpRpc_0AQ&s">American Staffordshire Terrier</option>
                <option value="https://sobakovod.club/uploads/posts/2021-12/1638518194_1-sobakovod-club-p-sobaki-dogo-argentino-1.jpg">Dogo Argentino</option>
                <option value="https://bosguardboerboels.com/wp-content/uploads/2022/12/Yara1.jpg">Boerboel</option>
                <option value="https://zoogalaktika.ru/assets/images/pets/canis-familiaris/articles-str/Kanarskiy-dog.webp">Canary Dog</option>
                <option value="https://royal-groom.ru/sites/default/files/breed/kane-korso.jpg">Cane Corso</option>
                <option value="https://www.ekzotika.com/ekzotika_img/dogs/8.jpg">Pitbull</option>
                <option value="https://zoopt.ru/upload/webp/resize_cache/653/1148_560_1/0cbf050b3236224d10f184df56e68801.webp">Staffordshire Bull Terrier</option>
                <option value="https://i.pinimg.com/564x/7b/7e/52/7b7e52cf79f7d48a015117730757df69.jpg">Tosa Inu</option>
            </select>
        </div>

        <button type="submit" class="btn submit-btn">Edit User</button>
    `

    editUserFormDialog.append(editForm, closeFormBtn);
}

getUsersAsync();