/*
  Author: John Fosu
  Course: ITEC 362 - Intro to Web Systems
  Assignment: JS Project (Project 1 - Form Validation)
  File: js/form-validation.js
  Description: Validates the "Request a strategy call" form on contact.html
  before it is submitted and shows a clear error message under each field.
*/

document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector(".demo-form");
  if (!form) return;

  // Turn off the browser's built-in pop-up bubbles so our own messages show instead.
  form.setAttribute("novalidate", "");

  const status = document.getElementById("form-status");

  // Each rule returns an error message, or an empty string if the value is valid.
  const rules = {
    name: (value) => {
      if (value === "") return "Please enter your full name.";
      if (value.length < 2) return "Name must be at least 2 characters.";
      if (!/^[A-Za-z][A-Za-z .'-]*$/.test(value)) return "Name can only contain letters, spaces, apostrophes, and hyphens.";
      return "";
    },
    business: (value) => {
      if (value === "") return "Please enter your business name.";
      return "";
    },
    email: (value) => {
      if (value === "") return "Please enter your email address.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return "Enter a valid email, like name@business.com.";
      return "";
    },
    phone: (value) => {
      const digits = value.replace(/\D/g, "");
      if (value === "") return "Please enter your phone number.";
      if (digits.length !== 10) return "Phone number must have 10 digits, like (704) 555-0100.";
      return "";
    },
    industry: (value) => {
      if (value === "") return "Please choose your industry.";
      return "";
    },
    problem: (value) => {
      if (value === "") return "Please tell us what you need help with.";
      if (value.length < 20) return `Please add a little more detail (${value.length}/20 characters).`;
      return "";
    }
  };

  // Create (once) the error message element that sits under a field.
  function getErrorElement(field) {
    let error = document.getElementById(field.id + "-error");
    if (!error) {
      error = document.createElement("p");
      error.id = field.id + "-error";
      error.className = "field-error";
      error.setAttribute("aria-live", "polite");
      field.insertAdjacentElement("afterend", error);
      field.setAttribute("aria-describedby", error.id);
    }
    return error;
  }

  // Check one field, show or clear its message, and return true if it is valid.
  function validateField(field) {
    const message = rules[field.id](field.value.trim());
    const error = getErrorElement(field);
    error.textContent = message;
    field.classList.toggle("is-invalid", message !== "");
    field.classList.toggle("is-valid", message === "");
    field.setAttribute("aria-invalid", message !== "" ? "true" : "false");
    return message === "";
  }

  // Format the phone number as the user types: 7045550100 -> (704) 555-0100
  const phone = document.getElementById("phone");
  phone.addEventListener("input", () => {
    const d = phone.value.replace(/\D/g, "").slice(0, 10);
    if (d.length > 6) phone.value = `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
    else if (d.length > 3) phone.value = `(${d.slice(0, 3)}) ${d.slice(3)}`;
    else phone.value = d;
  });

  // Validate a field when the user leaves it, then re-check it live while they fix it.
  Object.keys(rules).forEach((id) => {
    const field = document.getElementById(id);
    field.addEventListener("blur", () => validateField(field));
    field.addEventListener("input", () => {
      if (field.classList.contains("is-invalid")) validateField(field);
    });
    field.addEventListener("change", () => validateField(field));
  });

  // On submit, check every field. Stop the submit if anything is wrong.
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    let firstInvalid = null;
    let errorCount = 0;

    Object.keys(rules).forEach((id) => {
      const field = document.getElementById(id);
      if (!validateField(field)) {
        errorCount++;
        if (!firstInvalid) firstInvalid = field;
      }
    });

    if (errorCount > 0) {
      status.className = "form-status is-error";
      status.textContent = `Please fix ${errorCount} ${errorCount === 1 ? "field" : "fields"} highlighted below.`;
      firstInvalid.focus();
      return;
    }

    const firstName = document.getElementById("name").value.trim().split(" ")[0];
    status.className = "form-status is-success";
    status.textContent = `Thanks, ${firstName}! Your request was received. We'll reach out within one business day.`;
    form.reset();
    form.querySelectorAll(".is-valid").forEach((field) => field.classList.remove("is-valid"));
  });
});
