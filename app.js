const STORAGE_KEYS = {
  cart: "femds_cart",
  order: "femds_last_order",
  customMedicines: "femds_custom_medicines"
};

const GENERIC_MEDICINE_PHOTO = "images/generic-medicine.svg";

const LOCAL_IMAGE_MAP = [
  { match: ["paracetamol"], image: "images/paracetamol.svg" },
  { match: ["ibuprofen"], image: "images/ibuprofen.svg" },
  { match: ["amoxicillin"], image: "images/amoxicillin.svg" },
  { match: ["cetirizine"], image: "images/cetirizine.svg" },
  { match: ["ors", "rehydration"], image: "images/ors.svg" },
  { match: ["insulin"], image: "images/insulin.svg" },
  { match: ["salbutamol", "inhaler"], image: "images/salbutamol.svg" },
  { match: ["aspirin"], image: "images/aspirin.svg" }
];

const MEDICINES = [
  {
    id: 1,
    name: "Paracetamol 500mg",
    category: "Pain Relief",
    price: 4.5,
    image: "images/paracetamol.svg"
  },
  {
    id: 2,
    name: "Ibuprofen 400mg",
    category: "Inflammation",
    price: 6.2,
    image: "images/ibuprofen.svg"
  },
  {
    id: 3,
    name: "Amoxicillin 250mg",
    category: "Antibiotic",
    price: 12.0,
    image: "images/amoxicillin.svg"
  },
  {
    id: 4,
    name: "Cetirizine 10mg",
    category: "Allergy",
    price: 5.1,
    image: "images/cetirizine.svg"
  },
  {
    id: 5,
    name: "ORS Sachets",
    category: "Hydration",
    price: 3.4,
    image: "images/ors.svg"
  },
  {
    id: 6,
    name: "Insulin Pen Refill",
    category: "Diabetes",
    price: 24.0,
    image: "images/insulin.svg"
  },
  {
    id: 7,
    name: "Salbutamol Inhaler",
    category: "Respiratory",
    price: 15.9,
    image: "images/salbutamol.svg"
  },
  {
    id: 8,
    name: "Aspirin 75mg",
    category: "Cardiac Care",
    price: 7.0,
    image: "images/aspirin.svg"
  }
];

const EMERGENCY_TIPS = [
  "Keep basic fever and hydration medicines at home.",
  "Store medicines in a cool, dry place away from sunlight.",
  "Always check expiry date before use in emergencies.",
  "Save emergency contact numbers with your order details."
];

function loadCart() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.cart) || "[]");
}

function saveCart(cart) {
  localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
}

function loadCustomMedicines() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.customMedicines) || "[]");
}

function saveCustomMedicines(list) {
  localStorage.setItem(STORAGE_KEYS.customMedicines, JSON.stringify(list));
}

function getAllMedicines() {
  const all = [...MEDICINES, ...loadCustomMedicines()];
  return all.map((medicine) => ({
    ...medicine,
    image: getImageByMedicineName(medicine.name)
  }));
}

function getImageByMedicineName(name) {
  const n = name.toLowerCase();
  const match = LOCAL_IMAGE_MAP.find((item) =>
    item.match.some((keyword) => n.includes(keyword))
  );
  if (match) return match.image;
  return GENERIC_MEDICINE_PHOTO;
}

function ensureCustomMedicine(searchTerm) {
  const normalizedName = searchTerm
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");

  if (!normalizedName) return null;

  const existing = getAllMedicines().find(
    (medicine) => medicine.name.toLowerCase() === normalizedName.toLowerCase()
  );
  if (existing) return existing;

  const customList = loadCustomMedicines();
  const customMedicine = {
    id: Date.now() + Math.floor(Math.random() * 1000),
    name: normalizedName,
    category: "Requested Medicine",
    price: 9.9,
    image: getImageByMedicineName(normalizedName)
  };

  customList.push(customMedicine);
  saveCustomMedicines(customList);
  return customMedicine;
}

function getMedicineById(id) {
  return getAllMedicines().find((medicine) => medicine.id === id);
}

function cartItemCount() {
  return loadCart().reduce((sum, item) => sum + item.qty, 0);
}

