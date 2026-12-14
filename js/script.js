"use strict";

/**
 * Navigation menu toggle and mobile drawer behavior.
 */
function initNavigation() {
  const header = document.querySelector("[data-header]");
  const navToggleBtn = document.querySelector("[data-nav-toggle-btn]");
  const navbarLinks = document.querySelectorAll("[data-nav-link]");

  if (!header || !navToggleBtn) return;

  const setMenuState = (isOpen) => {
    header.classList.toggle("nav-active", isOpen);
    navToggleBtn.classList.toggle("active", isOpen);
    navToggleBtn.setAttribute("aria-expanded", String(isOpen));
  };

  navToggleBtn.addEventListener("click", () => {
    const isOpen = !header.classList.contains("nav-active");
    setMenuState(isOpen);
  });

  navbarLinks.forEach((link) => {
    link.addEventListener("click", () => setMenuState(false));
  });

  document.addEventListener("click", (event) => {
    if (
      header.classList.contains("nav-active") &&
      !header.contains(event.target)
    ) {
      setMenuState(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && header.classList.contains("nav-active")) {
      setMenuState(false);
      navToggleBtn.focus();
    }
  });
}

/**
 * Sticky header state, back-to-top button visibility, and active section link.
 */
function initScrollEffects() {
  const header = document.querySelector("[data-header]");
  const backTopBtn = document.querySelector("[data-back-to-top]");
  const navbarLinks = document.querySelectorAll("[data-nav-link]");
  const sections = document.querySelectorAll("main section[id]");

  if (!header || !backTopBtn) return;

  const updateOnScroll = () => {
    const isScrolled = window.scrollY >= 100;
    header.classList.toggle("active", isScrolled);
    backTopBtn.classList.toggle("active", isScrolled);

    const scrollPosition = window.scrollY + 160;
    let currentSectionId = "home";

    sections.forEach((section) => {
      if (scrollPosition >= section.offsetTop) {
        currentSectionId = section.id;
      }
    });

    navbarLinks.forEach((link) => {
      const targetId = link.getAttribute("href")?.slice(1);
      link.classList.toggle("active", targetId === currentSectionId);
    });
  };

  window.addEventListener("scroll", updateOnScroll, { passive: true });
  updateOnScroll();
}

/**
 * Shared accessible modal helper for open/close lifecycle and focus restoration.
 */
function createModalController(modalElement, closeSelector) {
  if (!modalElement) return null;

  const closeBtn = modalElement.querySelector(closeSelector);
  let lastFocusedElement = null;

  const open = () => {
    lastFocusedElement = document.activeElement;
    modalElement.hidden = false;
    document.body.classList.add("modal-open");
    closeBtn?.focus();
  };

  const close = () => {
    modalElement.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastFocusedElement instanceof HTMLElement) {
      lastFocusedElement.focus();
    }
  };

  closeBtn?.addEventListener("click", close);

  modalElement.addEventListener("click", (event) => {
    if (event.target === modalElement) {
      close();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modalElement.hidden) {
      close();
    }
  });

  return { open, close };
}

/**
 * Project and UI highlight preview modal.
 */
function initProjectModal() {
  const modal = document.querySelector("[data-project-modal]");
  const controller = createModalController(modal, "[data-modal-close]");
  if (!modal || !controller) return;

  const triggers = document.querySelectorAll("[data-project-trigger]");
  const modalImage = modal.querySelector("[data-modal-image]");
  const modalCategory = modal.querySelector("[data-modal-category]");
  const modalTitle = modal.querySelector("[data-modal-title]");
  const modalDescription = modal.querySelector("[data-modal-description]");
  const modalTech = modal.querySelector("[data-modal-tech]");

  triggers.forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();

      const { title, category, tech, description, image } = trigger.dataset;
      if (modalImage && image) {
        modalImage.src = image;
        modalImage.alt = title || "Project preview";
      }
      if (modalCategory) modalCategory.textContent = category || "";
      if (modalTitle) modalTitle.textContent = title || "";
      if (modalDescription) modalDescription.textContent = description || "";
      if (modalTech) modalTech.textContent = tech || "";

      controller.open();
    });
  });
}

/**
 * CV / Resume summary modal with print-to-PDF support.
 */
function initCvModal() {
  const modal = document.querySelector("[data-cv-modal]");
  const openBtn = document.querySelector("[data-open-cv]");
  const printBtn = document.querySelector("[data-print-cv]");
  const contactLink = document.querySelector("[data-cv-contact]");
  const controller = createModalController(modal, "[data-cv-close]");

  if (!modal || !openBtn || !controller) return;

  openBtn.addEventListener("click", () => {
    const header = document.querySelector("[data-header]");
    const navToggleBtn = document.querySelector("[data-nav-toggle-btn]");
    header?.classList.remove("nav-active");
    navToggleBtn?.classList.remove("active");
    navToggleBtn?.setAttribute("aria-expanded", "false");
    controller.open();
  });

  printBtn?.addEventListener("click", () => window.print());
  contactLink?.addEventListener("click", () => controller.close());
}

/**
 * Contact form validation and user feedback.
 */
function initContactForm() {
  const form = document.querySelector("[data-contact-form]");
  const statusEl = document.querySelector("[data-form-status]");
  if (!form || !statusEl) return;

  const setStatus = (message, type) => {
    statusEl.textContent = message;
    statusEl.className = `form-status form-status--${type}`;
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const message = String(formData.get("message") || "").trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name || !email || !message) {
      setStatus("Please fill in your name, email address, and message.", "error");
      return;
    }

    if (!emailPattern.test(email)) {
      setStatus("Please enter a valid email address.", "error");
      return;
    }

    setStatus(
      `Thank you, ${name}! Your message is ready — feel free to also email sokunnizaunn@gmail.com directly.`,
      "success"
    );
    form.reset();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initScrollEffects();
  initProjectModal();
  initCvModal();
  initContactForm();
});
