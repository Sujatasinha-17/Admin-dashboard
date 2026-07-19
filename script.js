const themeBtn = document.getElementById("themeBtn");

// Load saved theme
if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
}
let users =
    JSON.parse(localStorage.getItem("users")) || [];
let editIndex = -1;

function saveUsers() {
    localStorage.setItem("users", JSON.stringify(users));
}

// Button click

themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("dark");


    if (document.body.classList.contains("dark")) {
        localStorage.setItem("theme", "dark");
    } else {
        localStorage.setItem("theme", "light");
    }

});
const canvas = document.getElementById('salesChart');
if (canvas) {
    const ctx =
        canvas.getContext("2d")

    new Chart(ctx, {

        type: 'line',

        data: {

            labels: [
                'Jan',
                'Feb',
                'Mar',
                'Apr',
                'May',
                'Jun'
            ],

            datasets: [{
                label: 'Monthly Sales',

                data: [
                    12000,
                    19000,
                    15000,
                    25000,
                    22000,
                    30000
                ],

            }]

        },


        options: {

            responsive: true,
            maintainAspectRatio:

                false

        }

    });

}
const searchInput = document.getElementById("searchInput");

searchInput.addEventListener("keyup", function() {

    let filter = searchInput.value.toLowerCase();

    let rows = document.querySelectorAll("tbody tr");

    rows.forEach(row => {

        let text = row.innerText.toLowerCase();

        if (text.includes(filter)) {
            row.style.display = "";
        } else {
            row.style.display = "none";
        }

    });

});
const addUserBtn = document.getElementById("addUserBtn");
const userName = document.getElementById("userName");
const userEmail = document.getElementById("userEmail");
const userStatus = document.getElementById("userStatus");
const userTableBody = document.getElementById("userTableBody");

let userId = 105;

addUserBtn.addEventListener("click", function() {

    if (userName.value.trim() === "" || userEmail.value.trim() === "") {
        alert("Please fill all fields");
        return;
    }
    if (editIndex === -1) {
        users.push({
            id: Date.now(),
            name: userName.value,
            email: userEmail.value,
            status: userStatus.value
        });
    } else {
        users[editIndex].name = userName.value;
        users[editIndex].email = userEmail.value;
        users[editIndex].status = userStatus.value;

        editIndex = -1;

        addUserBtn.innerText = "Add User";
    }


    saveUsers();
    renderUsers();

    userName.value = "";
    userEmail.value = "";
    userStatus.value = "Active";
});


const newRow = document.createElement("tr");

newRow.innerHTML = `
        <td>${userId++}</td>
        <td>${userName.value}</td>
        <td>${userEmail.value}</td>
        <td>${userStatus.value}</td>
        <td>
        <button
        class="edit-btn">Edit</button>
        <button
        class="delete-btn">Delete</button>
        </td>
    `;
users.push({
    id: userId - 1,
    name: userName.value,
    email: userEmail.value,
    status: userStatus.value
});

saveUsers();
userTableBody.appendChild(newRow);
const editBtn = newRow.querySelector(".edit-btn");

editBtn.addEventListener("click", function() {

    userName.value = newRow.cells[1].innerText;
    userEmail.value = newRow.cells[2].innerText;
    userStatus.value = newRow.cells[3].innerText;

    newRow.remove();

});
const deleteBtn = newRow.querySelector(".delete-btn");

deleteBtn.addEventListener("click", function() {
    newRow.remove();


    userName.value = "";
    userEmail.value = "";
    userStatus.value = "Active";
});

function renderUsers() {

    userTableBody.innerHTML = "";

    users.forEach((user, index) => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${user.id}</td>
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>${user.status}</td>
            <td>
                <button class="edit-btn" data-index="${index}">Edit</button>

                <button class="delete-btn" data-index="${index}">Delete</button>
            </td>
        `;

        userTableBody.appendChild(row);
        const editBtn = row.querySelector(".edit-btn");
        editBtn.addEventListener("click", function() {
            userName.value = user.name;
            userEmail.value = user.email;
            userStatus.value = user.status;

            editIndex = index;

            addUserBtn.innerText = "Update User";

        });
        const deleteBtn = row.querySelector(".delete-btn");

        deleteBtn.addEventListener("click", function() {

            users.splice(index, 1);

            saveUsers();

            renderUsers();

        });
    });

}

renderUsers();