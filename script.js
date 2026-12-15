
"use strict";

/* HOFUR PRODUCT DATA */

/**
 * @typedef {Object} Product
 * @property {number} id
 * @property {string} name
 * @property {number} price
 */

/**
 * @typedef {Product & {quantity: number}} CartItem
 */

/**
 * @typedef {Object} User
 * @property {string} name
 * @property {string} email
 * @property {string} password
 */

const products = [
    {id: 1, name: "Modern Sofa", price: 12500},
    {id: 2, name: "Bedroom Set", price: 18000},
    {id: 3, name: "Wooden Table", price: 5500},
    {id: 4, name: "Comfortable Bed", price: 15000},
    {id: 5, name: "Dining Chair", price: 2500},
    {id: 6, name: "Study Desk", price: 4500}
];

/* LOAD SAVED CART */

/** @type {CartItem[]} */
let cart = JSON.parse(
    localStorage.getItem("hofurCart") || "[]"
);

/** @type {{name: string, email: string} | null} */
let currentUser = JSON.parse(
    localStorage.getItem("hofurCurrentUser") || "null"
);

/* HELPER FUNCTIONS */

/**
 * @param {string} id
 * @returns {HTMLElement}
 */
function getElement(id) {
    const element = document.getElementById(id);

    if (!element) {
        throw new Error("Element not found: " + id);
    }

    return element;
}

/**
 * @param {string} id
 * @returns {string}
 */
function getInputValue(id) {
    /** @type {HTMLInputElement} */
    const input = getElement(id);

    return input.value.trim();
}

/**
 * @param {number} amount
 * @returns {string}
 */
function formatMoney(amount) {
    return amount.toLocaleString("en-PH");
}

/* SAVE CART */

function saveCart() {
    localStorage.setItem(
        "hofurCart",
        JSON.stringify(cart)
    );
}

/* SIGN UP */

function signup() {
    const name = getInputValue("signupName");
    const email = getInputValue("signupEmail").toLowerCase();

    /** @type {HTMLInputElement} */
    const passwordInput = getElement("signupPassword");

    const password = passwordInput.value;

    if (!name || !email || !password) {
        alert("Please fill in all fields!");
        return;
    }

    if (password.length < 6) {
        alert("Password must be at least 6 characters!");
        return;
    }

    /** @type {User[]} */
    const users = JSON.parse(
        localStorage.getItem("hofurUsers") || "[]"
    );

    const existingUser = users.find(
        user => user.email === email
    );

    if (existingUser) {
        alert("Email is already registered!");
        return;
    }

    users.push({
        name: name,
        email: email,
        password: password
    });

    localStorage.setItem(
        "hofurUsers",
        JSON.stringify(users)
    );

    alert("Account created successfully!");

    /** @type {HTMLFormElement} */
    const form = getElement("signupForm");
    form.reset();

    closeModal();
    showLogin();
}

/* LOGIN */

function login() {
    const email = getInputValue("loginEmail").toLowerCase();

    /** @type {HTMLInputElement} */
    const passwordInput = getElement("loginPassword");

    const password = passwordInput.value;

    /** @type {User[]} */
    const users = JSON.parse(
        localStorage.getItem("hofurUsers") || "[]"
    );

    const user = users.find(
        item =>
            item.email === email &&
            item.password === password
    );

    if (!user) {
        alert("Incorrect email or password!");
        return;
    }

    currentUser = {
        name: user.name,
        email: user.email
    };

    localStorage.setItem(
        "hofurCurrentUser",
        JSON.stringify(currentUser)
    );

    alert("Welcome to HOFUR, " + user.name + "!");

    /** @type {HTMLFormElement} */
    const form = getElement("loginForm");
    form.reset();

    closeModal();
    updateAccount();
}

/* LOGOUT */

function logout() {
    currentUser = null;

    localStorage.removeItem("hofurCurrentUser");

    alert("You have successfully logged out!");

    updateAccount();
}

/* UPDATE ACCOUNT BUTTON */

function updateAccount() {
    const labels = document.querySelectorAll("#accountLabel");

    labels.forEach(label => {
        label.textContent = currentUser ? "Logout" : "Login";
    });
}

/* LOGIN MODAL */

function showLogin() {
    closeModal();

    getElement("loginModal").style.display = "flex";
}

/* SIGN UP MODAL */

function showSignup() {
    closeModal();

    getElement("signupModal").style.display = "flex";
}

/* CLOSE MODAL */

function closeModal() {
    document.querySelectorAll(".modal").forEach(modal => {
        /** @type {HTMLElement} */
        const element = modal;

        element.style.display = "none";
    });
}

/* ADD TO CART */

/**
 * @param {number} id
 */