function updateCartCountUI() {
  const cartCount = document.getElementById("cart-count");
  if (cartCount) cartCount.textContent = cartItemCount();
}

function addToCart(medicineId) {
  const cart = loadCart();
  const existing = cart.find((item) => item.id === medicineId);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: medicineId, qty: 1 });
  }

  saveCart(cart);
  updateCartCountUI();
}

function removeFromCart(medicineId) {
  const cart = loadCart().filter((item) => item.id !== medicineId);
  saveCart(cart);
  updateCartCountUI();
}

function calculateTotal(cart) {
  return cart.reduce((sum, item) => {
    const medicine = getMedicineById(item.id);
    return medicine ? sum + medicine.price * item.qty : sum;
  }, 0);
}

function renderMedicines(filter = "") {
  const container = document.getElementById("medicine-list");
  if (!container) return;

  const term = filter.toLowerCase().trim();
  const allMedicines = getAllMedicines();
  let list = allMedicines.filter((medicine) => {
    return (
      medicine.name.toLowerCase().includes(term) ||
      medicine.category.toLowerCase().includes(term)
    );
  });

  if (!list.length && term) {
    const customMedicine = ensureCustomMedicine(filter);
    if (customMedicine) list = [customMedicine];
  }

  if (!list.length && !term) {
    list = allMedicines;
  }

  container.innerHTML = list
    .map((medicine) => {
      return `
        <article class="card medicine-card">
          <img class="medicine-image" src="${medicine.image}" alt="${medicine.name}" onerror="this.onerror=null;this.src='${GENERIC_MEDICINE_PHOTO}'">
          <h3>${medicine.name}</h3>
          <p class="meta">Category: ${medicine.category}</p>
          <p class="price">$${medicine.price.toFixed(2)}</p>
          <button class="btn primary" data-add-id="${medicine.id}">Add to Cart</button>
        </article>
      `;
    })
    .join("");

  container.querySelectorAll("[data-add-id]").forEach((button) => {
    button.addEventListener("click", () => {
      addToCart(Number(button.getAttribute("data-add-id")));
      button.textContent = "Added";
      setTimeout(() => {
        button.textContent = "Add to Cart";
      }, 600);
    });
  });
}

function renderCartPage() {
  const container = document.getElementById("cart-container");
  if (!container) return;

  const cart = loadCart();
  if (!cart.length) {
    container.innerHTML = `
      <div class="card">
        <p>Your cart is empty.</p>
        <a href="index.html"><button class="btn secondary">Browse Medicines</button></a>
      </div>
    `;
    return;
  }

  const rows = cart
    .map((item) => {
      const medicine = getMedicineById(item.id);
      if (!medicine) return "";
      const subtotal = medicine.price * item.qty;
      return `
        <div class="cart-row">
          <div>
            <img class="cart-thumb" src="${medicine.image}" alt="${medicine.name}" onerror="this.onerror=null;this.src='${GENERIC_MEDICINE_PHOTO}'">
            <strong>${medicine.name}</strong><br>
            <small class="meta">${medicine.category}</small>
          </div>
          <div>Qty: ${item.qty}</div>
          <div>$${subtotal.toFixed(2)}</div>
          <div><button class="btn danger" data-remove-id="${medicine.id}">Remove</button></div>
        </div>
      `;
    })
    .join("");

  const total = calculateTotal(cart);

  container.innerHTML = `
    <div class="card">
      ${rows}
      <div class="total">Total: $${total.toFixed(2)}</div>
      <div style="display:flex;justify-content:flex-end;margin-top:12px;">
        <a href="checkout.html"><button class="btn primary">Proceed to Checkout</button></a>
      </div>
    </div>
  `;

  container.querySelectorAll("[data-remove-id]").forEach((button) => {
    button.addEventListener("click", () => {
      removeFromCart(Number(button.getAttribute("data-remove-id")));
      renderCartPage();
    });
  });
}

