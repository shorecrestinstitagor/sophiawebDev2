"use strict";

const bakeryProducts = [
  { id: "classic-sourdough", name: "Classic Sourdough", category: "Bread" },
  { id: "rosemary-sourdough", name: "Rosemary Sea Salt Sourdough", category: "Bread" },
  { id: "whole-wheat", name: "Whole Wheat Sandwich Loaf", category: "Bread" },
  { id: "dark-rye", name: "Dark Rye", category: "Bread" },
  { id: "almond-croissant", name: "Almond Croissant", category: "Pastry" },
  { id: "seasonal-danish", name: "Seasonal Danish", category: "Pastry" },
  { id: "morning-bun", name: "Morning Bun", category: "Pastry" },
  { id: "blueberry-scone", name: "Blueberry Scone", category: "Pastry" },
  { id: "vanilla-cake", name: "Classic Vanilla Layer Cake", category: "Cake" },
  { id: "chocolate-cake", name: "Chocolate Fudge Cake", category: "Cake" },
  { id: "custom-cake", name: "Custom Celebration Cake", category: "Cake" }
];

const storageKeys = {
  favorite: "northStarFavorite",
  requestType: "northStarRequestType"
};

const validationMessages = {
  nameRequired: "Enter your full name.",
  nameLength: "Your name must contain at least 2 characters.",
  emailRequired: "Enter your email address.",
  emailFormat: "Enter an email address in a format such as name@example.com.",
  phoneFormat: "Enter a phone number with at least 10 digits, or leave it blank.",
  requestRequired: "Select a request type.",
  detailsRequired: "Describe what you would like to order or ask.",
  detailsLength: "Provide at least 10 characters so the bakery has enough detail."
};

function findProduct(productId) {
  return bakeryProducts.find((product) => product.id === productId);
}

function getStoredFavorite() {
  const storedId = localStorage.getItem(storageKeys.favorite);
  return storedId ? findProduct(storedId) : null;
}

function saveFavorite(productId) {
  localStorage.setItem(storageKeys.favorite, productId);
  updateFavoriteDisplay();
}

function clearFavorite() {
  localStorage.removeItem(storageKeys.favorite);
  updateFavoriteDisplay();
}

function updateFavoriteDisplay() {
  const favorite = getStoredFavorite();
  const message = document.querySelector("#favorite-message");
  const clearButton = document.querySelector("#clear-favorite");

  document.querySelectorAll("[data-favorite-id]").forEach((button) => {
    const selected = favorite && button.dataset.favoriteId === favorite.id;
    button.setAttribute("aria-pressed", String(Boolean(selected)));
    button.textContent = selected ? "Saved Favorite" : "Save as Favorite";
    button.closest(".product-card")?.classList.toggle("is-favorite", Boolean(selected));
  });

  if (message) {
    message.textContent = favorite
      ? `Your saved favorite is ${favorite.name}. It will also be available on the pre-order form.`
      : "You have not saved a favorite yet.";
  }
  if (clearButton) clearButton.hidden = !favorite;

  updateFavoriteHelper();
}

function initializeFavoriteButtons() {
  document.querySelectorAll("[data-favorite-id]").forEach((button) => {
    button.addEventListener("click", () => saveFavorite(button.dataset.favoriteId));
  });
  document.querySelector("#clear-favorite")?.addEventListener("click", clearFavorite);
  updateFavoriteDisplay();
}

function updateFavoriteHelper() {
  const panel = document.querySelector("#saved-favorite-panel");
  const text = document.querySelector("#saved-favorite-text");
  const favorite = getStoredFavorite();
  if (!panel || !text) return;
  panel.hidden = !favorite;
  if (favorite) text.textContent = `Saved favorite: ${favorite.name}`;
}

function addFavoriteToRequest() {
  const favorite = getStoredFavorite();
  const details = document.querySelector("#item-details");
  if (!favorite || !details) return;
  const sentence = `I am interested in ordering the ${favorite.name}.`;
  if (!details.value.includes(sentence)) {
    details.value = [details.value.trim(), sentence].filter(Boolean).join(" ");
  }
  details.focus();
  validateField(details);
}

function loadRequestType() {
  const select = document.querySelector("#request-type");
  if (!select) return;
  const stored = localStorage.getItem(storageKeys.requestType);
  if ([...select.options].some((option) => option.value === stored)) {
    select.value = stored;
  }
}

function saveRequestType() {
  const select = document.querySelector("#request-type");
  if (!select) return;
  if (select.value) {
    localStorage.setItem(storageKeys.requestType, select.value);
  } else {
    localStorage.removeItem(storageKeys.requestType);
  }
}

function setFieldError(field, message) {
  const error = document.querySelector(`#${field.id}-error`);
  field.setAttribute("aria-invalid", String(Boolean(message)));
  if (error) error.textContent = message;
  return !message;
}

function validateField(field) {
  const value = field.value.trim();
  if (field.id === "full-name") {
    if (!value) return setFieldError(field, validationMessages.nameRequired);
    if (value.length < 2) return setFieldError(field, validationMessages.nameLength);
  }
  if (field.id === "email") {
    if (!value) return setFieldError(field, validationMessages.emailRequired);
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(value)) return setFieldError(field, validationMessages.emailFormat);
  }
  if (field.id === "phone" && value) {
    const digitCount = value.replace(/\D/g, "").length;
    if (digitCount < 10 || !/^[0-9()+.\s-]+$/.test(value)) return setFieldError(field, validationMessages.phoneFormat);
  }
  if (field.id === "request-type" && !value) {
    return setFieldError(field, validationMessages.requestRequired);
  }
  if (field.id === "item-details") {
    if (!value) return setFieldError(field, validationMessages.detailsRequired);
    if (value.length < 10) return setFieldError(field, validationMessages.detailsLength);
  }
  return setFieldError(field, "");
}

function validateForm(form) {
  const fields = [...form.querySelectorAll("#full-name, #email, #phone, #request-type, #item-details")];
  return fields.map(validateField).every(Boolean);
}

function handleFormSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const status = document.querySelector("#form-status");
  const valid = validateForm(form);
  if (!status) return;
  status.hidden = false;

  if (!valid) {
    status.className = "form-status error";
    status.innerHTML = "<p>Please correct the highlighted fields before submitting.</p>";
    form.querySelector("[aria-invalid='true']")?.focus();
    return;
  }

  saveRequestType();
  status.className = "form-status success";
  status.innerHTML = "<p>Your request passed validation. In a live site, it would now be sent to the bakery.</p>";
}

function initializeForm() {
  const form = document.querySelector("#preorder-form");
  if (!form) return;
  loadRequestType();
  updateFavoriteHelper();
  document.querySelector("#use-favorite")?.addEventListener("click", addFavoriteToRequest);
  form.querySelectorAll("input, select, textarea").forEach((field) => {
    field.addEventListener("blur", () => validateField(field));
    field.addEventListener("input", () => {
      if (field.getAttribute("aria-invalid") === "true") validateField(field);
    });
  });
  document.querySelector("#request-type").addEventListener("change", saveRequestType);
  form.addEventListener("submit", handleFormSubmit);
}

function initializePage() {
  initializeFavoriteButtons();
  initializeForm();
}

document.addEventListener("DOMContentLoaded", initializePage);
