(() => {
  const input = document.querySelector(
    "body.change-list #changelist-search #searchbar",
  );
  const form = input?.form;
  if (!input || !form) return;

  input.addEventListener("search", () => {
    if (!input.value.trim()) form.requestSubmit();
  });
})();
