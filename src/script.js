// =====================================
// NAVBAR TOGGLE MOBILE
// =====================================

const menuButton = document.querySelector("#menu-button");
const mobileMenu = document.querySelector("#mobile-menu");

// Membuka dan menutup dropdown menu
menuButton.addEventListener("click", function () {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";

  if (isOpen) {
    // Menutup menu
    mobileMenu.classList.add("hidden");
    mobileMenu.classList.remove("flex");

    menuButton.textContent = "Menu ☰";
    menuButton.setAttribute("aria-expanded", "false");
  } else {
    // Membuka menu dalam susunan vertikal
    mobileMenu.classList.remove("hidden");
    mobileMenu.classList.add("flex");

    menuButton.textContent = "Tutup ✕";
    menuButton.setAttribute("aria-expanded", "true");
  }
});

// Menutup menu setelah salah satu link dipilih
mobileMenu.querySelectorAll("a").forEach(function (link) {
  link.addEventListener("click", function () {
    mobileMenu.classList.add("hidden");
    mobileMenu.classList.remove("flex");

    menuButton.textContent = "Menu ☰";
    menuButton.setAttribute("aria-expanded", "false");
  });
});

// Menutup menu apabila layar diperbesar ke desktop/tablet
window.addEventListener("resize", function () {
  if (window.innerWidth >= 768) {
    mobileMenu.classList.add("hidden");
    mobileMenu.classList.remove("flex");

    menuButton.textContent = "Menu ☰";
    menuButton.setAttribute("aria-expanded", "false");
  }
});
