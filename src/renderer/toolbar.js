const Toolbar = function ({
  expanded,
  indent,
  onChange,
  onSearch,
  onNavigate,
  onFilterChange,
  filterSearch = false,
  showDetails,
}) {
  this.indent = indent || 2
  this.expanded = typeof expanded === "number" ? expanded : 2
  this.showDetails = showDetails !== false
  this.filterSearch = filterSearch === true
  this.maxExpandLevel = 0

  let searchInput
  let searchCount
  let prevButton
  let nextButton

  const toolbar = document.createElement("div")
  toolbar.className = "toolbar"
  toolbar.setAttribute("part", "toolbar")

  // OPTIONS
  const options = document.createElement("div")
  options.className = "options"
  toolbar.appendChild(options)

  // SEARCH WRAPPER
  const searchWrapper = document.createElement("div")
  searchWrapper.className = "search-wrapper"
  toolbar.appendChild(searchWrapper)

  // REFRESH BUTTON
  const refreshButton = document.createElement("button")
  refreshButton.type = "button"
  refreshButton.className = "icon-wrapper"
  refreshButton.setAttribute("title", "Reset to defaults")
  refreshButton.setAttribute("aria-label", "Reset to defaults")
  options.appendChild(refreshButton)
  const refreshIcon = document.createElement("span")
  refreshIcon.className = "icon refresh"
  refreshIcon.setAttribute("aria-hidden", "true")
  refreshButton.onclick = () => this.refresh()
  refreshButton.appendChild(refreshIcon)

  // EXPAND BUTTON
  const expandButton = document.createElement("button")
  expandButton.type = "button"
  expandButton.className = "icon-wrapper"
  expandButton.setAttribute("title", "Expand")
  expandButton.setAttribute("aria-label", "Expand one level")
  options.appendChild(expandButton)
  const expandIcon = document.createElement("span")
  expandIcon.className = "icon plus"
  expandIcon.setAttribute("aria-hidden", "true")
  expandButton.appendChild(expandIcon)
  expandButton.onclick = () => {
    if (this.expanded < this.maxExpandLevel) this.expanded += 1
    onChange({ expanded: this.expanded })
  }

  // COLLAPSE BUTTON
  const collapseButton = document.createElement("button")
  collapseButton.type = "button"
  collapseButton.className = "icon-wrapper"
  collapseButton.setAttribute("title", "Collapse")
  collapseButton.setAttribute("aria-label", "Collapse one level")
  options.appendChild(collapseButton)

  const collapseIcon = document.createElement("span")
  collapseIcon.className = "icon minus"
  collapseIcon.setAttribute("aria-hidden", "true")
  collapseButton.appendChild(collapseIcon)
  collapseButton.onclick = () => {
    if (this.expanded > this.maxExpandLevel) this.expanded = this.maxExpandLevel
    if (this.expanded > 0) this.expanded -= 1
    onChange({ expanded: this.expanded })
  }

  // INDENT BUTTON
  const indentButton = document.createElement("button")
  indentButton.type = "button"
  indentButton.className = "icon-wrapper"
  indentButton.setAttribute("title", "Increase indent")
  indentButton.setAttribute("aria-label", "Increase indent")
  options.appendChild(indentButton)
  const indentIcon = document.createElement("span")
  indentIcon.className = "icon indent"
  indentIcon.setAttribute("aria-hidden", "true")
  indentButton.onclick = () => {
    this.indent += 1
    onChange({ indent: this.indent })
  }
  indentButton.appendChild(indentIcon)

  // OUTDENT BUTTON
  const outdentButton = document.createElement("button")
  outdentButton.type = "button"
  outdentButton.className = "icon-wrapper"
  outdentButton.setAttribute("title", "Decrease indent")
  outdentButton.setAttribute("aria-label", "Decrease indent")
  options.appendChild(outdentButton)
  const outdentIcon = document.createElement("span")
  outdentIcon.className = "icon outdent"
  outdentIcon.setAttribute("aria-hidden", "true")
  outdentButton.onclick = () => {
    this.indent -= 1
    onChange({ indent: this.indent })
  }
  outdentButton.appendChild(outdentIcon)

  // INFO BUTTON
  const infoButton = document.createElement("button")
  infoButton.type = "button"
  infoButton.className = "icon-wrapper"
  infoButton.setAttribute("title", "Toggle details")
  infoButton.setAttribute("aria-label", "Toggle details")
  infoButton.setAttribute("aria-pressed", this.showDetails ? "true" : "false")
  options.appendChild(infoButton)
  const infoIcon = document.createElement("span")
  infoIcon.className = `icon info ${this.showDetails ? "active" : ""}`
  infoIcon.setAttribute("aria-hidden", "true")
  infoButton.onclick = () => {
    infoIcon.classList.toggle("active")
    this.showDetails = !this.showDetails
    infoButton.setAttribute("aria-pressed", this.showDetails ? "true" : "false")
    onChange({
      showDetails: this.showDetails,
    })
  }
  infoButton.appendChild(infoIcon)

  // SEARCH INPUT
  const searchIcon = document.createElement("span")
  searchIcon.className = "icon search"
  searchWrapper.appendChild(searchIcon)
  searchInput = document.createElement("input")
  searchInput.className = "search-input"
  searchInput.placeholder = "Search"
  searchInput.oninput = (e) => {
    onSearch(e.target.value)
  }
  searchInput.onkeydown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault()
      if (onNavigate) onNavigate(e.shiftKey ? -1 : 1)
    } else if (e.key === "Escape") {
      searchInput.value = ""
      onSearch("")
    }
  }
  searchWrapper.appendChild(searchInput)

  // SEARCH MATCH COUNT
  searchCount = document.createElement("span")
  searchCount.className = "search-count"
  searchCount.setAttribute("aria-live", "polite")
  searchWrapper.appendChild(searchCount)

  // PREVIOUS / NEXT MATCH
  prevButton = document.createElement("button")
  prevButton.type = "button"
  prevButton.className = "search-button search-nav prev"
  prevButton.setAttribute("title", "Previous match")
  prevButton.setAttribute("aria-label", "Previous match")
  prevButton.textContent = "\u2039"
  prevButton.onclick = () => {
    if (onNavigate) onNavigate(-1)
  }
  searchWrapper.appendChild(prevButton)

  nextButton = document.createElement("button")
  nextButton.type = "button"
  nextButton.className = "search-button search-nav next"
  nextButton.setAttribute("title", "Next match (Enter)")
  nextButton.setAttribute("aria-label", "Next match")
  nextButton.textContent = "\u203A"
  nextButton.onclick = () => {
    if (onNavigate) onNavigate(1)
  }
  searchWrapper.appendChild(nextButton)

  // FILTER TOGGLE
  const filterButton = document.createElement("button")
  filterButton.type = "button"
  filterButton.className = "search-button search-filter-toggle"
  filterButton.setAttribute("title", "Show only matching rows")
  filterButton.setAttribute("aria-label", "Show only matching rows")
  filterButton.setAttribute("aria-pressed", String(this.filterSearch))
  filterButton.classList.toggle("active", this.filterSearch)
  filterButton.onclick = () => {
    this.filterSearch = !this.filterSearch
    filterButton.classList.toggle("active", this.filterSearch)
    filterButton.setAttribute("aria-pressed", String(this.filterSearch))
    if (onFilterChange) onFilterChange(this.filterSearch)
  }
  const filterIcon = document.createElement("span")
  filterIcon.className = "filter icon"
  filterIcon.setAttribute("aria-hidden", "true")
  filterButton.appendChild(filterIcon)
  searchWrapper.appendChild(filterButton)

  this.setSearchInfo = ({ current = -1, total = 0 } = {}) => {
    if (total > 0) {
      searchCount.textContent = current >= 0 ? `${current + 1}/${total}` : `${total} match${total === 1 ? "" : "es"}`
    } else {
      searchCount.textContent = ""
    }
    const disabled = total <= 0
    prevButton.disabled = disabled
    nextButton.disabled = disabled
  }
  this.setSearchInfo()

  this.setSearchTerm = (term) => {
    if (searchInput) searchInput.value = term
    if (onSearch) onSearch(term)
  }

  this.refresh = () => {
    this.expanded = 1
    this.indent = 2
    if (searchInput) searchInput.value = ""
    this.filterSearch = false
    filterButton.classList.remove("active")
    filterButton.setAttribute("aria-pressed", "false")
    if (onFilterChange) onFilterChange(false)
    this.setSearchInfo()
    onChange({ indent: 2, expanded: 1 })
    onSearch("")
  }

  this.updateShowDetails = (value) => {
    this.showDetails = value
    infoButton.setAttribute("aria-pressed", this.showDetails ? "true" : "false")
    if (this.showDetails) {
      infoIcon.classList.add("active")
    } else {
      infoIcon.classList.remove("active")
    }
  }
  this.element = toolbar
}

export default Toolbar
