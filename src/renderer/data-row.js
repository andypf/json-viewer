import { dataType, isUrl } from "../data-helpers"

const DataRow = function ({
  key,
  value,
  expanded,
  indent,
  onToggleExpand,
  level = 0,
  path = "",
  expandedPaths = null,
  onPathToggle = null,
  expandEmpty = true,
  tooltipPool = null,
  searchOptimizer = null,
}) {
  const row = document.createElement("div")
  this.maxLevel = level
  this.selfMatch = false
  this.subtreeMatch = false

  // Build the current path for this node
  const currentPath = path ? `${path}.${key}` : key !== "" ? String(key) : ""

  const thisDataType = dataType(value)
  const hasChildren = thisDataType === "array" || thisDataType === "object"

  // Check if collection is empty
  const isEmpty = hasChildren && (thisDataType === "array" ? value.length === 0 : Object.keys(value).length === 0)

  // Check if this path should be expanded based on expandedPaths
  let isExpanded
  if (expandedPaths && currentPath) {
    isExpanded = expandedPaths.has(currentPath)
  } else {
    isExpanded = expanded === true || expanded > level
  }

  // Don't expand empty collections if expandEmpty is false
  if (isEmpty && expandEmpty === false) {
    isExpanded = false
  }

  let expandIcon, childrenRows, keyEl, valueEl

  // ROW CONTAINER
  row.className = `data-row ${isExpanded ? "expanded" : ""}`
  row.dataset.key = key
  row.dataset.level = level
  row.setAttribute("part", "row")
  if (level > 0) row.style.paddingLeft = `${indent * 5}px`

  const keyValueWrapper = document.createElement("span")
  keyValueWrapper.className = "key-value-wrapper"
  row.appendChild(keyValueWrapper)

  const toggleExpand = (expandAll = false) => {
    row.classList.toggle("expanded")
    const isNowExpanded = row.classList.contains("expanded")

    // Notify about path toggle for state preservation
    if (onPathToggle && currentPath) {
      onPathToggle(currentPath, isNowExpanded)
    }

    // If expandAll is true (shift-click), recursively expand/collapse all children
    if (expandAll && childrenRows) {
      childrenRows.forEach((childRow) => {
        const childElement = childRow.element
        if (isNowExpanded) {
          // Expand all children
          if (!childElement.classList.contains("expanded")) {
            childElement.classList.add("expanded")
            // Notify about path toggle for each child
            if (onPathToggle && childRow.currentPath) {
              onPathToggle(childRow.currentPath, true)
            }
          }
          // Recursively expand all descendants
          if (childRow.expandAll) {
            childRow.expandAll(true)
          }
        } else {
          // Collapse all children
          if (childElement.classList.contains("expanded")) {
            childElement.classList.remove("expanded")
            // Notify about path toggle for each child
            if (onPathToggle && childRow.currentPath) {
              onPathToggle(childRow.currentPath, false)
            }
          }
          // Recursively collapse all descendants
          if (childRow.expandAll) {
            childRow.expandAll(false)
          }
        }
      })
    }

    if (onToggleExpand) {
      if (isNowExpanded) {
        onToggleExpand(level + 1)
      } else {
        onToggleExpand(level)
      }
    }
  }

  // Expose expandAll method for recursive expansion
  this.expandAll = (shouldExpand) => {
    if (!hasChildren) return

    if (shouldExpand) {
      row.classList.add("expanded")
    } else {
      row.classList.remove("expanded")
    }

    // Notify about path toggle
    if (onPathToggle && currentPath) {
      onPathToggle(currentPath, shouldExpand)
    }

    // Recursively expand/collapse all children
    if (childrenRows) {
      childrenRows.forEach((childRow) => {
        if (childRow.expandAll) {
          childRow.expandAll(shouldExpand)
        }
      })
    }
  }

  // Store currentPath for access in expandAll
  this.currentPath = currentPath

  // EXPAND ICON
  if (hasChildren) {
    const expandIconWrapper = document.createElement("span")
    expandIconWrapper.className = "icon-wrapper"
    keyValueWrapper.appendChild(expandIconWrapper)

    // create the icon (i tag) using the DOM API
    expandIcon = document.createElement("span")
    expandIcon.className = `expand icon clickable`
    expandIcon.setAttribute("title", isExpanded ? "Collapse (Shift+Click for all)" : "Expand (Shift+Click for all)")
    expandIconWrapper.appendChild(expandIcon)

    expandIconWrapper.addEventListener("click", (event) => {
      toggleExpand(event.shiftKey)
    })
  }

  // KEY VALUE WRAPPER
  if (key !== null && key !== "") {
    // KEY
    const keyDataType = typeof key
    keyEl = document.createElement("span")
    keyEl.className = `key clickable ${keyDataType === "number" ? "number" : ""}`
    keyEl.textContent = keyDataType === "number" ? key : `${key}`
    keyEl.setAttribute("part", "key")
    keyEl.addEventListener("click", (event) => {
      toggleExpand(event.shiftKey)
    })
    keyValueWrapper.appendChild(keyEl)

    // COLON
    const colonEl = document.createElement("span")
    colonEl.classList.add("colon")
    colonEl.textContent = ":"
    keyValueWrapper.appendChild(colonEl)
  }

  if (hasChildren) {
    // OPENING PARENTHESIS
    const openingParenthesis = document.createElement("span")
    openingParenthesis.className = "opening-parenthesis"
    openingParenthesis.textContent = thisDataType === "array" ? "[" : "{"
    keyValueWrapper.appendChild(openingParenthesis)

    // ELLIPSIS
    const ellipsis = document.createElement("span")
    ellipsis.className = "ellipsis clickable"
    ellipsis.textContent = "..."
    ellipsis.addEventListener("click", (event) => {
      toggleExpand(event.shiftKey)
    })
    keyValueWrapper.appendChild(ellipsis)

    // CLOSING PARENTHESIS
    const closingParenthesis = document.createElement("span")
    closingParenthesis.className = "closing-parenthesis"
    closingParenthesis.textContent = thisDataType === "array" ? "]" : "}"

    // Add custom tooltip on hover using tooltip pool
    if (currentPath && tooltipPool) {
      closingParenthesis.addEventListener("mouseenter", () => {
        tooltipPool.show(currentPath, closingParenthesis)
      })
      closingParenthesis.addEventListener("mouseleave", () => {
        if (tooltipPool.isShowingFor(closingParenthesis)) {
          tooltipPool.hide()
        }
      })
    }

    keyValueWrapper.appendChild(closingParenthesis)

    // ITEMS SIZE
    const itemsSize = document.createElement("span")
    const length = thisDataType === "array" ? value.length : Object.keys(value).length
    itemsSize.className = "items-size"
    itemsSize.textContent = `${length} item${length === 1 ? "" : "s"}`
    keyValueWrapper.appendChild(itemsSize)

    // CHILDREN ROWS
    childrenRows = []

    const items = thisDataType === "array" ? value.map((v, i) => i) : Object.keys(value)
    items.forEach((key) => {
      const subRow = new DataRow({
        key,
        value: value[key],
        expanded,
        indent,
        expandEmpty,
        onToggleExpand,
        level: level + 1,
        path: currentPath,
        expandedPaths,
        onPathToggle,
        tooltipPool,
        searchOptimizer,
      })
      childrenRows.push(subRow)
      row.appendChild(subRow.element)
      this.maxLevel = Math.max(this.maxLevel, subRow.maxLevel)
    })

    // EXPANDED CLOSING PARENTHESIS
    const expandedClosingParenthesis = document.createElement("span")
    expandedClosingParenthesis.className = "closing-parenthesis"
    expandedClosingParenthesis.textContent = thisDataType === "array" ? "]" : "}"

    // Add custom tooltip on hover using tooltip pool
    if (currentPath && tooltipPool) {
      expandedClosingParenthesis.addEventListener("mouseenter", () => {
        tooltipPool.show(currentPath, expandedClosingParenthesis)
      })
      expandedClosingParenthesis.addEventListener("mouseleave", () => {
        if (tooltipPool.isShowingFor(expandedClosingParenthesis)) {
          tooltipPool.hide()
        }
      })
    }

    row.appendChild(expandedClosingParenthesis)
  } else {
    // VALUE
    let valueType = null
    if (!["nan", "NaN", "undefined", "null"].includes(thisDataType)) {
      valueType = document.createElement("span")
      valueType.className = `type`
      valueType.setAttribute("part", "value-type")
      valueType.textContent = thisDataType.toLowerCase()
    }

    const valueWrapper = document.createElement("span")
    valueWrapper.className = `value ${thisDataType.toLowerCase()}`
    valueWrapper.setAttribute("part", "value")
    valueEl = document.createElement("span")
    valueEl.className = "value-data"
    valueEl.setAttribute("part", "value-data")
    valueEl.textContent = thisDataType === "string" ? `"${value}"` : value
    if (valueType) valueWrapper.appendChild(valueType)
    valueWrapper.appendChild(valueEl)
    keyValueWrapper.appendChild(valueWrapper)

    // LINK ICON (only for http/https strings)
    if (thisDataType === "string" && isUrl(value)) {
      const linkIconWrapper = document.createElement("a")
      linkIconWrapper.className = "icon-wrapper link-icon-wrapper"
      linkIconWrapper.setAttribute("part", "link")
      linkIconWrapper.setAttribute("href", value)
      linkIconWrapper.setAttribute("target", "_blank")
      linkIconWrapper.setAttribute("rel", "noopener noreferrer")
      linkIconWrapper.setAttribute("title", "Open in new tab")
      linkIconWrapper.setAttribute("aria-label", "Open URL in new tab")

      const linkIcon = document.createElement("span")
      linkIcon.className = "link icon"
      linkIcon.textContent = "\u2197"
      linkIconWrapper.appendChild(linkIcon)

      keyValueWrapper.appendChild(linkIconWrapper)
    }
  }

  // COPY ICON
  const copyIcon = document.createElement("span")
  copyIcon.className = "copy icon"
  copyIcon.setAttribute("title", "Copy to clipboard")

  const copyIconWrapper = document.createElement("span")
  copyIconWrapper.className = "icon-wrapper"
  copyIconWrapper.setAttribute("part", "copy")
  copyIconWrapper.addEventListener("click", () => {
    // Read copyWithKey from container's data attribute for performance
    const container = row.closest(".container")
    const copyWithKey = container?.dataset.copyWithKey === "true"

    let textToCopy

    if (hasChildren) {
      // For objects/arrays: copy based on copyWithKey setting
      if (copyWithKey && key !== null && key !== "") {
        const keyText = typeof key === "number" ? key : `"${key}"`
        textToCopy = `${keyText}: ${JSON.stringify(value, null, indent)}`
      } else {
        textToCopy = JSON.stringify(value, null, indent)
      }
    } else {
      // For primitive values: copy based on copyWithKey setting
      let valueText
      if (value === null) {
        valueText = "null"
      } else if (value === undefined) {
        valueText = "undefined"
      } else if (typeof value === "string") {
        valueText = `"${value}"`
      } else {
        valueText = String(value)
      }

      if (copyWithKey && key !== null && key !== "") {
        const keyText = typeof key === "number" ? key : `"${key}"`
        textToCopy = `${keyText}: ${valueText}`
      } else {
        textToCopy = valueText
      }
    }

    navigator.clipboard.writeText(textToCopy)
  })
  copyIconWrapper.appendChild(copyIcon)
  keyValueWrapper.appendChild(copyIconWrapper)

  // this function highlights the search term using the optimized searcher
  const search = (searchTerm) => {
    if (!searchOptimizer) {
      // Fallback: no optimizer available
      this.selfMatch = false
      return false
    }

    // Set search term in optimizer (it caches the RegExp)
    searchOptimizer.setSearchTerm(searchTerm)

    // Collect elements to search
    const searchElements = []
    if (keyEl) searchElements.push(keyEl)
    if (valueEl) searchElements.push(valueEl)

    // Use the optimized highlighter
    const found = searchOptimizer.highlightInElements(searchElements)
    this.selfMatch = found

    // if the search term was found, expand the row and all of its ancestors
    if (found && !row.classList.contains("expanded")) {
      toggleExpand()
    }
    if (found) {
      // A match may be hidden inside several collapsed levels, so expand every
      // ancestor instead of only the direct parent row.
      let ancestor = row.parentElement && row.parentElement.closest(".data-row")
      while (ancestor) {
        ancestor.classList.add("expanded")
        ancestor = ancestor.parentElement && ancestor.parentElement.closest(".data-row")
      }
    }
    return found
  }

  // this function updates the icon based on the expanded state
  this.update = ({ expanded, indent, searchTerm, filterSearch }) => {
    if (indent !== undefined && level > 0) {
      row.style.paddingLeft = `${indent * 5}px`
    }

    if (expanded !== undefined) {
      isExpanded = expanded === true || expanded > level
      // Don't expand empty collections if expandEmpty is false
      if (isEmpty && expandEmpty === false) {
        isExpanded = false
      }
      row.classList.toggle("expanded", isExpanded)
      if (expandIcon) expandIcon.title = isExpanded ? "Collapse (Shift+Click for all)" : "Expand (Shift+Click for all)"
    }
    if (searchTerm !== undefined && searchTerm !== null) {
      search(searchTerm)
    }

    if (childrenRows) childrenRows.forEach((r) => r.update({ expanded, indent, searchTerm, filterSearch }))

    // A row is visible in filter mode when it matches itself or has a
    // descendant that matches. This keeps the path to every match visible.
    if (filterSearch !== undefined && searchTerm !== undefined) {
      const childMatch = childrenRows ? childrenRows.some((r) => r.subtreeMatch) : false
      this.subtreeMatch = Boolean(this.selfMatch || childMatch)
      const shouldHide = Boolean(filterSearch && searchTerm) && !this.subtreeMatch
      row.classList.toggle("search-hidden", shouldHide)
    }
  }

  this.element = row
}

export default DataRow