function addToCart(id) {
    const product = products.find(
        item => item.id === id
    );

    if (!product) {
        alert("Product not found!");
        return;
    }

    const existing = cart.find(
        item => item.id === id
    );

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    saveCart();
    displayCart();

    alert(product.name + " added to your cart!");
}

/* DISPLAY CART */

function displayCart() {
    const cartItems = document.getElementById("cartItems");
    const subtotalElement = document.getElementById("subtotal");
    const totalElement = document.getElementById("total");

    if (!cartItems || !subtotalElement || !totalElement) {
        return;
    }

    cartItems.innerHTML = "";

    let subtotal = 0;

    if (cart.length === 0) {
        cartItems.textContent = "Your cart is empty.";
    }

    cart.forEach(item => {
        subtotal += item.price * item.quantity;

        const itemBox = document.createElement("div");
        itemBox.className = "cart-item";

        const details = document.createElement("div");

        const name = document.createElement("h3");
        name.textContent = item.name;

        const price = document.createElement("p");
        price.textContent = "₱" + formatMoney(item.price);

        const quantity = document.createElement("p");
        quantity.textContent = "Quantity: " + item.quantity;

        details.appendChild(name);
        details.appendChild(price);
        details.appendChild(quantity);

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.textContent = "Remove";
        removeButton.dataset.action = "remove";
        removeButton.dataset.id = String(item.id);

        itemBox.appendChild(details);
        itemBox.appendChild(removeButton);

        cartItems.appendChild(itemBox);
    });

    const deliveryFee = 0;
    const total = subtotal + deliveryFee;

    subtotalElement.textContent = formatMoney(subtotal);
    totalElement.textContent = formatMoney(total);
}

/* REMOVE FROM CART */

/**
 * @param {number} id
 */
function removeFromCart(id) {
    cart = cart.filter(
        item => item.id !== id
    );

    saveCart();
    displayCart();
}

/* CLEAR CART */

function clearCart() {
    if (cart.length === 0) {
        alert("Your cart is already empty!");
        return;
    }

    const answer = confirm(
        "Are you sure you want to clear your cart?"
    );

    if (!answer) {
        return;
    }

    cart = [];

    saveCart();
    displayCart();

    alert("Your cart has been cleared!");
}

/* CHECKOUT */

function checkout() {
    if (!currentUser) {
        alert("Please login before placing your order!");
        showLogin();
        return;
    }

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    const total = cart.reduce(
        (sum, item) =>
            sum + item.price * item.quantity,
        0
    );

    const answer = confirm(
        "Confirm your HOFUR order?\n\n" +
        "Customer: " + currentUser.name +
        "\nTotal: ₱" + formatMoney(total)
    );

    if (!answer) {
        return;
    }

    /** @type {Array<Object>} */
    const orders = JSON.parse(
        localStorage.getItem("hofurOrders") || "[]"
    );

    const order = {
        customer: currentUser.name,
        email: currentUser.email,
        products: [...cart],
        total: total,
        deliveryFee: 0,
        date: new Date().toLocaleString()
    };

    orders.push(order);

    localStorage.setItem(
        "hofurOrders",
        JSON.stringify(orders)
    );

    alert(
        "Thank you for ordering at HOFUR!\n\n" +
        "Your order has been recorded.\n" +
        "Total: ₱" + formatMoney(total)
    );

    cart = [];

    saveCart();
    displayCart();
}

/* ALL BUTTON CLICK EVENTS */

document.addEventListener("click", function(event) {
    const target = event.target;

    if (!(target instanceof Element)) {
        return;
    }

    const button = target.closest("[data-action]");

    if (!button) {
        return;
    }

    const action = button.getAttribute("data-action");

    switch (action) {

        case "add":
            addToCart(Number(button.getAttribute("data-id")));
            break;

        case "remove":
            removeFromCart(Number(button.getAttribute("data-id")));
            break;

        case "clear-cart":
            clearCart();
            break;

        case "checkout":
            checkout();
            break;

        case "account":
            if (currentUser) {
                logout();
            } else {
                showLogin();
            }
            break;

        case "open-login":
            showLogin();
            break;

        case "open-signup":
            showSignup();
            break;

        case "close-modal":
            closeModal();
            break;
    }
});

/* FORM EVENTS */

document.addEventListener("submit", function(event) {
    const form = event.target;

    if (!(form instanceof HTMLFormElement)) {
        return;
    }

    if (form.id === "signupForm") {
        event.preventDefault();
        signup();
    }

    if (form.id === "loginForm") {
        event.preventDefault();
        login();
    }
});

/* INITIALIZE WEBSITE */

document.addEventListener("DOMContentLoaded", function() {
    updateAccount();
    displayCart();
});
