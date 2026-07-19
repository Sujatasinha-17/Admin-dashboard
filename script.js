/* ---------------- Theme ---------------- */
const themeBtn = document.getElementById("themeBtn");

if (localStorage.getItem("theme") === "light") {
    document.body.classList.add("light");
}

themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("light");
    localStorage.setItem("theme", document.body.classList.contains("light") ? "light" : "dark");
});

/* ---------------- Toast Notifications ---------------- */
const toastContainer = document.getElementById("toastContainer");

function showToast(message, type = "info", duration = 3000) {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transition = "opacity 0.2s";
        setTimeout(() => toast.remove(), 200);
    }, duration);
}

/* ---------------- Sidebar Navigation ---------------- */
const navItems = document.querySelectorAll(".nav-item");
const sections = document.querySelectorAll(".section");
const sectionTitle = document.getElementById("sectionTitle");

navItems.forEach(item => {
    item.addEventListener("click", () => {
        const target = item.dataset.section;

        navItems.forEach(i => i.classList.remove("active"));
        item.classList.add("active");

        sections.forEach(s => s.classList.remove("active"));
        document.getElementById(target).classList.add("active");

        sectionTitle.textContent = item.textContent.trim();

        if (target === "products" && productsCache.length === 0) {
            loadProducts();
        }
    });
});

/* ---------------- Sales Chart (dashboard) ---------------- */
const canvas = document.getElementById('salesChart');
if (canvas) {
    const ctx = canvas.getContext("2d");
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Monthly Sales',
                data: [12000, 19000, 15000, 25000, 22000, 30000],
                borderColor: '#4fd1c5',
                backgroundColor: 'rgba(79, 209, 197, 0.1)',
                tension: 0.3,
                fill: true
            }]
        },
        options: { responsive: true, maintainAspectRatio: false }
    });
}

/* ---------------- Users Management ---------------- */
let users = JSON.parse(localStorage.getItem("users")) || [];
let editIndex = -1;

// Declared early so updateDashboardStats() can safely reference it
// even before the Products section code below runs.
let productsCache = [];

const addUserBtn = document.getElementById("addUserBtn");
const userName = document.getElementById("userName");
const userEmail = document.getElementById("userEmail");
const userStatus = document.getElementById("userStatus");
const userTableBody = document.getElementById("userTableBody");
const searchInput = document.getElementById("searchInput");

function saveUsers() {
    localStorage.setItem("users", JSON.stringify(users));
}

addUserBtn.addEventListener("click", function() {
    if (userName.value.trim() === "" || userEmail.value.trim() === "") {
        showToast("Please fill all fields", "error");
        return;
    }

    if (editIndex === -1) {
        users.push({
            id: Date.now(),
            name: userName.value,
            email: userEmail.value,
            status: userStatus.value
        });
        showToast("User added", "success");
    } else {
        users[editIndex].name = userName.value;
        users[editIndex].email = userEmail.value;
        users[editIndex].status = userStatus.value;
        editIndex = -1;
        addUserBtn.innerText = "Add User";
        showToast("User updated", "success");

    }
    saveUsers();
    renderUsers();

    userName.value = "";
    userEmail.value = "";
    userStatus.value = "Active";
});

searchInput.addEventListener("keyup", function() {
    const filter = searchInput.value.toLowerCase();
    document.querySelectorAll("#userTableBody tr").forEach(row => {
        row.style.display = row.innerText.toLowerCase().includes(filter) ? "" : "none";
    });
});

