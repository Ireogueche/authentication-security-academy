
document.addEventListener("DOMContentLoaded", () => {
  const cartCount = document.getElementById("cart-count");
  const catalogueMessage = document.getElementById("catalogue-message");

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

  function getCart() {
    try {
      const storedCart = JSON.parse(localStorage.getItem("probeShopCart"));
      return Array.isArray(storedCart) ? storedCart : [];
    } catch (error) {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem("probeShopCart", JSON.stringify(cart));
  }

  function updateCartCount() {
    if (!cartCount) return;

    const totalItems = getCart().reduce((total, item) => {
      return total + (Number(item.quantity) || 0);
    }, 0);

    cartCount.textContent = totalItems;
  }

  function formatPrice(amount) {
    return "₦" + Number(amount).toLocaleString("en-NG");
  }

  // Catalogue: add products to cart.
  function addToCart(productId) {
    const product = products[productId];

    if (!product) return;

    const cart = getCart();
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
      existingItem.quantity = (Number(existingItem.quantity) || 0) + 1;
    } else {
      cart.push({
        ...product,
        quantity: 1
      });
    }

    saveCart(cart);
    updateCartCount();

    if (catalogueMessage) {
      catalogueMessage.textContent =
        `${product.name} has been added to your cart.`;
    }
  }

  document.querySelectorAll(".catalogue-add-button").forEach(button => {
    button.addEventListener("click", () => {
      addToCart(button.dataset.productId);
    });
  });

  // Catalogue: filter products.
  const filterButtons = document.querySelectorAll(".filter-button");
  const catalogueProducts = document.querySelectorAll(".catalogue-product");

  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      const selectedCategory = button.dataset.filter;

      filterButtons.forEach(filter => filter.classList.remove("active"));
      button.classList.add("active");

      catalogueProducts.forEach(product => {
        const matches =
          selectedCategory === "all" ||
          product.dataset.category === selectedCategory;

        product.style.display = matches ? "" : "none";
      });

      if (catalogueMessage) catalogueMessage.textContent = "";
    });
  });

  // Cart: render the selected products.
  function renderCart() {
    const cartItemsContainer = document.getElementById("cart-items");

    if (!cartItemsContainer) return;

    const emptyCart = document.getElementById("empty-cart");
    const itemCount = document.getElementById("cart-item-count");
    const subtotalElement = document.getElementById("cart-subtotal");
    const totalElement = document.getElementById("cart-total");
    const checkoutButton = document.getElementById("checkout-button");

    const cart = getCart();

    cartItemsContainer.innerHTML = "";

    const totalQuantity = cart.reduce((total, item) => {
      return total + (Number(item.quantity) || 0);
    }, 0);

    const subtotal = cart.reduce((total, item) => {
      const price = Number(item.price) || 0;
      const quantity = Number(item.quantity) || 0;
      return total + price * quantity;
    }, 0);

    itemCount.textContent =
      `${totalQuantity} ${totalQuantity === 1 ? "item" : "items"}`;

    subtotalElement.textContent = formatPrice(subtotal);
    totalElement.textContent = formatPrice(subtotal);

    emptyCart.hidden = cart.length > 0;
    cartItemsContainer.hidden = cart.length === 0;

    checkoutButton.classList.toggle("disabled", cart.length === 0);
    checkoutButton.setAttribute(
      "aria-disabled",
      cart.length === 0 ? "true" : "false"
    );

    cart.forEach(item => {
      const product = products[item.id];

      if (!product) return;

      const quantity = Math.max(1, Number(item.quantity) || 1);
      const lineTotal = product.price * quantity;

      const cartItem = document.createElement("article");
      cartItem.className = "cart-item";

      cartItem.innerHTML = `
        <div class="cart-item-art">
          <span>${product.id}</span>
        </div>

        <div class="cart-item-details">
          <h3>${product.name}</h3>
          <p class="cart-item-category">${product.category}</p>
          <span class="cart-item-price">${formatPrice(product.price)}</span>

          <div class="cart-item-controls">
            <div class="quantity-control">
              <button type="button" data-action="decrease"
                data-id="${product.id}" aria-label="Decrease quantity">−</button>
              <span>${quantity}</span>
              <button type="button" data-action="increase"
                data-id="${product.id}" aria-label="Increase quantity">+</button>
            </div>

            <button type="button" class="remove-cart-item"
              data-action="remove" data-id="${product.id}">
              Remove
            </button>
          </div>
        </div>

        <strong class="cart-item-total">${formatPrice(lineTotal)}</strong>
      `;

      cartItemsContainer.appendChild(cartItem);
    });

    updateCartCount();
  }

  // Cart: change quantities and remove products.
  document.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");

    if (!button) return;

    const action = button.dataset.action;
    const productId = button.dataset.id;

    if (!productId) return;

    let cart = getCart();
    const item = cart.find(entry => entry.id === productId);

    if (!item) return;

    if (action === "increase") {
      item.quantity = (Number(item.quantity) || 0) + 1;
    }

    if (action === "decrease") {
      item.quantity = (Number(item.quantity) || 0) - 1;

      if (item.quantity <= 0) {
        cart = cart.filter(entry => entry.id !== productId);
      }
    }

    if (action === "remove") {
      cart = cart.filter(entry => entry.id !== productId);
    }

    saveCart(cart);
    renderCart();
  });

  // Prevent checkout when the cart is empty.
  const checkoutButton = document.getElementById("checkout-button");

  if (checkoutButton) {
    checkoutButton.addEventListener("click", event => {
      if (getCart().length === 0) {
        event.preventDefault();
      }
    });
  }

  updateCartCount();
  renderCart();
});
