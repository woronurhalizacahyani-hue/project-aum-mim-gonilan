(() => {
  const initPengurusTree = () => {
    if (!window.location.pathname.endsWith("/admin/konten/pengurus/")) return

    const table = document.querySelector("#result_list tbody")
    if (!table) return

    const rows = Array.from(table.querySelectorAll("tr"))
    const titleOf = row => row.querySelector(".field-jabatan")?.textContent.trim() || ""
    const levelOf = row => Number.parseInt(row.querySelector(".field-tingkat")?.textContent || "", 10)
    const parent = rows.find(row => levelOf(row) === 7 && titleOf(row) === "Wali Kelas")
    const classes = rows.filter(row => levelOf(row) === 8 && /^Kelas /.test(titleOf(row)))
    if (!parent || classes.length === 0) return

    const treeToggle = document.createElement("button")
    treeToggle.type = "button"
    treeToggle.className = "pengurus-tree-toggle"
    treeToggle.setAttribute("aria-expanded", "false")
    treeToggle.textContent = "Wali Kelas"
    const parentCell = parent.querySelector(".field-jabatan")
    if (!parentCell) return
    parentCell.replaceChildren(treeToggle)
    parent.classList.add("pengurus-parent-row")

    const detailsRow = document.createElement("tr")
    detailsRow.className = "pengurus-tree-details"
    detailsRow.hidden = true
    const detailsCell = document.createElement("td")
    detailsCell.colSpan = Array.from(parent.children)
      .filter(cell => window.getComputedStyle(cell).display !== "none")
      .length
    const classList = document.createElement("div")
    classList.className = "pengurus-class-list"

    classes.forEach(row => {
      const title = titleOf(row)
      const dataCell = row.querySelector(".field-rincian_admin")
      if (!dataCell) return

      const classItem = document.createElement("div")
      classItem.className = "pengurus-class-row"
      const titleLink = row.querySelector(".field-jabatan a")
      const classTitle = titleLink ? titleLink.cloneNode(true) : document.createElement("span")
      classTitle.className = "pengurus-class-title"
      classTitle.textContent = title
      const classCount = document.createElement("span")
      classCount.className = "pengurus-class-count"
      const detailLines = dataCell.textContent.split(/\r?\n/).filter(Boolean)
      classCount.textContent = `${detailLines.length} rombel`

      const editLink = row.querySelector(".field-edit_link a")
      if (editLink) {
        const editButton = editLink.cloneNode(true)
        editButton.classList.add("pengurus-class-edit")
        classItem.append(editButton)
      }
      classItem.prepend(classTitle, classCount)
      classList.append(classItem)
    })

    treeToggle.addEventListener("click", () => {
      const expanded = treeToggle.getAttribute("aria-expanded") !== "true"
      detailsRow.hidden = !expanded
      treeToggle.setAttribute("aria-expanded", String(expanded))
    })
    detailsCell.append(classList)
    detailsRow.append(detailsCell)
    parent.after(detailsRow)
    classes.forEach(row => row.remove())
  }

  const initRincianEditor = () => {
    const textarea = document.querySelector("#id_rincian")
    if (!textarea) return

    const row = textarea.closest(".form-row")
    const fieldset = row?.closest("fieldset.module")
    const level = document.querySelector("#id_tingkat")
    const position = document.querySelector("#id_jabatan")
    const rincianLabel = document.querySelector('label[for="id_rincian"]')?.textContent.trim() || ""
    const isSubjectTeacher = position?.value === "Guru Mapel"
      || rincianLabel.startsWith("Nama guru mata pelajaran")
    const classRosterOnly = !level && !position && !isSubjectTeacher
    const isClassEntry = classRosterOnly || /^Kelas /.test(position?.value || "")
    if (!row || !fieldset) return

    const getRows = () => textarea.value.split(/\r?\n/).filter(Boolean).map(line => {
      const separator = line.indexOf("|")
      if (separator < 0) {
        return isClassEntry
          ? { label: line.trim(), name: "" }
          : { label: "", name: line.trim() }
      }
      return {
        label: line.slice(0, separator).trim(),
        name: line.slice(separator + 1).trim(),
      }
    })

    const isRelevant = () => classRosterOnly
      || level?.value === "8"
      || /^Kelas /.test(position?.value || "")
      || isSubjectTeacher

    const editor = document.createElement("div")
    editor.className = "pengurus-rincian-editor"
    const table = document.createElement("table")
    table.className = isSubjectTeacher
      ? "pengurus-rincian-table pengurus-rincian-table--names-only"
      : "pengurus-rincian-table"
    table.innerHTML = classRosterOnly
      ? "<thead><tr><th>Rombel</th><th>Nama wali kelas</th><th></th></tr></thead>"
      : isSubjectTeacher
        ? "<thead><tr><th>Nama guru mata pelajaran</th><th></th></tr></thead>"
        : "<thead><tr><th>Rombel / label</th><th>Nama guru / pengajar</th><th></th></tr></thead>"
    const body = document.createElement("tbody")
    table.append(body)

    const syncTextarea = () => {
      textarea.value = Array.from(body.querySelectorAll("tr")).map(item => {
        const label = item.querySelector(".rincian-label")?.value.trim() || ""
        const name = item.querySelector(".rincian-name")?.value.trim() || ""
        if (isSubjectTeacher) return name
        if (label && name) return `${label} | ${name}`
        return label || name
      }).filter(Boolean).join("\n")
    }

    const addRow = (values = { label: "", name: "" }, startEditing = false) => {
      const tableRow = document.createElement("tr")
      let labelInput = null
      let labelCell = null
      if (!isSubjectTeacher) {
        labelCell = document.createElement("td")
        labelInput = document.createElement("input")
        labelInput.type = "text"
        labelInput.className = "rincian-label"
        labelInput.value = values.label
        labelInput.readOnly = classRosterOnly && !startEditing
        labelInput.placeholder = isClassEntry ? "Contoh: I A" : "Contoh: IV A"
        labelInput.setAttribute("aria-label", "Label rombel")
        labelCell.append(labelInput)
      }

      const nameCell = document.createElement("td")
      const nameInput = document.createElement("input")
      nameInput.type = "text"
      nameInput.className = "rincian-name"
      nameInput.value = values.name
      nameInput.readOnly = (classRosterOnly || isSubjectTeacher) && !startEditing
      nameInput.placeholder = isClassEntry
        ? "Nama wali kelas"
        : isSubjectTeacher
          ? "Nama guru mata pelajaran"
          : "Nama wali kelas / guru"
      nameInput.setAttribute(
        "aria-label",
        isClassEntry ? "Nama wali kelas" : isSubjectTeacher ? "Nama guru mata pelajaran" : "Nama guru",
      )
      nameCell.append(nameInput)

      const actionCell = document.createElement("td")
      if (classRosterOnly || isSubjectTeacher) {
        const editButton = document.createElement("button")
        editButton.type = "button"
        editButton.className = "pengurus-rincian-edit"
        editButton.textContent = startEditing ? "Selesai" : "Ubah"
        editButton.setAttribute("aria-label", startEditing ? "Selesai mengubah baris rincian" : "Ubah baris rincian")
        editButton.addEventListener("click", () => {
          const inputToToggle = labelInput || nameInput
          const editing = inputToToggle.readOnly
          if (labelInput) labelInput.readOnly = !editing
          nameInput.readOnly = !editing
          editButton.textContent = editing ? "Selesai" : "Ubah"
          editButton.setAttribute("aria-label", editing ? "Selesai mengubah baris rincian" : "Ubah baris rincian")
          if (editing) {
            inputToToggle.focus()
          } else {
            syncTextarea()
          }
        })
        actionCell.append(editButton)
      }

      const removeButton = document.createElement("button")
      removeButton.type = "button"
      removeButton.className = "pengurus-rincian-remove"
      removeButton.textContent = "Hapus"
      removeButton.setAttribute("aria-label", "Hapus baris rincian")
      removeButton.addEventListener("click", () => {
        tableRow.remove()
        syncTextarea()
      })
      actionCell.append(removeButton)

      if (labelCell) tableRow.append(labelCell)
      tableRow.append(nameCell, actionCell)
      body.append(tableRow)
      tableRow.addEventListener("input", syncTextarea)
    }

    const addButton = document.createElement("button")
    addButton.type = "button"
    addButton.className = "pengurus-rincian-add"
    addButton.textContent = "+ Tambah baris"
    addButton.addEventListener("click", () => {
      addRow(undefined, classRosterOnly)
      syncTextarea()
    })

    const initialRows = getRows()
    const desiredRows = Math.max(initialRows.length, isClassEntry ? 3 : 1)
    for (let index = 0; index < desiredRows; index++) {
      addRow(initialRows[index] || { label: "", name: "" })
    }
    editor.append(table, addButton)
    textarea.insertAdjacentElement("afterend", editor)
    textarea.style.display = "none"

    const updateVisibility = () => {
      fieldset.hidden = !isRelevant()
    }
    level?.addEventListener("change", updateVisibility)
    position?.addEventListener("input", updateVisibility)
    textarea.form?.addEventListener("submit", syncTextarea)
    updateVisibility()
  }

  const initPengurusAdmin = () => {
    initPengurusTree()
    initRincianEditor()
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPengurusAdmin)
  } else {
    initPengurusAdmin()
  }
})()