function renderUsers() {
    updateDashboardStats();
    userTableBody.innerHTML = "";

    users.forEach((user, index) => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${user.id}</td>
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>${user.status}</td>
            <td>
                <button class="edit-btn">Edit</button>
                <button class="delete-btn">Delete</button>
            </td>
        `;
        userTableBody.appendChild(row);

        row.querySelector(".edit-btn").addEventListener("click", () => {
            userName.value = user.name;
            userEmail.value = user.email;
            userStatus.value = user.status;
            editIndex = index;
            addUserBtn.innerText = "Update User";
        });

        row.querySelector(".delete-btn").addEventListener("click", () => {
            users.splice(index, 1);
            saveUsers();
            renderUsers();
            showToast("User deleted", "info");
        });
    });
}

renderUsers();

/* ---------------- Products: DummyJSON + Spinner + Pagination + Search ---------------- */
const PRODUCTS_API = "https://dummyjson.com/products";
const PAGE_SIZE = 10;

let filteredProducts = [];
let currentPage = 1;

const productSpinner = document.getElementById("productSpinner");
const productTableBody = document.getElementById("productTableBody");
const productSearch = document.getElementById("productSearch");
const paginationEl = document.getElementById("pagination");

async function loadProducts() {
    productSpinner.hidden = false;
    productTableBody.innerHTML = "";

    try {
        const res = await fetch(`${PRODUCTS_API}?limit=100`);
        if (!res.ok) throw new Error("Network response was not ok");

        const data = await res.json();
        productsCache = data.products || [];
        filteredProducts = productsCache;
        currentPage = 1;

        renderProductsPage();
        updateDashboardStats();
        showToast(`Loaded ${productsCache.length} products`, "success");
    } catch (err) {
        console.error(err);
        showToast("Failed to load products. Please try again.", "error");
        productTableBody.innerHTML = `<tr><td colspan="6" class="placeholder-text">Could not load products.</td></tr>`;
    } finally {
        productSpinner.hidden = true;
    }
}

productSearch.addEventListener("keyup", () => {
    const term = productSearch.value.toLowerCase();
    filteredProducts = productsCache.filter(p =>
        p.title.toLowerCase().includes(term) || p.category.toLowerCase().includes(term)
    );
    currentPage = 1;
    renderProductsPage();
});

function renderProductsPage() {
    const start = (currentPage - 1) * PAGE_SIZE;
    const pageItems = filteredProducts.slice(start, start + PAGE_SIZE);

    productTableBody.innerHTML = "";

    if (pageItems.length === 0) {
        productTableBody.innerHTML = `<tr><td colspan="6" class="placeholder-text">No products found.</td></tr>`;
    }

    pageItems.forEach(p => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td><img src="${p.thumbnail}" alt="${p.title}" loading="lazy" /></td>
            <td>${p.title}</td>
            <td>${p.category}</td>
            <td>$${p.price}</td>
            <td>${p.stock}</td>
            <td>${p.rating.toFixed ? p.rating.toFixed(1) : p.rating}</td>
        `;
        productTableBody.appendChild(row);
    });

    renderPagination();
}

function renderPagination() {
    const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
    paginationEl.innerHTML = "";

    const prevBtn = document.createElement("button");
    prevBtn.textContent = "‹ Prev";
    prevBtn.disabled = currentPage === 1;
    prevBtn.addEventListener("click", () => {
        currentPage--;
        renderProductsPage();
    });
    paginationEl.appendChild(prevBtn);

    const maxButtons = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxButtons / 2));
    let endPage = Math.min(totalPages, startPage + maxButtons - 1);
    startPage = Math.max(1, endPage - maxButtons + 1);

    for (let i = startPage; i <= endPage; i++) {
        const btn = document.createElement("button");
        btn.textContent = i;
        if (i === currentPage) btn.classList.add("active");
        btn.addEventListener("click", () => {
            currentPage = i;
            renderProductsPage();
        });
        paginationEl.appendChild(btn);
    }

    const nextBtn = document.createElement("button");
    nextBtn.textContent = "Next ›";
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.addEventListener("click", () => {
        currentPage++;
        renderProductsPage();
    });
    paginationEl.appendChild(nextBtn);
}

/* ---------------- Live Dashboard Statistics ---------------- */
function animateValue(el, start, end, isCurrency = false, decimals = 0) {
    const duration = 500;
    const startTime = performance.now();

    function step(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        const value = start + (end - start) * progress;
        el.textContent = (isCurrency ? "$" : "") + value.toFixed(decimals);
        if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
}

function updateDashboardStats() {
    const statUsers = document.getElementById("statUsers");
    const statProducts = document.getElementById("statProducts");
    const statValue = document.getElementById("statValue");
    const statRating = document.getElementById("statRating");

    animateValue(statUsers, 0, users.length, false, 0);
    animateValue(statProducts, 0, productsCache.length, false, 0);

    const totalValue = productsCache.reduce((sum, p) => sum + (p.price * p.stock), 0);
    animateValue(statValue, 0, totalValue, true, 0);

    const avgRating = productsCache.length ?
        productsCache.reduce((sum, p) => sum + p.rating, 0) / productsCache.length :
        0;
    animateValue(statRating, 0, avgRating, false, 1);
}

updateDashboardStats();