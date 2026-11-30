
document.addEventListener("DOMContentLoaded", () => {
  const cartCount = document.getElementById("cart-count");
  const catalogueMessage = document.getElementById("catalogue-message");

  // Product information used by the catalogue.
  const products = {
    P001: { id: "P001", name: "Wireless Headphones", price: 35000 },
    P002: { id: "P002", name: "Smart Watch", price: 48000 },
    P003: { id: "P003", name: "Everyday Backpack", price: 22500 },
    P004: { id: "P004", name: "Desk Lamp", price: 18000 },
    P005: { id: "P005", name: "Classic T-Shirt", price: 12000 },
    P006: { id: "P006", name: "Portable Speaker", price: 27500 }
  };

  // Read the shopping cart safely.
  function getCart() {
    try {
      const storedCart = JSON.parse(localStorage.getItem("probeShopCart"));
      return Array.isArray(storedCart) ? storedCart : [];
    } catch (error) {
      return [];
    }
  }

  // Save the shopping cart.
  function saveCart(cart) {
    localStorage.setItem("probeShopCart", JSON.stringify(cart));
  }

  // Update the number displayed beside Cart.
  function updateCartCount() {
    if (!cartCount) return;

    const cart = getCart();

    const totalItems = cart.reduce((total, item) => {
      return total + (Number(item.quantity) || 0);
    }, 0);

    cartCount.textContent = totalItems;
  }

  // Add a selected product to the shopping cart.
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
      catalogueMessage.textContent = `${product.name} has been added to your cart.`;
    }
  }

  // Connect all Add to Cart buttons.
  document.querySelectorAll(".catalogue-add-button").forEach(button => {
    button.addEventListener("click", () => {
      addToCart(button.dataset.productId);
    });
  });

  // Filter products by category.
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
        const productCategory = product.dataset.category;

        const shouldDisplay =
          selectedCategory === "all" ||
          selectedCategory === productCategory;

        product.style.display = shouldDisplay ? "" : "none";
      });

      if (catalogueMessage) {
        catalogueMessage.textContent = "";
      }
    });
  });

  // Display the current cart count whenever a page loads.
  updateCartCount();
});
