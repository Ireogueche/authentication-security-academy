document.addEventListener("DOMContentLoaded", () => {
  const grid = document.querySelector(".catalogue-grid");
  const message = document.getElementById("catalogue-message");
  const count = document.querySelector(".catalogue-total");

  if (!grid) return;

  const categoryIcons = {
    "Electronics": "💻",
    "Accessories": "🎒",
    "Home & Living": "🏠",
    "Fashion": "👕"
  };

  function formatPrice(amount) {
    return "₦" + Number(amount || 0).toLocaleString("en-NG");
  }

  function showMessage(value) {
    if (message) message.textContent = value;
  }

  function createProductCard(product) {
    const card = document.createElement("article");
    card.className = "catalogue-product catalogue-product-dynamic";
    card.dataset.category = product.category;

    const art = document.createElement("div");
    art.className = "catalogue-art";
    art.setAttribute("aria-hidden", "true");
    art.textContent = categoryIcons[product.category] || "🛍️";

    const info = document.createElement("div");
    info.className = "catalogue-product-info";

    const category = document.createElement("span");
    category.className = "product-category";
    category.textContent = product.category;

    const name = document.createElement("h3");
    name.textContent = product.name;

    const description = document.createElement("p");
    description.textContent = product.description || "Product details are available on the product page.";

    const bottom = document.createElement("div");
    bottom.className = "product-bottom";

    const price = document.createElement("strong");
    price.textContent = formatPrice(product.price);

    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.className = "catalogue-add-button";
    addButton.dataset.productId = product.id;
    addButton.textContent = Number(product.stock) > 0 ? "Add to cart" : "Out of Stock";
    addButton.disabled = Number(product.stock) <= 0;

    addButton.addEventListener("click", async () => {
      if (!window.ProbeShopCart || typeof window.ProbeShopCart.addItem !== "function") {
        showMessage("The cart service is unavailable. Please refresh and try again.");
        return;
      }

      addButton.disabled = true;
      addButton.textContent = "Adding...";

      try {
        const result = await window.ProbeShopCart.addItem(product.id, 1);
        showMessage(result.message || "Your cart could not be updated.");
      } catch {
        showMessage("Your cart could not be updated. Please try again.");
      } finally {
        const outOfStock = Number(product.stock) <= 0;
        addButton.disabled = outOfStock;
        addButton.textContent = outOfStock ? "Out of Stock" : "Add to cart";
      }
    });

    const details = document.createElement("a");
    details.className = "product-link";
    details.href = "product.html?id=" + encodeURIComponent(product.id);
    details.textContent = "View details →";

    bottom.append(price, addButton);
    info.append(category, name, description, bottom, details);
    card.append(art, info);
    return card;
  }

  function applyFilter(selectedCategory) {
    grid.querySelectorAll(".catalogue-product").forEach(card => {
      const matches = selectedCategory === "all" ||
        card.dataset.category === selectedCategory;
      card.hidden = !matches;
      card.style.display = matches ? "" : "none";
    });
  }

  document.querySelectorAll(".filter-button").forEach(button => {
    button.addEventListener("click", () => {
      applyFilter(button.dataset.filter || "all");
    });
  });

  async function addDatabaseProducts() {
    try {
      const response = await fetch("/api/products", {
        headers: { Accept: "application/json" },
        cache: "no-store"
      });

      if (!response.ok) throw new Error("Catalogue request failed.");

      const data = await response.json();
      if (!data || data.success !== true || !Array.isArray(data.products)) {
        throw new Error("Unexpected catalogue response.");
      }

      const existingIds = new Set(
        Array.from(grid.querySelectorAll(".catalogue-add-button"))
          .map(button => button.dataset.productId)
      );

      data.products.forEach(item => {
        const product = {
          id: String(item.id || "").trim(),
          name: String(item.name || "").trim(),
          description: String(item.description || "").trim(),
          category: String(item.category || "").trim(),
          price: Number(item.price),
          stock: Number(item.stock)
        };

        if (
          !product.id ||
          !product.name ||
          !product.category ||
          !Number.isFinite(product.price) ||
          !Number.isFinite(product.stock) ||
          existingIds.has(product.id)
        ) return;

        grid.appendChild(createProductCard(product));
        existingIds.add(product.id);
      });

      grid.querySelectorAll(".catalogue-product").forEach(card => {
        const addButton = card.querySelector(".catalogue-add-button");
        if (!addButton || card.querySelector(".product-link")) return;

        const details = document.createElement("a");
        details.className = "product-link";
        details.href = "product.html?id=" + encodeURIComponent(addButton.dataset.productId);
        details.textContent = "View details →";
        const info = card.querySelector(".catalogue-product-info");
        if (info) info.appendChild(details);
      });

      if (count) {
        count.textContent = data.products.length +
          (data.products.length === 1 ? " product" : " products");
      }

      const activeFilter = document.querySelector(".filter-button.active");
      if (activeFilter) applyFilter(activeFilter.dataset.filter || "all");
    } catch {
      // The existing catalogue remains usable if the API is temporarily unavailable.
    }
  }

  addDatabaseProducts();
});
