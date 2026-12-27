(() => {
  const password = document.querySelector("body.login #id_password");
  if (!(password instanceof HTMLInputElement)) return;

  const field = document.createElement("span");
  field.className = "admin-password-field";
  password.parentNode.insertBefore(field, password);
  field.append(password);

  const toggle = document.createElement("button");
  toggle.className = "admin-password-toggle";
  toggle.type = "button";
  toggle.setAttribute("aria-label", "Tampilkan sandi");
  toggle.setAttribute("aria-controls", password.id);
  toggle.setAttribute("aria-pressed", "false");
  toggle.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"></path><circle cx="12" cy="12" r="3"></circle><path class="admin-password-toggle-slash" d="m4 4 16 16"></path></svg>';
  field.append(toggle);

  toggle.addEventListener("click", () => {
    const visible = password.type === "password";
    password.type = visible ? "text" : "password";
    toggle.classList.toggle("is-visible", visible);
    toggle.setAttribute("aria-label", visible ? "Sembunyikan sandi" : "Tampilkan sandi");
    toggle.setAttribute("aria-pressed", String(visible));
    password.focus({ preventScroll: true });
  });
})();
