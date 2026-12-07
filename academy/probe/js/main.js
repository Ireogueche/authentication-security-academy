
document.addEventListener("DOMContentLoaded", () => {

  // =====================================
  // PRODUCT INFORMATION
  // =====================================

  let products = {
    P001: {
      id: "P001",
      name: "Wireless Headphones",
      price: 35000,
      category: "Electronics"
    },
    P002: {
      id: "P002",
      name: "Smart Watch",
      price: 48000,
      category: "Accessories"
    },
    P003: {
      id: "P003",
      name: "Everyday Backpack",
      price: 22500,
      category: "Accessories"
    },
    P004: {
      id: "P004",
      name: "Desk Lamp",
      price: 18000,
      category: "Home & Living"
    },
    P005: {
      id: "P005",
      name: "Classic T-Shirt",
      price: 12000,
      category: "Fashion"
    },
    P006: {
      id: "P006",
      name: "Portable Speaker",
      price: 27500,
      category: "Electronics"
    }
  };

  let customerOrders = [];
  let cartItems = [];
  let isAuthenticated = false;
  let cartReady = false;
  let cartInitialization = Promise.resolve();

  const CART_STORAGE_KEY = "probeShopCart";

  // =====================================
  // SHARED STORAGE AND CART FUNCTIONS
  // =====================================

  function getStoredData(key, fallback = []) {
    try {
      const data = JSON.parse(localStorage.getItem(key));
      return data === null ? fallback : data;
    } catch (error) {
      return fallback;
    }
  }

  function normalizeCart(items) {
    if (!Array.isArray(items)) return [];

    const combined = new Map();

    items.forEach(item => {
      if (!item) return;

      const id = String(item.id || item.product_id || "").trim();
      const quantity = Number(item.quantity);

      if (
        !products[id] ||
        !Number.isInteger(quantity) ||
        quantity < 1
      ) {
        return;
      }

      const stock = Number(products[id].stock);
      const currentQuantity = combined.get(id) || 0;
      const requestedQuantity = currentQuantity + quantity;

      const allowedQuantity =
        Number.isFinite(stock) && stock >= 0
          ? Math.min(requestedQuantity, stock)
          : requestedQuantity;

      if (allowedQuantity > 0) {
        combined.set(id, allowedQuantity);
      }
    });

    return Array.from(combined, ([id, quantity]) => ({
      id,
      quantity
    }));
  }

  function getCart() {
    return cartItems;
  }

  function getLocalCart() {
    return normalizeCart(getStoredData(CART_STORAGE_KEY));
  }

  function saveLocalCart(cart) {
    try {
      localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(cart)
      );

      return true;
    } catch (error) {
      return false;
    }
  }

  function clearLocalCart() {
    try {
      localStorage.removeItem(CART_STORAGE_KEY);
    } catch (error) {
      // The server cart remains authoritative for signed-in customers.
    }
  }

  async function saveCart(cart) {
    const normalizedCart = normalizeCart(cart);

    if (!isAuthenticated) {
      if (!saveLocalCart(normalizedCart)) {
        return {
          success: false,
          message: "Unable to save your cart. Please try again."
        };
      }

      cartItems = normalizedCart;

      return { success: true };
    }

    try {
      const response = await fetch("/api/cart", {
        method: "PUT",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          items: normalizedCart
        })
      });

      const data = await response.json().catch(() => null);

      if (response.status === 401) {
        isAuthenticated = false;

        return {
          success: false,
          message: "Your session has expired. Please sign in again."
        };
      }

      if (!response.ok || !data || data.success !== true) {
        return {
          success: false,
          message:
            data && data.message
              ? data.message
              : "Unable to update your database cart."
        };
      }

      const returnedItems = Array.isArray(data.items)
        ? data.items
        : normalizedCart;

      cartItems = normalizeCart(returnedItems);

      return { success: true };

    } catch (error) {
      return {
        success: false,
        message: "Unable to connect to your cart. Please try again."
      };
    }
  }

  async function loadCartFromAPI() {
    const response = await fetch("/api/cart", {
      method: "GET",
      credentials: "same-origin",
      headers: {
        Accept: "application/json"
      },
      cache: "no-store"
    });

    if (response.status === 401) {
      throw new Error("Your session has expired.");
    }

    const data = await response.json().catch(() => null);

    if (!response.ok || !data || data.success !== true) {
      throw new Error(
        data && data.message
          ? data.message
          : "Unable to load your database cart."
      );
    }

    const items = Array.isArray(data.items)
      ? data.items
      : Array.isArray(data.cart)
        ? data.cart
        : [];

    return normalizeCart(items);
  }

  async function initializeCart() {
    cartReady = false;

    // Start with the saved guest cart while initialization runs.
    cartItems = getLocalCart();
    updateCartCount();
    renderCart();
    renderCheckout();
    renderAccount();

    try {
      const sessionResponse = await fetch("/api/auth/me", {
        method: "GET",
        credentials: "same-origin",
        headers: {
          Accept: "application/json"
        },
        cache: "no-store"
      });

      isAuthenticated = sessionResponse.ok;

      if (!isAuthenticated) {
        cartItems = getLocalCart();
        cartReady = true;

        renderCart();
        renderCheckout();
        renderAccount();

        return;
      }

      // Load the signed-in customer's cart from D1.
      const databaseCart = await loadCartFromAPI();

      // Merge any guest cart with the customer's existing D1 cart.
      const guestCart = getLocalCart();
      const merged = new Map();

      databaseCart.forEach(item => {
        merged.set(item.id, item.quantity);
      });

      guestCart.forEach(item => {
        const current = merged.get(item.id) || 0;
        merged.set(item.id, current + item.quantity);
      });

      const mergedCart = normalizeCart(
        Array.from(merged, ([id, quantity]) => ({
          id,
          quantity
        }))
      );

      // Save the merged cart to D1 before clearing browser storage.
      const saveResult = await saveCart(mergedCart);

      if (!saveResult.success) {
        throw new Error(saveResult.message);
      }

      clearLocalCart();

      cartReady = true;

      renderCart();
      renderCheckout();
      renderAccount();

    } catch (error) {
      console.error("CART INITIALIZATION ERROR:", error);

      cartReady = false;

      const message = document.getElementById("cart-message");

      if (message) {
        message.textContent =
          "Your cart could not be synchronized. Please refresh the page and try again.";
      }
    }
  }

  function getOrders() {
    return customerOrders;
  }

  // =====================================
  // GENERAL DISPLAY FUNCTIONS
  // =====================================

  function formatPrice(amount) {
    const value = Number(amount);

    return "₦" + (
      Number.isFinite(value) ? value : 0
    ).toLocaleString("en-NG");
  }

  function formatDate(dateValue) {
    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "Date unavailable";
    }

    return date.toLocaleDateString("en-NG", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }

  function calculateSubtotal(cart) {
    return cart.reduce((total, item) => {
      const product = products[item.id];

      if (!product) return total;

      return total + product.price * item.quantity;
    }, 0);
  }

  function updateCartCount() {
    const cartCount = document.getElementById("cart-count");

    if (!cartCount) return;

    const totalItems = getCart().reduce((total, item) => {
      return total + item.quantity;
    }, 0);

    cartCount.textContent = totalItems;
  }

  // =====================================
  // ORDER HISTORY API
  // =====================================

  async function loadOrdersFromAPI() {
    try {
      const response = await fetch("/api/orders", {
        method: "GET",
        headers: {
          Accept: "application/json"
        },
        credentials: "same-origin",
        cache: "no-store"
      });

      if (!response.ok) {
        customerOrders = [];
        renderOrders();
        renderAccount();
        return;
      }

      const data = await response.json();

      customerOrders =
        data &&
        data.success === true &&
        Array.isArray(data.orders)
          ? data.orders
          : [];

    } catch (error) {
      customerOrders = [];
    }

    renderOrders();
    renderAccount();
  }

  // =====================================
  // PRODUCT CATALOGUE
  // =====================================

  async function addToCart(productId) {
    if (!cartReady) {
      const message = document.getElementById("catalogue-message");

      if (message) {
        message.textContent =
          "Your cart is still loading. Please try again.";
      }

      return;
    }

    const product = products[productId];

    if (!product) return;

    const cart = getCart().map(item => ({ ...item }));
    const existingItem = cart.find(item => item.id === productId);

    const stock = Number(product.stock);

    if (
      Number.isFinite(stock) &&
      stock >= 0 &&
      stock === 0
    ) {
      showCatalogueMessage("This product is currently out of stock.");
      return;
    }

    if (
      Number.isFinite(stock) &&
      stock >= 0 &&
      existingItem &&
      existingItem.quantity >= stock
    ) {
      showCatalogueMessage(
        "The available stock limit has been reached."
      );

      return;
    }

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({
        id: productId,
        quantity: 1
      });
    }

    const result = await saveCart(cart);

    if (!result.success) {
      showCatalogueMessage(result.message);
      return;
    }

    updateCartCount();
    renderCart();
    renderCheckout();
    renderAccount();

    showCatalogueMessage(
      `${product.name} has been added to your cart.`
    );
  }

  function showCatalogueMessage(messageText) {
    const message = document.getElementById("catalogue-message");

    if (message) {
      message.textContent = messageText;
    }
  }

  document.querySelectorAll(".catalogue-add-button").forEach(button => {
    button.addEventListener("click", () => {
      addToCart(button.dataset.productId);
    });
  });

  // Catalogue category filters.

  const filterButtons = document.querySelectorAll(".filter-button");
  const catalogueProducts = document.querySelectorAll(".catalogue-product");

  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      const selectedCategory = button.dataset.filter;

      filterButtons.forEach(filter => {
        filter.classList.remove("active");
      });

      button.classList.add("active");

      catalogueProducts.forEach(product => {
        const matches =
          selectedCategory === "all" ||
          product.dataset.category === selectedCategory;

        product.style.display = matches ? "" : "none";
      });

      showCatalogueMessage("");
    });
  });

  // =====================================
  // CART PAGE
  // =====================================

  function renderCart() {
    const container = document.getElementById("cart-items");

    if (!container) return;

    const emptyCart = document.getElementById("empty-cart");
    const itemCount = document.getElementById("cart-item-count");
    const subtotalElement = document.getElementById("cart-subtotal");
    const totalElement = document.getElementById("cart-total");
    const checkoutButton = document.getElementById("checkout-button");

    const cart = getCart();

    const totalQuantity = cart.reduce((total, item) => {
      return total + item.quantity;
    }, 0);

    const subtotal = calculateSubtotal(cart);

    container.innerHTML = "";

    if (itemCount) {
      itemCount.textContent =
        `${totalQuantity} ${totalQuantity === 1 ? "item" : "items"}`;
    }

    if (subtotalElement) {
      subtotalElement.textContent = formatPrice(subtotal);
    }

    if (totalElement) {
      totalElement.textContent = formatPrice(subtotal);
    }

    if (emptyCart) {
      emptyCart.hidden = cart.length > 0;
    }

    container.hidden = cart.length === 0;

    if (checkoutButton) {
      checkoutButton.classList.toggle("disabled", cart.length === 0);

      checkoutButton.setAttribute(
        "aria-disabled",
        cart.length === 0 ? "true" : "false"
      );
    }

    cart.forEach(item => {
      const product = products[item.id];

      if (!product) return;

      const lineTotal = product.price * item.quantity;

      const cartItem = document.createElement("article");
      cartItem.className = "cart-item";

      cartItem.innerHTML = `
        <div class="cart-item-art">
          <span>${product.id}</span>
        </div>

        <div class="cart-item-details">
          <h3>${product.name}</h3>
          <p class="cart-item-category">${product.category}</p>

          <span class="cart-item-price">
            ${formatPrice(product.price)}
          </span>

          <div class="cart-item-controls">
            <div class="quantity-control">
              <button
                type="button"
                data-action="decrease"
                data-id="${product.id}"
                aria-label="Decrease quantity"
              >−</button>

              <span>${item.quantity}</span>

              <button
                type="button"
                data-action="increase"
                data-id="${product.id}"
                aria-label="Increase quantity"
              >+</button>
            </div>

            <button
              type="button"
              class="remove-cart-item"
              data-action="remove"
              data-id="${product.id}"
            >Remove</button>
          </div>
        </div>

        <strong class="cart-item-total">
          ${formatPrice(lineTotal)}
        </strong>
      `;

      container.appendChild(cartItem);
    });

    updateCartCount();
  }

  // Handle cart quantity changes and removal.

  document.addEventListener("click", async event => {
    const button = event.target.closest("[data-action]");

    if (!button) return;

    const action = button.dataset.action;
    const productId = button.dataset.id;

    if (!productId) return;

    if (!["increase", "decrease", "remove"].includes(action)) {
      return;
    }

    if (!cartReady) return;

    const cart = getCart().map(item => ({ ...item }));
    const item = cart.find(entry => entry.id === productId);

    if (!item) return;

    if (action === "increase") {
      const product = products[productId];
      const stock = Number(product && product.stock);

      if (
        Number.isFinite(stock) &&
        stock >= 0 &&
        item.quantity >= stock
      ) {
        const message = document.getElementById("cart-message");

        if (message) {
          message.textContent =
            "The available stock limit has been reached.";
        }

        return;
      }

      item.quantity += 1;
    }

    if (action === "decrease") {
      item.quantity -= 1;
    }

    let updatedCart = cart;

    if (action === "remove" || item.quantity <= 0) {
      updatedCart = cart.filter(entry => entry.id !== productId);
    }

    const result = await saveCart(updatedCart);

    if (!result.success) {
      const message = document.getElementById("cart-message");

      if (message) {
        message.textContent = result.message;
      }

      return;
    }

    const message = document.getElementById("cart-message");

    if (message) message.textContent = "";

    renderCart();
    renderCheckout();
    renderAccount();
  });

  // Prevent checkout when the cart is empty.

  const cartCheckoutButton = document.getElementById("checkout-button");

  if (cartCheckoutButton) {
    cartCheckoutButton.addEventListener("click", event => {
      if (!cartReady || getCart().length === 0) {
        event.preventDefault();
      }
    });
  }

  // =====================================
  // CHECKOUT PAGE
  // =====================================

  function renderCheckout() {
    const summaryContainer = document.getElementById(
      "checkout-summary-items"
    );

    if (!summaryContainer) return;

    const checkoutContent = document.getElementById("checkout-content");
    const checkoutEmpty = document.getElementById("checkout-empty");
    const subtotalElement = document.getElementById("checkout-subtotal");
    const totalElement = document.getElementById("checkout-total");

    const cart = getCart();

    summaryContainer.innerHTML = "";

    if (cart.length === 0) {
      if (checkoutContent) checkoutContent.hidden = true;
      if (checkoutEmpty) checkoutEmpty.hidden = false;
      return;
    }

    if (checkoutContent) checkoutContent.hidden = false;
    if (checkoutEmpty) checkoutEmpty.hidden = true;

    cart.forEach(item => {
      const product = products[item.id];

      if (!product) return;

      const lineTotal = product.price * item.quantity;

      const row = document.createElement("div");
      row.className = "checkout-summary-item";

      const name = document.createElement("div");
      name.className = "checkout-summary-item-name";

      const productName = document.createElement("span");
      productName.textContent = product.name;

      const quantity = document.createElement("small");
      quantity.textContent = `Quantity: ${item.quantity}`;

      name.appendChild(productName);
      name.appendChild(quantity);

      const price = document.createElement("strong");
      price.className = "checkout-summary-item-price";
      price.textContent = formatPrice(lineTotal);

      row.appendChild(name);
      row.appendChild(price);

      summaryContainer.appendChild(row);
    });

    const subtotal = calculateSubtotal(cart);

    if (subtotalElement) {
      subtotalElement.textContent = formatPrice(subtotal);
    }

    if (totalElement) {
      totalElement.textContent = formatPrice(subtotal);
    }
  }

  // Place the order through the server.
  // The server retrieves the cart directly from D1.

  const checkoutForm = document.getElementById("checkout-form");

  if (checkoutForm) {
    checkoutForm.addEventListener("submit", async event => {
      event.preventDefault();

      const message = document.getElementById("checkout-form-message");
      const submitButton = checkoutForm.querySelector(
        'button[type="submit"]'
      );

      if (!cartReady || getCart().length === 0) {
        if (message) {
          message.textContent =
            "Your cart is empty or still loading. Please try again.";
        }

        renderCheckout();
        return;
      }

      if (!isAuthenticated) {
        window.location.href = "/login.html";
        return;
      }

      const address = checkoutForm.elements.address.value.trim();
      const city = checkoutForm.elements.city.value.trim();
      const state = checkoutForm.elements.state.value.trim();

      if (!address || !city || !state) {
        if (message) {
          message.textContent =
            "Please complete all delivery information.";
        }

        return;
      }

      const paymentOption = checkoutForm.querySelector(
        'input[name="paymentMethod"]:checked'
      );

      if (!paymentOption) {
        if (message) {
          message.textContent = "Please select a payment method.";
        }

        return;
      }

      if (submitButton) submitButton.disabled = true;
      if (message) message.textContent = "Placing your order...";

      try {
        const response = await fetch("/api/checkout", {
          method: "POST",
          credentials: "same-origin",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify({
            address,
            city,
            state,
            paymentMethod: paymentOption.value
          })
        });

        if (response.status === 401) {
          window.location.href = "/login.html";
          return;
        }

        const data = await response.json().catch(() => null);

        if (!response.ok || !data || data.success !== true) {
          if (message) {
            message.textContent =
              data && data.message
                ? data.message
                : "Your order could not be placed. Please try again.";
          }

          return;
        }

        // The checkout API has already cleared the D1 cart.
        // Clear the local cart as well in case old guest data remains.
        cartItems = [];
        clearLocalCart();

        if (message) message.textContent = "";

        const checkoutContent = document.getElementById("checkout-content");
        const successPanel = document.getElementById("checkout-success");
        const orderReference = document.getElementById(
          "checkout-order-reference"
        );

        if (checkoutContent) checkoutContent.hidden = true;
        if (successPanel) successPanel.hidden = false;

        if (orderReference) {
          orderReference.textContent = data.order.id;
        }

        updateCartCount();
        renderCart();
        renderAccount();

        await loadOrdersFromAPI();

        if (successPanel) {
          successPanel.scrollIntoView({
            behavior: "smooth",
            block: "center"
          });
        }

      } catch (error) {
        if (message) {
          message.textContent =
            "Your order could not be placed. Please try again.";
        }
      } finally {
        if (submitButton) submitButton.disabled = false;
      }
    });
  }

  // =====================================
  // ORDERS PAGE
  // =====================================

  function renderOrders() {
    const ordersContainer = document.getElementById("orders-list");

    if (!ordersContainer) return;

    const emptyMessage = document.getElementById("orders-empty");
    const ordersCount = document.getElementById("orders-count");

    const orders = getOrders();

    ordersContainer.innerHTML = "";

    if (ordersCount) {
      ordersCount.textContent = orders.length;
    }

    if (orders.length === 0) {
      if (emptyMessage) emptyMessage.hidden = false;

      ordersContainer.hidden = true;
      return;
    }

    if (emptyMessage) emptyMessage.hidden = true;

    ordersContainer.hidden = false;

    orders.forEach(order => {
      const card = document.createElement("article");
      card.className = "order-card";

      const header = document.createElement("div");
      header.className = "order-card-header";

      const referenceGroup = document.createElement("div");

      const referenceLabel = document.createElement("p");
      referenceLabel.className = "order-reference-label";
      referenceLabel.textContent = "Order reference";

      const reference = document.createElement("strong");
      reference.className = "order-reference-value";
      reference.textContent = order.id || "Reference unavailable";

      referenceGroup.appendChild(referenceLabel);
      referenceGroup.appendChild(reference);

      const status = document.createElement("span");
      status.className = "order-status";
      status.textContent = order.status || "Pending";

      header.appendChild(referenceGroup);
      header.appendChild(status);

      const information = document.createElement("div");
      information.className = "order-information";

      const orderDate = document.createElement("div");
      orderDate.className = "order-information-item";

      const dateLabel = document.createElement("span");
      dateLabel.textContent = "Order date";

      const dateValue = document.createElement("strong");
      dateValue.textContent = formatDate(order.placedAt);

      orderDate.appendChild(dateLabel);
      orderDate.appendChild(dateValue);

      const orderTotal = document.createElement("div");
      orderTotal.className = "order-information-item";

      const totalLabel = document.createElement("span");
      totalLabel.textContent = "Order total";

      const totalValue = document.createElement("strong");
      totalValue.textContent = formatPrice(order.total);

      orderTotal.appendChild(totalLabel);
      orderTotal.appendChild(totalValue);

      const orderQuantity = document.createElement("div");
      orderQuantity.className = "order-information-item";

      const quantityLabel = document.createElement("span");
      quantityLabel.textContent = "Items";

      const quantityValue = document.createElement("strong");

      const quantity = Array.isArray(order.items)
        ? order.items.reduce((total, item) => {
            return total + (Number(item.quantity) || 0);
          }, 0)
        : 0;

      quantityValue.textContent = quantity;

      orderQuantity.appendChild(quantityLabel);
      orderQuantity.appendChild(quantityValue);

      information.appendChild(orderDate);
      information.appendChild(orderTotal);
      information.appendChild(orderQuantity);

      const details = document.createElement("details");
      details.className = "order-card-details";

      const summary = document.createElement("summary");
      summary.textContent = "View order details";

      details.appendChild(summary);

      const itemList = document.createElement("div");
      itemList.className = "order-products-list";

      if (Array.isArray(order.items)) {
        order.items.forEach(item => {
          const row = document.createElement("div");
          row.className = "order-product-row";

          const name = document.createElement("div");
          name.className = "order-product-name";

          const productName = document.createElement("span");
          productName.textContent = item.name || item.id || "Product";

          const productQuantity = document.createElement("small");
          productQuantity.textContent =
            `Quantity: ${Number(item.quantity) || 0}`;

          name.appendChild(productName);
          name.appendChild(productQuantity);

          const price = document.createElement("strong");
          price.className = "order-product-price";
          price.textContent = formatPrice(
            (Number(item.price) || 0) *
            (Number(item.quantity) || 0)
          );

          row.appendChild(name);
          row.appendChild(price);

          itemList.appendChild(row);
        });
      }

      const paymentInfo = document.createElement("p");
      paymentInfo.className = "order-payment-info";
      paymentInfo.textContent =
        "Payment: " + (order.paymentStatus || "Not specified");

      itemList.appendChild(paymentInfo);
      details.appendChild(itemList);

      card.appendChild(header);
      card.appendChild(information);
      card.appendChild(details);

      ordersContainer.appendChild(card);
    });
  }

  // =====================================
  // MY ACCOUNT DASHBOARD
  // =====================================

  function renderAccount() {
    const accountPage = document.getElementById("account-recent-orders");

    if (!accountPage) return;

    const orders = getOrders();
    const cart = getCart();

    const greeting = document.getElementById("account-greeting");
    const description = document.getElementById("account-description");

    const orderCount = document.getElementById("account-order-count");
    const cartCount = document.getElementById("account-cart-count");
    const totalSpent = document.getElementById("account-total-spent");

    const nameElement = document.getElementById("account-name");
    const emailElement = document.getElementById("account-email");
    const addressElement = document.getElementById("account-address");

    const profileNote = document.getElementById("account-profile-note");
    const emptyOrders = document.getElementById("account-orders-empty");

    const totalCartItems = cart.reduce((total, item) => {
      return total + item.quantity;
    }, 0);

    const totalOrderValue = orders.reduce((total, order) => {
      const amount = Number(order.total);
      return total + (Number.isFinite(amount) ? amount : 0);
    }, 0);

    if (orderCount) orderCount.textContent = orders.length;

    if (cartCount) cartCount.textContent = totalCartItems;

    if (totalSpent) {
      totalSpent.textContent = formatPrice(totalOrderValue);
    }

    if (greeting) {
      greeting.textContent = "Welcome to Probe Shop";
    }

    if (description) {
      description.textContent =
        "Here is an overview of your shopping activity.";
    }

    if (nameElement && !nameElement.textContent.trim()) {
      nameElement.textContent = "Not available";
    }

    if (emailElement && !emailElement.textContent.trim()) {
      emailElement.textContent = "Not available";
    }

    if (addressElement && !addressElement.textContent.trim()) {
      addressElement.textContent = "Not available";
    }

    if (profileNote) {
      profileNote.textContent =
        "Your account information is managed through your signed-in session.";
    }

    accountPage.innerHTML = "";

    if (orders.length === 0) {
      if (emptyOrders) emptyOrders.hidden = false;
      return;
    }

    if (emptyOrders) emptyOrders.hidden = true;

    orders.slice(0, 3).forEach(order => {
      const card = document.createElement("article");
      card.className = "account-recent-order";

      const top = document.createElement("div");
      top.className = "account-recent-order-top";

      const referenceGroup = document.createElement("div");

      const reference = document.createElement("p");
      reference.className = "account-recent-order-reference";
      reference.textContent = order.id || "Order reference unavailable";

      const date = document.createElement("p");
      date.className = "account-recent-order-date";
      date.textContent = formatDate(order.placedAt);

      referenceGroup.appendChild(reference);
      referenceGroup.appendChild(date);

      const total = document.createElement("strong");
      total.className = "account-recent-order-total";
      total.textContent = formatPrice(order.total);

      top.appendChild(referenceGroup);
      top.appendChild(total);

      const bottom = document.createElement("div");
      bottom.className = "account-recent-order-bottom";

      const itemCount = Array.isArray(order.items)
        ? order.items.reduce((sum, item) => {
            return sum + (Number(item.quantity) || 0);
          }, 0)
        : 0;

      const itemText = document.createElement("span");
      itemText.className = "account-recent-order-items";
      itemText.textContent =
        `${itemCount} ${itemCount === 1 ? "item" : "items"}`;

      const status = document.createElement("span");
      status.className = "account-recent-order-status";
      status.textContent = order.status || "Pending";

      bottom.appendChild(itemText);
      bottom.appendChild(status);

      card.appendChild(top);
      card.appendChild(bottom);

      accountPage.appendChild(card);
    });
  }

  // =====================================
  // UPDATE CATALOGUE FROM D1
  // =====================================

  function updateCatalogueFromProducts() {
    const catalogueCards = document.querySelectorAll(".catalogue-product");

    catalogueCards.forEach(card => {
      const addButton = card.querySelector(".catalogue-add-button");

      if (!addButton) return;

      const product = products[addButton.dataset.productId];

      if (!product) {
        card.hidden = true;
        return;
      }

      card.hidden = false;
      card.dataset.category = product.category || "";

      const categoryElement = card.querySelector(".product-category");
      const nameElement = card.querySelector("h3");
      const descriptionElement = card.querySelector(
        ".catalogue-product-info p"
      );
      const priceElement = card.querySelector(".product-bottom strong");

      if (categoryElement) {
        categoryElement.textContent = product.category || "";
      }

      if (nameElement) {
        nameElement.textContent = product.name || "Product";
      }

      if (descriptionElement && product.description) {
        descriptionElement.textContent = product.description;
      }

      if (priceElement) {
        priceElement.textContent = formatPrice(product.price);
      }

      if (!addButton.dataset.originalLabel) {
        addButton.dataset.originalLabel =
          addButton.textContent.trim() || "Add to Cart";
      }

      const outOfStock =
        Number.isFinite(Number(product.stock)) &&
        Number(product.stock) <= 0;

      addButton.disabled = outOfStock;
      addButton.textContent = outOfStock
        ? "Out of Stock"
        : addButton.dataset.originalLabel;
    });

    const totalElement = document.querySelector(".catalogue-total");

    if (totalElement) {
      const count = Object.keys(products).length;

      totalElement.textContent =
        `${count} ${count === 1 ? "product" : "products"}`;
    }
  }

  async function loadProductsFromAPI() {
    try {
      const response = await fetch("/api/products", {
        method: "GET",
        headers: {
          Accept: "application/json"
        },
        cache: "no-store"
      });

      if (!response.ok) {
        throw new Error("The product API request failed.");
      }

      const data = await response.json();

      if (
        !data ||
        data.success !== true ||
        !Array.isArray(data.products) ||
        data.products.length === 0
      ) {
        throw new Error("The product API returned an invalid response.");
      }

      const databaseProducts = {};

      data.products.forEach(item => {
        const id = String(item.id || "").trim();
        const name = String(item.name || "").trim();
        const category = String(item.category || "").trim();
        const price = Number(item.price);
        const stock = Number(item.stock);

        if (
          !id ||
          !name ||
          !category ||
          !Number.isFinite(price) ||
          price < 0 ||
          !Number.isFinite(stock) ||
          stock < 0
        ) {
          return;
        }

        databaseProducts[id] = {
          id,
          name,
          description: String(item.description || ""),
          category,
          price,
          stock,
          image: item.image || null
        };
      });

      if (Object.keys(databaseProducts).length === 0) {
        throw new Error("No valid products were returned by the API.");
      }

      products = databaseProducts;

      updateCatalogueFromProducts();

      // Re-normalize the cart using current database stock values.
      if (cartReady) {
        const normalizedCart = normalizeCart(getCart());

        if (
          JSON.stringify(normalizedCart) !== JSON.stringify(getCart())
        ) {
          const result = await saveCart(normalizedCart);

          if (!result.success) {
            console.error("CART STOCK UPDATE ERROR:", result.message);
          }
        }
      }

      renderCart();
      renderCheckout();
      renderOrders();
      renderAccount();

      const catalogueMessage =
        document.getElementById("catalogue-message");

      if (catalogueMessage) {
        catalogueMessage.textContent = "";
      }

    } catch (error) {
      // Keep the built-in product information available if the API
      // cannot be reached, such as when viewing the GitHub Pages copy.

      updateCatalogueFromProducts();

      const catalogueMessage =
        document.getElementById("catalogue-message");

      if (catalogueMessage) {
        catalogueMessage.textContent =
          "The live catalogue is unavailable. Showing the saved product information.";
      }
    }
  }

  // =====================================
  // Expose the shared cart flow to the product-detail page so signed-in
  // customers save additions to D1 rather than browser storage.
  window.ProbeShopCart = {
    addItem: async (productId, quantity) => {
      await cartInitialization;

      if (!cartReady) {
        return {
          success: false,
          message: "Your cart is not ready yet. Please refresh and try again."
        };
      }

      const product = products[productId];
      const requestedQuantity = Number(quantity);
      const stock = Number(product && product.stock);

      if (!product || !Number.isInteger(requestedQuantity) || requestedQuantity < 1) {
        return { success: false, message: "Choose a valid quantity." };
      }

      if (!Number.isFinite(stock) || stock <= 0) {
        return { success: false, message: "This product is currently out of stock." };
      }

      const cart = getCart().map(item => ({ ...item }));
      const existingItem = cart.find(item => item.id === productId);
      const alreadyInCart = existingItem ? existingItem.quantity : 0;

      if (alreadyInCart + requestedQuantity > stock) {
        return {
          success: false,
          message: `Only ${stock} item(s) are currently in stock.`
        };
      }

      if (existingItem) {
        existingItem.quantity += requestedQuantity;
      } else {
        cart.push({ id: productId, quantity: requestedQuantity });
      }

      const result = await saveCart(cart);
      if (!result.success) return result;

      updateCartCount();
      renderCart();
      renderCheckout();
      renderAccount();

      return {
        success: true,
        message: `${product.name} added to your cart.`
      };
    }
  };

  // INITIAL PAGE UPDATES
  // =====================================

  updateCartCount();
  renderCart();
  renderCheckout();
  renderOrders();
  renderAccount();

  // Load the catalogue before merging carts so stock limits are known.
  cartInitialization = loadProductsFromAPI().then(async () => {
    await initializeCart();
  });

  loadOrdersFromAPI();

});
