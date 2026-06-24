const cart = new Map();
const cartItems = document.querySelector("#cartItems");
const cartTotal = document.querySelector("#cartTotal");
const clearCart = document.querySelector("#clearCart");
const sendOrder = document.querySelector("#sendOrder");
const whatsappBase = "https://wa.me/5491112345678";

const formatPrice = (value) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(value);

const getKey = (name, option) => `${name} - ${option}`;

const updateWhatsAppLink = () => {
  if (cart.size === 0) {
    sendOrder.href = `${whatsappBase}?text=${encodeURIComponent("Hola, quiero hacer un pedido en AURA Bar Club")}`;
    return;
  }

  const lines = ["Hola, quiero hacer este pedido en AURA Bar Club:"];
  let total = 0;

  cart.forEach((item) => {
    const subtotal = item.price * item.quantity;
    total += subtotal;
    lines.push(`- ${item.quantity} x ${item.name} ${item.option}: ${formatPrice(subtotal)}`);
  });

  lines.push(`Total: ${formatPrice(total)}`);
  sendOrder.href = `${whatsappBase}?text=${encodeURIComponent(lines.join("\n"))}`;
};

const renderCart = () => {
  cartItems.innerHTML = "";
  let total = 0;

  if (cart.size === 0) {
    cartItems.innerHTML = '<p class="empty-cart">Todavía no agregaste bebidas.</p>';
    cartTotal.textContent = "$0";
    updateWhatsAppLink();
    return;
  }

  cart.forEach((item, key) => {
    const subtotal = item.price * item.quantity;
    total += subtotal;

    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <div>
        <strong>${item.name}</strong>
        <span>${item.option} · ${formatPrice(item.price)} c/u</span>
      </div>
      <div class="quantity-controls" aria-label="Cantidad para ${item.name} ${item.option}">
        <button type="button" data-action="decrease" data-key="${key}">-</button>
        <span>${item.quantity}</span>
        <button type="button" data-action="increase" data-key="${key}">+</button>
      </div>
      <div class="item-total">${formatPrice(subtotal)}</div>
    `;
    cartItems.appendChild(row);
  });

  cartTotal.textContent = formatPrice(total);
  updateWhatsAppLink();
};

document.querySelectorAll(".drink-actions button").forEach((button) => {
  button.addEventListener("click", () => {
    const name = button.dataset.name;
    const option = button.dataset.option;
    const price = Number(button.dataset.price);
    const key = getKey(name, option);
    const current = cart.get(key);

    cart.set(key, {
      name,
      option,
      price,
      quantity: current ? current.quantity + 1 : 1,
    });

    renderCart();
    document.querySelector("#pedido").scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  const item = cart.get(button.dataset.key);
  if (!item) return;

  if (button.dataset.action === "increase") {
    item.quantity += 1;
  }

  if (button.dataset.action === "decrease") {
    item.quantity -= 1;
    if (item.quantity <= 0) {
      cart.delete(button.dataset.key);
    }
  }

  renderCart();
});

clearCart.addEventListener("click", () => {
  cart.clear();
  renderCart();
});

renderCart();
