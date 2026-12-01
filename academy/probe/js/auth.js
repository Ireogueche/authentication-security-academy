
document.addEventListener("DOMContentLoaded", () => {

  // =====================================
  // AUTHENTICATION API
  // =====================================

  async function sendAuthRequest(endpoint, payload = null) {
    const options = {
      method: payload ? "POST" : "GET",
      headers: {
        Accept: "application/json"
      },
      credentials: "same-origin",
      cache: "no-store"
    };

    if (payload) {
      options.headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(payload);
    }

    const response = await fetch(endpoint, options);

    let data;

    try {
      data = await response.json();
    } catch (error) {
      throw new Error("The server returned an invalid response.");
    }

    return {
      response,
      data
    };
  }


  // =====================================
  // FORM MESSAGE AND BUTTON HELPERS
  // =====================================

  function showMessage(element, message) {
    if (!element) return;

    element.textContent = message;
  }


  function setButtonLoading(button, loading, normalText) {
    if (!button) return;

    button.disabled = loading;
    button.textContent = loading ? "Please wait..." : normalText;
  }


  // =====================================
  // CUSTOMER REGISTRATION
  // =====================================

  const registerForm = document.getElementById("register-form");

  if (registerForm) {
    registerForm.addEventListener("submit", async event => {
      event.preventDefault();

      const message = document.getElementById(
        "register-form-message"
      );

      const submitButton = registerForm.querySelector(
        'button[type="submit"]'
      );

      const fullName = registerForm.elements.fullName.value.trim();
      const email = registerForm.elements.email.value.trim();
      const password = registerForm.elements.password.value;
      const confirmPassword =
        registerForm.elements.confirmPassword.value;

      if (!fullName || !email || !password || !confirmPassword) {
        showMessage(message, "Please complete all required fields.");
        return;
      }

      if (password.length < 10) {
        showMessage(
          message,
          "Your password must contain at least 10 characters."
        );
        return;
      }

      if (password !== confirmPassword) {
        showMessage(message, "Your passwords do not match.");
        return;
      }

      setButtonLoading(submitButton, true, "Create account");
      showMessage(message, "Creating your account...");

      try {
        const result = await sendAuthRequest(
          "/api/auth/register",
          {
            fullName,
            email,
            password
          }
        );

        if (!result.response.ok || result.data.success !== true) {
          showMessage(
            message,
            result.data.message || "Registration could not be completed."
          );

          setButtonLoading(
            submitButton,
            false,
            "Create account"
          );

          return;
        }

        showMessage(
          message,
          "Your account has been created. Redirecting..."
        );

        window.location.href = "account.html";

      } catch (error) {
        showMessage(
          message,
          error.message || "Unable to connect to the server."
        );

        setButtonLoading(
          submitButton,
          false,
          "Create account"
        );
      }
    });
  }


  // =====================================
  // CUSTOMER LOGIN
  // =====================================

  const loginForm = document.getElementById("login-form");

  if (loginForm) {
    loginForm.addEventListener("submit", async event => {
      event.preventDefault();

      const message = document.getElementById(
        "login-form-message"
      );

      const submitButton = loginForm.querySelector(
        'button[type="submit"]'
      );

      const email = loginForm.elements.email.value.trim();
      const password = loginForm.elements.password.value;

      if (!email || !password) {
        showMessage(message, "Enter your email address and password.");
        return;
      }

      setButtonLoading(submitButton, true, "Sign in");
      showMessage(message, "Signing in...");

      try {
        const result = await sendAuthRequest(
          "/api/auth/login",
          {
            email,
            password
          }
        );

        if (!result.response.ok || result.data.success !== true) {
          showMessage(
            message,
            result.data.message || "Sign in failed."
          );

          setButtonLoading(
            submitButton,
            false,
            "Sign in"
          );

          return;
        }

        showMessage(message, "Sign in successful. Redirecting...");

        window.location.href = "account.html";

      } catch (error) {
        showMessage(
          message,
          error.message || "Unable to connect to the server."
        );

        setButtonLoading(
          submitButton,
          false,
          "Sign in"
        );
      }
    });
  }


  // =====================================
  // CHECK CURRENT CUSTOMER SESSION
  // =====================================

  async function getCurrentCustomer() {
    try {
      const result = await sendAuthRequest("/api/auth/me");

      if (
        !result.response.ok ||
        result.data.authenticated !== true
      ) {
        return null;
      }

      return result.data.customer || null;

    } catch (error) {
      return null;
    }
  }


  // Make the session checker available to other page scripts.
  window.probeShopAuth = {
    getCurrentCustomer
  };


  // =====================================
  // LOGOUT
  // =====================================

  document.querySelectorAll("[data-logout]").forEach(button => {
    button.addEventListener("click", async event => {
      event.preventDefault();

      button.disabled = true;

      try {
        const result = await sendAuthRequest(
          "/api/auth/logout",
          {}
        );

        if (!result.response.ok || result.data.success !== true) {
          button.disabled = false;
          alert(
            result.data.message || "Unable to sign out. Please try again."
          );
          return;
        }

        window.location.href = "login.html";

      } catch (error) {
        button.disabled = false;
        alert("Unable to connect to the server. Please try again.");
      }
    });
  });

});
