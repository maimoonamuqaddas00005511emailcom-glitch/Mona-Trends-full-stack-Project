const API = "http://localhost:5000/api";
let cart = JSON.parse(localStorage.getItem("monaTrendsCart") || "[]");

function toggleMenu() {
  document.querySelector(".nav-links")?.classList.toggle("show");
}
function money(value) {
  return "Rs. " + Number(value).toLocaleString("en-PK");
}
function saveCart() {
  localStorage.setItem("monaTrendsCart", JSON.stringify(cart));
  updateCartCount();
  renderCart();
}
function updateCartCount() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.querySelectorAll(".cart-count").forEach(el => el.textContent = count);
}
function addToCart(product) {
  const found = cart.find(item => item._id === product._id);
  if (found) found.quantity += 1;
  else cart.push({ _id: product._id, name: product.name, price: product.price, quantity: 1 });
  saveCart();
  document.getElementById("cartPanel")?.classList.add("open");
}
function removeFromCart(id) {
  cart = cart.filter(item => item._id !== id);
  saveCart();
}
function renderCart() {
  const list = document.getElementById("cartItems");
  if (!list) return;
  list.innerHTML = cart.length ? cart.map(item => `
    <div class="cart-row">
      <span>${item.name}<br>${money(item.price)} × ${item.quantity}</span>
      <button onclick="removeFromCart('${item._id}')">Remove</button>
    </div>`).join("") : "<p>Your bag is empty.</p>";
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  document.getElementById("cartTotal").textContent = money(total);
}
function openCart() {
  document.getElementById("cartPanel")?.classList.toggle("open");
  renderCart();
}
function productCard(product) {
  return `<article class="product-card">
    <div class="product-image">
      <img src="${product.image}" alt="${product.name}" loading="lazy">
      <span class="badge">${product.badge || "NEW"}</span>
    </div>
    <div class="product-info">
      <h3>${product.name}</h3>
      <p>${product.description || product.category}</p>
      <div class="price">${money(product.price)} ${product.oldPrice ? `<span class="old-price">${money(product.oldPrice)}</span>` : ""}</div>
      <button class="card-button" onclick='addToCart(${JSON.stringify(product).replace(/'/g, "&#39;")})'>Add to bag</button>
    </div>
  </article>`;
}
async function loadProducts() {
  const grid = document.getElementById("productGrid");
  if (!grid) return;
  grid.innerHTML = "<p>Loading collection...</p>";
  try {
    const category = document.getElementById("categoryFilter")?.value || "All";
    const search = (document.getElementById("searchInput")?.value || "").toLowerCase();
    const response = await fetch(`${API}/products?category=${encodeURIComponent(category)}`);
    if (!response.ok) throw new Error("Could not load products.");
    const products = await response.json();
    const filtered = products.filter(p => p.name.toLowerCase().includes(search) || p.category.toLowerCase().includes(search));
    grid.innerHTML = filtered.length ? filtered.map(productCard).join("") : "<p>No products found.</p>";
  } catch (error) {
    grid.innerHTML = `<p>Products could not load. Please start the backend and MongoDB first.<br>${error.message}</p>`;
  }
}
async function checkout(event) {
  event.preventDefault();
  if (!cart.length) return alert("Your shopping bag is empty.");
  const form = new FormData(event.target);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const order = {
    customerName: form.get("customerName"),
    phone: form.get("phone"),
    address: form.get("address"),
    items: cart.map(item => ({ productId: item._id, name: item.name, price: item.price, quantity: item.quantity })),
    total
  };
  try {
    const response = await fetch(`${API}/orders`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(order)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Order failed.");
    alert("Thank you! Your order has been received.");
    cart = [];
    saveCart();
    event.target.reset();
    document.getElementById("cartPanel")?.classList.remove("open");
  } catch (error) {
    alert(error.message + " Make sure the backend and MongoDB are running.");
  }
}
async function sendMessage(event) {
  event.preventDefault();
  const form = new FormData(event.target);
  const message = Object.fromEntries(form.entries());
  const note = document.getElementById("formNotice");
  try {
    const response = await fetch(`${API}/messages`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(message)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Message could not be sent.");
    note.textContent = data.message;
    event.target.reset();
  } catch (error) {
    note.textContent = error.message + " Please check that the backend is running.";
  }
}
document.addEventListener("DOMContentLoaded", () => {
  updateCartCount();
  renderCart();
  if (document.getElementById("productGrid")) loadProducts();
});
