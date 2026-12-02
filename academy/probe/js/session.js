
(function () {
  "use strict";

  const PROTECTED_PAGES = ["/account", "/checkout"];

  function currentPage() {
    return window.location.pathname
      .replace(/\.html$/, "")
      .replace(/\/+$/, "") || "/";
  }

  async function getCustomer() {
    try {
      const response = await fetch("/api/auth/me", {
        method: "GET",
        headers: {
          Accept: "application/json"
        },
        credentials: "same-origin",
        cache: "no-store"
      });

      if (!response.ok) return null;

      const data = await response.json();

      return data &&
        data.authenticated === true &&
        data.customer
          ? data.customer
          : null;

    } catch (error) {
      return null;
    }
  }

  async function logout() {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin"
      });
    } catch (error) {
      // Redirect even if the logout request cannot be completed.
    }

    try {
      localStorage.removeItem("probeShopCart");
      localStorage.removeItem("probeShopOrders");
    } catch (error) {
      // Browser storage may be unavailable.
    }

    window.location.replace("/login.html");
  }

  function updateHeader(customer) {
    if (!customer) return;

    const links = document.querySelectorAll(
      'header a[href$="login.html"], nav a[href$="login.html"]'
    );

    const firstName = String(customer.fullName || "")
      .trim()
      .split(/\s+/)[0];

    links.forEach(link => {
      const name = document.createElement("span");
      name.className = "nav-customer-name";
      name.textContent = firstName
        ? "Hi, " + firstName
        : "Signed in";

      name.style.marginRight = "0.75rem";

      const button = document.createElement("button");
      button.type = "button";
      button.textContent = "Log out";
      button.className = link.className;
      button.style.cursor = "pointer";
      button.addEventListener("click", logout);

      link.replaceWith(name, button);
    });
  }

  function setText(id, value) {
    const element = document.getElementById(id);

    if (element) {
      element.textContent = value;
    }
  }

  function applyAccountDetails(customer) {
    if (!document.getElementById("account-name")) return;

    const firstName = String(customer.fullName || "")
      .trim()
      .split(/\s+/)[0];

    const address = [
      customer.address,
      customer.city,
      customer.state
    ].filter(Boolean).join(", ");

    setText(
      "account-greeting",
      firstName
        ? "Welcome back, " + firstName
        : "Welcome to Probe Shop"
    );

    setText("account-name", customer.fullName || "Not available");
    setText("account-email", customer.email || "Not available");
    setText("account-address", address || "Not provided yet");

    setText(
      "account-profile-note",
      "Your details come from your signed-in customer account."
    );

    // Phone numbers are not collected or stored.
    const phone = document.getElementById("account-phone");

    if (phone) {
      const row = phone.closest(".account-detail-row") ||
        phone.parentElement;

      if (row) row.hidden = true;
    }
  }

  document.addEventListener("DOMContentLoaded", async () => {
    const customer = await getCustomer();

    if (!customer && PROTECTED_PAGES.includes(currentPage())) {
      window.location.replace("/login.html");
      return;
    }

    updateHeader(customer);

    if (customer) {
      applyAccountDetails(customer);
    }
  });
})();
