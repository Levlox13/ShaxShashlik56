// ===== НАСТРОЙКИ TELEGRAM =====
const TELEGRAM_BOT_TOKEN = "8470737236:AAGmgBYMa6uKGOC46QUH0Lof9x_WM4TFNjs";
const TELEGRAM_CHAT_ID = "1027325249";

// ======== КОРЗИНА ========
function getCart() {
  return JSON.parse(localStorage.getItem("cart")) || [];
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function addToCart(name, price) {
  let cart = getCart();
  const item = cart.find(i => i.name === name);
  if (item) {
    item.quantity++;
  } else {
    cart.push({ name, price, quantity: 1 });
  }
  saveCart(cart);
  alert(`${name} добавлен в корзину!`);
}

function removeFromCart(name) {
  let cart = getCart().filter(i => i.name !== name);
  saveCart(cart);
  renderCart();
}

function changeQuantity(name, delta) {
  let cart = getCart();
  const item = cart.find(i => i.name === name);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) {
    cart = cart.filter(i => i.name !== name);
  }
  saveCart(cart);
  renderCart();
}

function clearCart() {
  localStorage.removeItem("cart");
  renderCart();
}

// ======== ОТОБРАЖЕНИЕ КОРЗИНЫ ========
function renderCart() {
  const cartItems = document.getElementById("cartItems");
  const cart = getCart();
  let total = 0;

  if (!cartItems) return;

  cartItems.innerHTML = cart.map(item => {
    total += item.price * item.quantity;
    return `
      <div class="cart-item">
        <span>${item.name}</span>
        <div class="cart-controls">
          <button onclick="changeQuantity('${item.name}', -1)">−</button>
          <span>${item.quantity}</span>
          <button onclick="changeQuantity('${item.name}', 1)">+</button>
          <button class="delete-btn" onclick="removeFromCart('${item.name}')">×</button>
        </div>
        <span>${item.price * item.quantity} ₽</span>
      </div>
    `;
  }).join("");

  document.getElementById("cartTotal").textContent = `${total} ₽`;
}

// ======== ОТПРАВКА В TELEGRAM ========
function sendOrderToTelegram(order) {
  const message = `
📦 <b>Новый заказ с сайта "Шашлычная у Шаха"</b>

🍢 <b>Товары:</b>
${order.items.map(i => `- ${i.name} (${i.quantity} x ${i.price}₽)`).join('\n')}

💰 <b>Итого:</b> ${order.total}
🚚 <b>Доставка:</b> ${order.deliveryType === 'pickup' ? 'Самовывоз' : order.address}
💳 <b>Оплата:</b> ${order.payment}
`;

  fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: TELEGRAM_CHAT_ID,
      text: message,
      parse_mode: "HTML"
    })
  })
  .then(res => console.log("Отправлено в Telegram:", res.status))
  .catch(err => console.error("Ошибка отправки:", err));
}

// ======== ОФОРМЛЕНИЕ ЗАКАЗА ========
function submitOrder() {
  const cart = getCart();
  if (cart.length === 0) {
    alert("Корзина пуста!");
    return;
  }

  const total = document.getElementById('cartTotal').textContent;
  const deliveryType = document.querySelector('input[name="delivery"]:checked')?.value || "pickup";
  const address = deliveryType === "delivery" ? document.getElementById('deliveryAddress')?.value || "Не указан" : "Самовывоз";
  const payment = document.querySelector('input[name="payment"]:checked')?.value || "наличными";

  if (deliveryType === "delivery" && !address.trim()) {
    alert("Введите адрес доставки!");
    return;
  }

  const order = { items: cart, total, deliveryType, address, payment };
  sendOrderToTelegram(order);

  alert("✅ Заказ оформлен! Мы свяжемся с вами для уточнения деталей.");
  clearCart();
  window.location.href = "index.html";
}

// ======== ДЛЯ ГЛАВНОЙ СТРАНИЦЫ ========
document.addEventListener("DOMContentLoaded", () => {
  renderCart();
});
