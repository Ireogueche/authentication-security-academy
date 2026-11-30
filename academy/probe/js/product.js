
document.addEventListener("DOMContentLoaded", () => {
  // Product information used by the product-detail page.
  // Prices and IDs match the existing Probe Shop product records.

  const products = {
    P001: {
      name: "Wireless Headphones",
      price: 35000,
      category: "Electronics",
      description:
        "Enjoy your favourite audio with a comfortable pair of wireless headphones. A practical choice for listening at home, at work or while travelling.",
      features: [
        "Comfortable over-ear design",
        "Wireless listening experience",
        "Suitable for everyday audio use"
      ],
      art: `
        <svg viewBox="0 0 240 200" role="img"
          aria-label="Illustration of wireless headphones">
          <path d="M55 112V91a65 65 0 0 1 130 0v21"
            fill="none" stroke="#142b49" stroke-width="15"
            stroke-linecap="round"/>
          <rect x="42" y="100" width="40" height="68"
            rx="15" fill="#2563a6"/>
          <rect x="158" y="100" width="40" height="68"
            rx="15" fill="#2563a6"/>
          <rect x="52" y="110" width="20" height="48"
            rx="9" fill="#8eb4dc"/>
          <rect x="168" y="110" width="20" height="48"
            rx="9" fill="#8eb4dc"/>
          <path d="M82 142c7 13 18 19 38 19s31-6 38-19"
            fill="none" stroke="#142b49" stroke-width="5"
            stroke-linecap="round" opacity=".25"/>
        </svg>
      `
    },

    P002: {
      name: "Smart Watch",
      price: 48000,
      category: "Accessories",
      description:
        "A modern wrist-worn accessory designed to complement everyday routines. Its compact design makes it suitable for daily wear.",
      features: [
        "Wrist-worn digital display",
        "Modern everyday design",
        "Lightweight wearable accessory"
      ],
      art: `
        <svg viewBox="0 0 240 200" role="img"
          aria-label="Illustration of a smart watch">
          <path d="M95 15h50l12 45H83z"
            fill="#9aabc0"/>
          <path d="M83 140h74l-12 45H95z"
            fill="#9aabc0"/>
          <rect x="65" y="48" width="110" height="108"
            rx="27" fill="#142b49"/>
          <rect x="75" y="58" width="90" height="88"
            rx="19" fill="#2563a6"/>
          <rect x="85" y="68" width="70" height="68"
            rx="14" fill="#eaf2fa"/>
          <circle cx="120" cy="102" r="20"
            fill="none" stroke="#2563a6" stroke-width="5"/>
          <path d="M120 86v17l12 8"
            fill="none" stroke="#142b49" stroke-width="4"
            stroke-linecap="round"/>
        </svg>
      `
    },

    P003: {
      name: "Everyday Backpack",
      price: 22500,
      category: "Accessories",
      description:
        "A versatile backpack for carrying everyday essentials. Its practical design makes it suitable for work, study and daily travel.",
      features: [
        "Everyday storage design",
        "Front storage compartment",
        "Suitable for work, study and travel"
      ],
      art: `
        <svg viewBox="0 0 240 200" role="img"
          aria-label="Illustration of an everyday backpack">
          <path d="M85 55c0-23 14-36 35-36s35 13 35 36"
            fill="none" stroke="#142b49" stroke-width="10"
            stroke-linecap="round"/>
          <rect x="53" y="48" width="134" height="135"
            rx="30" fill="#2563a6"/>
          <path d="M75 105c0-13 10-23 23-23h44c13 0 23 10 23 23v54H75z"
            fill="#8eb4dc"/>
          <path d="M91 112v36m58-36v36"
            stroke="#142b49" stroke-width="4"
            stroke-linecap="round"/>
          <path d="M106 48v-8a14 14 0 0 1 28 0v8"
            fill="none" stroke="#142b49" stroke-width="5"/>
        </svg>
      `
    },

    P004: {
      name: "Desk Lamp",
      price: 18000,
      category: "Home & Living",
      description:
        "Add practical lighting to your workspace or reading corner with this simple desk lamp.",
      features: [
        "Designed for desk and workspace use",
        "Adjustable-style lamp structure",
        "Simple contemporary appearance"
      ],
      art: `
        <svg viewBox="0 0 240 200" role="img"
          aria-label="Illustration of a desk lamp">
          <path d="M90 55l-30 75h75l-25-75z"
            fill="#8eb4dc"/>
          <path d="M103 55l32 77"
            stroke="#142b49" stroke-width="9"
            stroke-linecap="round"/>
          <path d="M135 132l-28 28"
            stroke="#142b49" stroke-width="9"
            stroke-linecap="round"/>
          <path d="M78 162h100"
            stroke="#142b49" stroke-width="10"
            stroke-linecap="round"/>
          <path d="M88 55h45l-14-34H102z"
            fill="#2563a6"/>
          <path d="M113 20l-7 16"
            stroke="#e9b95d" stroke-width="5"
            stroke-linecap="round"/>
        </svg>
      `
    },

    P005: {
      name: "Classic T-Shirt",
      price: 12000,
      category: "Fashion",
      description:
        "A simple and comfortable everyday wardrobe essential that pairs easily with casual outfits.",
      features: [
        "Classic T-shirt shape",
        "Simple everyday styling",
        "Suitable for casual wear"
      ],
      art: `
        <svg viewBox="0 0 240 200" role="img"
          aria-label="Illustration of a classic T-shirt">
          <path d="M83 42l-40 23 17 39 20-10v77h80V94l20 10 17-39-40-23-17 17h-40z"
            fill="#2563a6"/>
          <path d="M95 43c0 15 10 24 25 24s25-9 25-24"
            fill="none" stroke="#d5e4f3" stroke-width="6"/>
          <path d="M80 95l-20 9m100-9 20 9"
            stroke="#142b49" stroke-width="4"
            stroke-linecap="round" opacity=".35"/>
        </svg>
      `
    },

    P006: {
      name: "Portable Speaker",
      price: 27500,
      category: "Electronics",
      description:
        "Take your music along with a compact portable speaker designed for everyday listening.",
      features: [
        "Compact speaker design",
        "Portable audio accessory",
        "Suitable for everyday listening"
      ],
      art: `
        <svg viewBox="0 0 240 200" role="img"
          aria-label="Illustration of a portable speaker">
          <rect x="55" y="35" width="130" height="130"
            rx="28" fill="#142b49"/>
          <rect x="65" y="45" width="110" height="110"
            rx="22" fill="#2563a6"/>
          <circle cx="120" cy="100" r="38"
            fill="#dce9f5"/>
          <circle cx="120" cy="100" r="27"
            fill="#8eb4dc"/>
          <circle cx="120" cy="100" r="13"
            fill="#2563a6"/>
          <circle cx="86" cy="59" r="3" fill="#fff"/>
          <circle cx="97" cy="59" r="3" fill="#fff"/>
          <path d="M105 176h30"
            stroke="#142b49" stroke-width="5"
            stroke-linecap="round"/>
        </svg>
      `
    }
  };


  // =====================================
  // PAGE ELEMENTS
  // =====================================

  const productContent = document.getElementById("product-content");
  const notFoundPanel = document.getElementById("product-not-found");
  const productArt = document.getElementById("product-art");
  const productName = document.getElementById("product-name");
  const productCategory = document.getElementById("product-category");
  const productPrice = document.getElementById("product-price");
  const productDescription = document.getElementById("product-description");
  const productFeatures = document.getElementById("product-features-list");
  const breadcrumbName = document.getElementById("product-breadcrumb-name");
  const quantityInput = document.getElementById("product-quantity");
  const addButton = document.getElementById("add-product-to-cart");
  const cartMessage = document.getElementById("product-cart-message");
  const cartCount = document.getElementById("cart-count");


  // =====================================
  // PRICE AND CART HELPERS
  // =====================================

  function formatPrice(amount) {
    return "₦" + Number(amount).toLocaleString("en-NG");
  }

  function readCart() {
    try {
      const storedCart = JSON.parse(
        localStorage.getItem("probeShopCart")
      );

      if (!Array.isArray(storedCart)) return [];

      return storedCart
        .filter(item =>
          item &&
          products[item.id] &&
          Number.isSafeInteger(Number(item.quantity)) &&
          Number(item.quantity) > 0
        )
        .map(item => ({
          id: item.id,
          quantity: Number(item.quantity)
        }));
    } catch (error) {
      return [];
    }
  }

  function updateCartCount() {
    if (!cartCount) return;

    const total = readCart().reduce(
      (sum, item) => sum + item.quantity,
      0
    );

    cartCount.textContent = total;
  }


  // =====================================
  // LOAD THE SELECTED PRODUCT
  // =====================================

  const productId = new URLSearchParams(
    window.location.search
  ).get("id");

  const product = products[productId];

  if (!product) {
    if (productContent) productContent.hidden = true;
    if (notFoundPanel) notFoundPanel.hidden = false;

    document.title = "Product Not Found | Probe Shop";
    updateCartCount();
    return;
  }

  if (notFoundPanel) notFoundPanel.hidden = true;
  if (productContent) productContent.hidden = false;

  document.title = `${product.name} | Probe Shop`;

  productName.textContent = product.name;
  productCategory.textContent = product.category;
  productPrice.textContent = formatPrice(product.price);
  productDescription.textContent = product.description;
  breadcrumbName.textContent = product.name;

  // Product illustrations are fixed, developer-authored SVG markup.
  productArt.innerHTML = product.art;

  // Build the product highlight list safely.
  productFeatures.textContent = "";

  product.features.forEach(feature => {
    const item = document.createElement("li");
    item.textContent = feature;
    productFeatures.appendChild(item);
  });

  updateCartCount();


  // =====================================
  // ADD SELECTED PRODUCT TO CART
  // =====================================

  if (addButton) {
    addButton.addEventListener("click", () => {
      const requestedQuantity = Number(quantityInput.value);

      if (
        !Number.isInteger(requestedQuantity) ||
        requestedQuantity < 1 ||
        requestedQuantity > 99
      ) {
        cartMessage.textContent =
          "Choose a quantity between 1 and 99.";
        return;
      }

      const cart = readCart();
      const existingItem = cart.find(
        item => item.id === productId
      );

      if (existingItem) {
        existingItem.quantity += requestedQuantity;
      } else {
        cart.push({
          id: productId,
          quantity: requestedQuantity
        });
      }

      try {
        localStorage.setItem(
          "probeShopCart",
          JSON.stringify(cart)
        );

        updateCartCount();

        cartMessage.textContent =
          `${product.name} added to your cart.`;
      } catch (error) {
        cartMessage.textContent =
          "Your cart could not be updated. Please try again.";
      }
    });
  }
});
