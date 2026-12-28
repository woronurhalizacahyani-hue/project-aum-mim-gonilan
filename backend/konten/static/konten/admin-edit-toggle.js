(() => {
  const initEditToggle = () => {
    const body = document.body
    const isAddForm = body.classList.contains("add-form") || /\/add\/?$/.test(window.location.pathname)
    if (!body.classList.contains("change-form") || isAddForm) return

    const form = document.querySelector("#content-main form[id$='_form']")
    if (!form || form.querySelector(".errorlist")) return

    const controlSelector =
      "input:not([type='hidden']):not([type='submit']):not([type='button']), textarea, select, .pengurus-rincian-editor button"
    const lockedControls = new Map()
    const unlockedRows = new WeakSet()
    const lockControl = control => {
      if (lockedControls.has(control)) return
      if (control.closest(".pengurus-rincian-editor")) return
      if (unlockedRows.has(control.closest(".form-row"))) return

      if ("readOnly" in control && !(control instanceof HTMLInputElement && ["checkbox", "radio", "file"].includes(control.type))) {
        const wasReadOnly = control.readOnly
        control.readOnly = true
        lockedControls.set(control, () => {
          control.readOnly = wasReadOnly
        })
        return
      }

      const wasDisabled = control.disabled
      control.disabled = true
      lockedControls.set(control, () => {
        control.disabled = wasDisabled
      })
    }

    // Disabled selects are otherwise omitted from the submitted form.
    form.addEventListener("submit", () => {
      lockedControls.forEach(restore => restore())
    })

    const observer = new MutationObserver(records => {
      records.forEach(record => {
        record.addedNodes.forEach(node => {
          if (!(node instanceof Element)) return
          if (node.matches(controlSelector)) lockControl(node)
          node.querySelectorAll(controlSelector).forEach(lockControl)
        })
      })
    })
    observer.observe(form, { childList: true, subtree: true })
    form.querySelectorAll(controlSelector).forEach(lockControl)

    form.querySelectorAll(".form-row").forEach(row => {
      if (body.classList.contains("model-pengurus") && row.classList.contains("field-rincian")) return

      const controls = Array.from(row.querySelectorAll(controlSelector))
        .filter(control => !control.closest(".pengurus-rincian-editor"))
      if (controls.length === 0) return

      const button = document.createElement("button")
      button.type = "button"
      button.className = "pengurus-rincian-edit"
      button.textContent = "Ubah"
      button.addEventListener("click", () => {
        unlockedRows.add(row)
        row.querySelectorAll(controlSelector).forEach(control => {
          const restore = lockedControls.get(control)
          if (!restore) return
          restore()
          lockedControls.delete(control)
        })
        button.remove()
        row.querySelector(controlSelector)?.focus()
      })

      const actionContainer = row.querySelector(".flex-container") || row
      actionContainer.append(button)
    })
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initEditToggle)
  } else {
    initEditToggle()
  }
})()
