// Main JavaScript file for the Security Assessment and Penetration Testing Academy

// ==============================
// MOBILE NAVIGATION
// ==============================

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {

  menuToggle.addEventListener("click", () => {

    const isOpen = navLinks.classList.toggle("open");

    menuToggle.setAttribute("aria-expanded", String(isOpen));

    menuToggle.textContent = isOpen ? "✕" : "☰";

  });


  // Close the mobile menu after selecting a navigation link

  navLinks.querySelectorAll("a").forEach(link => {

    link.addEventListener("click", () => {

      navLinks.classList.remove("open");

      menuToggle.setAttribute("aria-expanded", "false");

      menuToggle.textContent = "☰";

    });

  });

}


// ==============================
// PROBE LAB LINK
// ==============================

// Probe is still being developed.
// Its actual URL will be added when deployment is ready.

const probeLink = document.getElementById("probeLink");

if (probeLink) {

  probeLink.addEventListener("click", (event) => {

    event.preventDefault();

    alert("Probe Lab is currently under development. Please check back later.");

  });

}
