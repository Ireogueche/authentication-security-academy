
document.addEventListener("DOMContentLoaded", () => {
  // Display the current number of items in the shopping cart.
  const cartCount = document.getElementById("cart-count");

  function updateCartCount() {
    if (!cartCount) return;

    try {
      const cart = JSON.parse(localStorage.getItem("probeShopCart")) || [];

      const totalItems = cart.reduce((total, item) => {
        return total + (Number(item.quantity) || 0);
      }, 0);

      cartCount.textContent = totalItems;
    } catch (error) {
      cartCount.textContent = "0";
    }
  }

  updateCartCount();
});