function renderCheckoutSummary() {
  const summary = document.getElementById("checkout-summary");
  if (!summary) return;

  const cart = loadCart();
  if (!cart.length) {
    summary.innerHTML = `
      <p>Your cart is empty. Add medicines before checkout.</p>
      <a href="index.html"><button class="btn secondary">Go to Home</button></a>
    `;
    return;
  }

  const lines = cart
    .map((item) => {
      const medicine = getMedicineById(item.id);
      if (!medicine) return "";
      return `<p>${medicine.name} x ${item.qty} - $${(medicine.price * item.qty).toFixed(2)}</p>`;
    })
    .join("");

  summary.innerHTML = `
    ${lines}
    <hr>
    <p class="total">Total: $${calculateTotal(cart).toFixed(2)}</p>
  `;
}

function generateOrderId() {
  return `ORD-${Date.now().toString().slice(-8)}-${Math.floor(Math.random() * 900 + 100)}`;
}

function setupCheckoutForm() {
  const form = document.getElementById("checkout-form");
  const message = document.getElementById("checkout-message");
  if (!form || !message) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    message.className = "message";

    const cart = loadCart();
    if (!cart.length) {
      message.textContent = "Your cart is empty.";
      message.classList.add("error");
      return;
    }

    const fullName = document.getElementById("fullName").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const address = document.getElementById("address").value.trim();
    const city = document.getElementById("city").value.trim();

    if (!fullName || !address || !city) {
      message.textContent = "Please fill in all required fields.";
      message.classList.add("error");
      return;
    }

    if (!/^\d{10,15}$/.test(phone)) {
      message.textContent = "Enter a valid phone number (10-15 digits).";
      message.classList.add("error");
      return;
    }

    const order = {
      id: generateOrderId(),
      customer: { fullName, phone, address, city },
      items: cart,
      total: calculateTotal(cart),
      createdAt: new Date().toISOString()
    };

    localStorage.setItem(STORAGE_KEYS.order, JSON.stringify(order));
    localStorage.removeItem(STORAGE_KEYS.cart);
    updateCartCountUI();

    message.textContent = `Order placed successfully. Your Order ID is ${order.id}`;
    message.classList.add("success");
    form.reset();

    setTimeout(() => {
      window.location.href = "tracking.html";
    }, 1000);
  });
}

function renderTrackingPage() {
  const idEl = document.getElementById("tracking-order-id");
  const nameEl = document.getElementById("tracking-name");
  const listEl = document.getElementById("status-list");
  const noteEl = document.getElementById("tracking-note");
  if (!idEl || !nameEl || !listEl || !noteEl) return;

  const order = JSON.parse(localStorage.getItem(STORAGE_KEYS.order) || "null");
  if (!order) {
    noteEl.textContent = "No recent order found. Place an order first.";
    return;
  }

  idEl.textContent = order.id;
  nameEl.textContent = order.customer.fullName;

  const statuses = [
    "Order received",
    "Pharmacy preparing your medicines",
    "Rider assigned and pickup in progress",
    "Out for delivery",
    "Delivered"
  ];

  statuses.forEach((status, index) => {
    setTimeout(() => {
      const li = document.createElement("li");
      li.textContent = status;
      listEl.appendChild(li);
      if (index === statuses.length - 1) {
        noteEl.textContent = "Order completed. Thank you for using our service.";
        noteEl.classList.add("success");
      }
    }, index * 2200);
  });
}

function setupRotatingTip() {
  const tipEl = document.getElementById("emergency-tip");
  if (!tipEl) return;

  let tipIndex = 0;
  tipEl.textContent = EMERGENCY_TIPS[tipIndex];

  setInterval(() => {
    tipIndex = (tipIndex + 1) % EMERGENCY_TIPS.length;
    tipEl.style.opacity = "0";
    setTimeout(() => {
      tipEl.textContent = EMERGENCY_TIPS[tipIndex];
      tipEl.style.opacity = "1";
    }, 180);
  }, 3200);
}

function init() {
  updateCartCountUI();
  const page = document.body.getAttribute("data-page");

  if (page === "home") {
    renderMedicines();
    setupRotatingTip();
    const searchInput = document.getElementById("search-input");
    if (searchInput) {
      searchInput.addEventListener("input", (event) => {
        renderMedicines(event.target.value);
      });
    }
  }

  if (page === "cart") renderCartPage();
  if (page === "checkout") {
    renderCheckoutSummary();
    setupCheckoutForm();
  }
  if (page === "tracking") renderTrackingPage();
}

document.addEventListener("DOMContentLoaded", init);
