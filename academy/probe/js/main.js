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


  function getOrders() {
    const storedOrders = getStoredData("probeShopOrders");
    return Array.isArray(storedOrders) ? storedOrders : [];
  }


  function formatPrice(amount) {
    const value = Number(amount);
    return "₦" + (Number.isFinite(value) ? value : 0)
      .toLocaleString("en-NG");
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

    if (
      Number.isFinite(Number(product.stock)) &&
      Number(product.stock) >= 0 &&
      existingItem &&
      existingItem.quantity >= Number(product.stock)
    ) {
      const message = document.getElementById("catalogue-message");
      if (message) {
        message.textContent = "The available stock limit has been reached.";
      }
      return;
    }

    if (
      Number.isFinite(Number(product.stock)) &&
      Number(product.stock) === 0
    ) {
      const message = document.getElementById("catalogue-message");
      if (message) {
        message.textContent = "This product is currently out of stock.";
      }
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
    renderAccount();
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


  // Place the order through the server.

  const checkoutForm = document.getElementById("checkout-form");

  if (checkoutForm) {
    checkoutForm.addEventListener("submit", async event => {
      event.preventDefault();

      const message = document.getElementById("checkout-form-message");
      const submitButton = checkoutForm.querySelector(
        'button[type="submit"]'
      );
      const cart = getCart();

      if (cart.length === 0) {
        if (message) {
          message.textContent =
            "Your cart is empty. Add products before checking out.";
        }

        renderCheckout();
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
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: cart.map(item => ({
              id: item.id,
              quantity: item.quantity
            })),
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

        saveCart([]);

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
        renderAccount();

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
    const phoneElement = document.getElementById("account-phone");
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

    const latestOrder = orders[0];
    const customer = latestOrder && latestOrder.customer
      ? latestOrder.customer
      : null;

    if (customer) {
      const firstName = String(customer.fullName || "")
        .trim()
        .split(/\s+/)[0];

      if (greeting) {
        greeting.textContent = firstName
          ? `Welcome back, ${firstName}`
          : "Welcome to Probe Shop";
      }

      if (description) {
        description.textContent =
          "Here is an overview of your shopping activity.";
      }

      if (nameElement) {
        nameElement.textContent = customer.fullName || "Not available";
      }

      if (emailElement) {
        emailElement.textContent = customer.email || "Not available";
      }

      if (phoneElement) {
        phoneElement.textContent = customer.phone || "Not available";
      }

      const addressParts = [
        customer.address,
        customer.city,
        customer.state
      ].filter(Boolean);

      if (addressElement) {
        addressElement.textContent = addressParts.length
          ? addressParts.join(", ")
          : "Not available";
      }

      if (profileNote) {
        profileNote.textContent =
          "Customer information is displayed using your most recent demonstration order.";
      }

    } else {
      if (greeting) {
        greeting.textContent = "Welcome to Probe Shop";
      }

      if (description) {
        description.textContent =
          "Place your first order to see your shopping activity here.";
      }

      if (nameElement) nameElement.textContent = "Not available";
      if (emailElement) emailElement.textContent = "Not available";
      if (phoneElement) phoneElement.textContent = "Not available";
      if (addressElement) addressElement.textContent = "Not available";

      if (profileNote) {
        profileNote.textContent =
          "Your customer details will appear here after you place a demonstration order.";
      }
    }


    // Display recent orders.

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
  // LOAD PRODUCTS FROM THE D1 DATABASE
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
  // INITIAL PAGE UPDATES
  // =====================================

  updateCartCount();
  renderCart();
  renderCheckout();
  renderOrders();
  renderAccount();

  loadProductsFromAPI();

});
