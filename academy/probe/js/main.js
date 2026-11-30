
document.addEventListener("DOMContentLoaded", () => {

  // =====================================
  // PRODUCT INFORMATION
  // =====================================

  const products = {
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


  // =====================================
  // SHARED STORAGE FUNCTIONS
  // =====================================

  function getStoredData(key, fallback = []) {
    try {
      const data = JSON.parse(localStorage.getItem(key));
      return data === null ? fallback : data;
    } catch (error) {
      return fallback;
    }
  }


  function getCart() {
    const storedCart = getStoredData("probeShopCart");

    if (!Array.isArray(storedCart)) return [];

    return storedCart
      .filter(item => {
        return item &&
          products[item.id] &&
          Number.isFinite(Number(item.quantity)) &&
          Number(item.quantity) > 0;
      })
      .map(item => ({
        id: item.id,
        quantity: Math.floor(Number(item.quantity))
      }))
      .filter(item => item.quantity > 0);
  }


  function saveCart(cart) {
    try {
      localStorage.setItem(
        "probeShopCart",
        JSON.stringify(cart)
      );
      return true;
    } catch (error) {
      return false;
    }
  }


  function formatPrice(amount) {
    return "₦" + Number(amount).toLocaleString("en-NG");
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
  // PRODUCT CATALOGUE
  // =====================================

  function addToCart(productId) {
    const product = products[productId];

    if (!product) return;

    const cart = getCart();
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({
        id: productId,
        quantity: 1
      });
    }

    if (!saveCart(cart)) {
      const message = document.getElementById("catalogue-message");

      if (message) {
        message.textContent =
          "Unable to update your cart. Please try again.";
      }

      return;
    }

    updateCartCount();

    const message = document.getElementById("catalogue-message");

    if (message) {
      message.textContent =
        `${product.name} has been added to your cart.`;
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

      const message = document.getElementById("catalogue-message");

      if (message) message.textContent = "";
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

  document.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");

    if (!button) return;

    const action = button.dataset.action;
    const productId = button.dataset.id;

    if (!productId) return;

    if (!["increase", "decrease", "remove"].includes(action)) {
      return;
    }

    const cart = getCart();
    const item = cart.find(entry => entry.id === productId);

    if (!item) return;

    if (action === "increase") {
      item.quantity += 1;
    }

    if (action === "decrease") {
      item.quantity -= 1;
    }

    let updatedCart = cart;

    if (action === "remove" || item.quantity <= 0) {
      updatedCart = cart.filter(entry => entry.id !== productId);
    }

    if (!saveCart(updatedCart)) return;

    renderCart();
    renderCheckout();
  });


  // Prevent checkout when the cart is empty.

  const cartCheckoutButton = document.getElementById("checkout-button");

  if (cartCheckoutButton) {
    cartCheckoutButton.addEventListener("click", event => {
      if (getCart().length === 0) {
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


  // Record a demonstration order.

  const checkoutForm = document.getElementById("checkout-form");

  if (checkoutForm) {
    checkoutForm.addEventListener("submit", event => {
      event.preventDefault();

      const message = document.getElementById("checkout-form-message");
      const cart = getCart();

      if (cart.length === 0) {
        if (message) {
          message.textContent =
            "Your cart is empty. Add products before checking out.";
        }

        renderCheckout();
        return;
      }

      const fullName = checkoutForm.elements.fullName.value.trim();
      const email = checkoutForm.elements.email.value.trim();
      const phone = checkoutForm.elements.phone.value.trim();
      const address = checkoutForm.elements.address.value.trim();
      const city = checkoutForm.elements.city.value.trim();
      const state = checkoutForm.elements.state.value.trim();

      if (!fullName || !email || !phone || !address || !city || !state) {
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

      const subtotal = calculateSubtotal(cart);

      const order = {
        id: "PS-" + Date.now(),
        placedAt: new Date().toISOString(),

        customer: {
          fullName,
          email,
          phone,
          address,
          city,
          state
        },

        items: cart.map(item => ({
          id: item.id,
          name: products[item.id].name,
          price: products[item.id].price,
          quantity: item.quantity
        })),

        subtotal,
        total: subtotal,

        paymentMethod: paymentOption.value,

        paymentStatus: paymentOption.value === "test_payment"
          ? "Simulation only - no real payment"
          : "Cash on delivery - demonstration",

        status: "Pending"
      };

      try {
        const savedOrders = getStoredData("probeShopOrders");

        const orders = Array.isArray(savedOrders) ? savedOrders : [];

        orders.unshift(order);

        localStorage.setItem(
          "probeShopOrders",
          JSON.stringify(orders)
        );

        localStorage.setItem("probeShopCart", JSON.stringify([]));

      } catch (error) {
        if (message) {
          message.textContent =
            "Your order could not be saved. Please try again.";
        }

        return;
      }

      const checkoutContent = document.getElementById("checkout-content");
      const successPanel = document.getElementById("checkout-success");
      const orderReference = document.getElementById(
        "checkout-order-reference"
      );

      if (checkoutContent) checkoutContent.hidden = true;

      if (successPanel) successPanel.hidden = false;

      if (orderReference) {
        orderReference.textContent = order.id;
      }

      updateCartCount();

      if (successPanel) {
        successPanel.scrollIntoView({
          behavior: "smooth",
          block: "center"
        });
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

    const storedOrders = getStoredData("probeShopOrders");
    const orders = Array.isArray(storedOrders) ? storedOrders : [];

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

      const heading = document.createElement("div");
      heading.className = "order-information";

      const orderDetails = document.createElement("div");

      const orderTitle = document.createElement("h3");
      orderTitle.textContent = "Order " + (order.id || "Reference unavailable");

      const orderDate = document.createElement("p");
      orderDate.textContent = formatDate(order.placedAt);

      orderDetails.appendChild(orderTitle);
      orderDetails.appendChild(orderDate);

      const status = document.createElement("span");
      status.className = "order-status";
      status.textContent = order.status || "Pending";

      heading.appendChild(orderDetails);
      heading.appendChild(status);

      const summary = document.createElement("div");
      summary.className = "order-card-details";

      const itemCount = Array.isArray(order.items)
        ? order.items.reduce((total, item) => {
            return total + (Number(item.quantity) || 0);
          }, 0)
        : 0;

      const itemSummary = document.createElement("p");
      itemSummary.textContent =
        `${itemCount} ${itemCount === 1 ? "item" : "items"}`;

      const total = document.createElement("strong");
      total.textContent = formatPrice(order.total || 0);

      summary.appendChild(itemSummary);
      summary.appendChild(total);

      const details = document.createElement("details");
      details.className = "order-item-details";

      const detailsSummary = document.createElement("summary");
      detailsSummary.textContent = "View order details";

      details.appendChild(detailsSummary);

      const itemList = document.createElement("div");

      if (Array.isArray(order.items)) {
        order.items.forEach(item => {
          const itemRow = document.createElement("p");

          const itemName = item.name || item.id || "Product";
          const quantity = Number(item.quantity) || 0;
          const price = Number(item.price) || 0;

          itemRow.textContent =
            `${itemName} × ${quantity} — ${formatPrice(price * quantity)}`;

          itemList.appendChild(itemRow);
        });
      }

      const payment = document.createElement("p");
      payment.textContent =
        "Payment: " + (order.paymentStatus || "Not specified");

      itemList.appendChild(payment);
      details.appendChild(itemList);

      card.appendChild(heading);
      card.appendChild(summary);
      card.appendChild(details);

      ordersContainer.appendChild(card);
    });
  }


  // =====================================
  // INITIAL PAGE UPDATES
  // =====================================

  updateCartCount();
  renderCart();
  renderCheckout();
  renderOrders();

});
