// js/session.js
// Shows the signed-in customer in the header, adds a Log out button,
// fills the account page from the real session, and protects pages
// that need a signed-in customer.
// Load AFTER main.js on every page:  <script src="js/session.js"></script>

(function () {
  "use strict";

  const PROTECTED_PAGES = ["/account", "/checkout"];

  function currentPage() {
    return window.location.pathname.replace(/\.html$/, "").replace(/\/+$/, "") || "/";
  }

  async function getCustomer() {
    try {
      const response = await fetch("/api/auth/me", {
        method: "GET",
        headers: { Accept: "application/json" },
        credentials: "same-origin",
        cache: "no-store"
      });

      if (!response.ok) return null;

      const data = await response.json();
      return data && data.authenticated && data.customer ? data.customer : null;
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
      // Continue so the browser data below is still cleared.
    }

    // Cart and orders are still stored in the browser, so clear them to
    // stop the next person on this browser seeing them.
    try {
      localStorage.removeItem("probeShopCart");
      localStorage.removeItem("probeShopOrders");
    } catch (error) {
      // Storage unavailable: nothing to clear.
    }

    window.location.href = "/login.html";
  }

  function updateHeader(customer) {
    const links = document.querySelectorAll(
      'header a[href$="login.html"], nav a[href$="login.html"]'
    );

    links.forEach(link => {
      if (!customer) return;

      const firstName = String(customer.fullName || "").trim().split(/\s+/)[0];

      const name = document.createElement("span");
      name.className = "nav-customer-name";
      name.textContent = firstName ? "Hi, " + firstName : "Signed in";
      name.style.marginRight = "0.75rem";

      const button = document.createElement("button");
      button.type = "button";
      button.id = "logout-button";
      button.textContent = "Log out";
      button.className = link.className;
      button.style.cursor = "pointer";
      button.addEventListener("click", logout);

      link.replaceWith(name, button);
    });
  }

  function setText(id, value) {
    const element = document.getElementById(id);
    if (element && element.textContent !== value) {
      element.textContent = value;
    }
  }

  function applyAccountDetails(customer) {
    const firstName = String(customer.fullName || "").trim().split(/\s+/)[0];
    const address = [customer.address, customer.city, customer.state]
      .filter(Boolean)
      .join(", ");

    setText("account-greeting", firstName ? "Welcome back, " + firstName : "Welcome to Probe Shop");
    setText("account-name", customer.fullName || "Not available");
    setText("account-email", customer.email || "Not available");
    setText("account-address", address || "Not provided yet");
    setText(
      "account-profile-note",
      "Your details come from your signed-in customer account."
    );

    // Phone numbers are not collected or stored: remove the row.
    const phone = document.getElementById("account-phone");
    if (phone) {
      const row = phone.parentElement;
      if (row) row.hidden = true;
    }
  }

  function showAccountDetails(customer) {
    if (!document.getElementById("account-name")) return;

    applyAccountDetails(customer);

    // main.js redraws these fields from browser storage after the product
    // list loads, so put the real details back whenever that happens.
    const observer = new MutationObserver(() => applyAccountDetails(customer));

    [
      "account-greeting",
      "account-name",
      "account-email",
      "account-address",
      "account-profile-note"
    ].forEach(id => {
      const element = document.getElementById(id);
      if (element) {
        observer.observe(element, {
          childList: true,
          characterData: true,
          subtree: true
        });
      }
    });
  }

  document.addEventListener("DOMContentLoaded", async () => {
    const customer = await getCustomer();

    if (!customer && PROTECTED_PAGES.includes(currentPage())) {
      window.location.replace("/login.html");
      return;
    }

    updateHeader(customer);

    if (customer) {
      showAccountDetails(customer);
    }
  });
})();
