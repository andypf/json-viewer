import DataRow from "./data-row"
import Toolbar from "./toolbar"
import TooltipPool from "./tooltip-pool"
import SearchOptimizer from "./search-optimizer"

function Container(root, options = {}) {
  const containerElem = document.createElement("div")
  containerElem.className = "container"
  containerElem.setAttribute("part", "container")
  containerElem.dataset.copyWithKey = "false" // Store as data attribute
  root.appendChild(containerElem)
  let dataRow = null
  let toolbar = null

  const cache = {}

  // Store expanded paths when preserveExpanded is enabled
  let expandedPaths = new Set()

  // Create tooltip pool for reusing tooltip across all rows
  const tooltipPool = new TooltipPool(root)

  // Create search optimizer for better search performance
  const searchOptimizer = new SearchOptimizer()

  // Search state (query, filter mode, matches and current navigation index)
  let currentSearchTerm = ""
  let searchFilterEnabled = false
  let searchMatches = []
  let currentMatchIndex = -1

  const updateSearchInfo = () => {
    if (toolbar) {
      toolbar.setSearchInfo({ current: currentMatchIndex, total: searchMatches.length })
    }
  }

  const collectSearchMatches = () => {
    searchMatches.forEach((el) => el.classList.remove("current-match"))
    searchMatches = [...containerElem.querySelectorAll(".match")]
    currentMatchIndex = -1
    updateSearchInfo()
  }

  const navigateSearch = (direction) => {
    if (searchMatches.length === 0) return

    if (currentMatchIndex >= 0 && searchMatches[currentMatchIndex]) {
      searchMatches[currentMatchIndex].classList.remove("current-match")
    }

    if (currentMatchIndex === -1) {
      currentMatchIndex = direction > 0 ? 0 : searchMatches.length - 1
    } else {
      currentMatchIndex = (currentMatchIndex + direction + searchMatches.length) % searchMatches.length
    }

    const match = searchMatches[currentMatchIndex]
    match.classList.add("current-match")

    // Make sure the match is visible, even if it was collapsed manually.
    let ancestor = match.closest(".data-row")
    while (ancestor) {
      ancestor.classList.add("expanded")
      ancestor = ancestor.parentElement && ancestor.parentElement.closest(".data-row")
    }

    if (typeof match.scrollIntoView === "function") {
      match.scrollIntoView({ block: "center", behavior: "smooth" })
    }

    updateSearchInfo()
  }

  const applySearch = (searchTerm) => {
    currentSearchTerm = searchTerm
    if (dataRow) {
      dataRow.update({ searchTerm, filterSearch: searchFilterEnabled })
    }
    collectSearchMatches()
  }

  const applyFilter = (enabled) => {
    searchFilterEnabled = enabled
    containerElem.classList.toggle("search-filter", enabled)
    if (dataRow) {
      dataRow.update({ searchTerm: currentSearchTerm, filterSearch: enabled })
    }
    collectSearchMatches()
  }

  this.update = ({
    data,
    expanded,
    indent,
    expandIconType,
    showDataTypes,
    showToolbar,
    showSize,
    showCopy,
    showLink,
    showLineBreaks,
    preserveExpanded,
    expandEmpty,
    copyWithKey,
  }) => {
    // Handle preserveExpanded option
    if (preserveExpanded !== undefined) {
      cache.preserveExpanded = preserveExpanded
    }

    // Handle expandEmpty option
    if (expandEmpty !== undefined) {
      cache.expandEmpty = expandEmpty
    }

    // Handle copyWithKey option
    if (copyWithKey !== undefined) {
      cache.copyWithKey = copyWithKey
      containerElem.dataset.copyWithKey = String(copyWithKey) // Update data attribute
    }

    // DATA
    if (data === null) {
      cache.dataComapreString = null
      if (dataRow) {
        dataRow.element.remove()
        dataRow = null
      }
      currentSearchTerm = ""
      searchMatches = []
      currentMatchIndex = -1
      if (toolbar) {
        toolbar.setSearchTerm("")
      }
      updateSearchInfo()
    } else if (data !== undefined) {
      const newDataCompareString = JSON.stringify(data)
      // if data has not changed, do nothing
      if (cache.dataComapreString !== newDataCompareString) {
        cache.dataComapreString = newDataCompareString

        // Callback to track expansion state changes
        const onPathToggle = cache.preserveExpanded
          ? (path, isExpanded) => {
              if (isExpanded) {
                expandedPaths.add(path)
              } else {
                expandedPaths.delete(path)
              }
            }
          : null

        dataRow = new DataRow({
          key: "",
          value: data,
          expanded,
          indent,
          expandEmpty: cache.expandEmpty !== undefined ? cache.expandEmpty : true,
          tooltipPool,
          searchOptimizer,
          onToggleExpand: (level) => {
            if (toolbar) toolbar.expanded = level
            cache.expanded = level
          },
          path: "",
          expandedPaths: cache.preserveExpanded ? expandedPaths : null,
          onPathToggle,
        })
        containerElem.replaceChildren(dataRow.element)
        if (cache.showToolbar && toolbar) {
          containerElem.prepend(toolbar.element)
          toolbar.maxExpandLevel = dataRow.maxLevel
          toolbar.refresh()
        }
      }
    }
    if (showToolbar !== undefined && cache.showToolbar !== showToolbar) {
      cache.showToolbar = showToolbar
      if (showToolbar) {
        if (!toolbar)
          toolbar = new Toolbar({
            expanded: cache.expanded,
            indent: cache.indent,
            filterSearch: searchFilterEnabled,
            onChange: ({ expanded, indent, showDetails }) => {
              const options = { expanded, indent }
              if (showDetails !== undefined) {
                options.showCopy = showDetails
                options.showSize = showDetails
                options.showDataTypes = showDetails
              }

              this.update(options)
            },
            onSearch: applySearch,
            onNavigate: navigateSearch,
            onFilterChange: applyFilter,
          })
        if (dataRow) toolbar.maxExpandLevel = dataRow.maxLevel
        containerElem.classList.toggle("search-filter", searchFilterEnabled)
        containerElem.prepend(toolbar.element)
        if (dataRow) applySearch(currentSearchTerm)
      } else {
        const element = containerElem.querySelector(".toolbar")
        if (element) element.remove()
      }
    }

    const propsToBeUpdated = {}
    // EXPANDED
    if (expanded !== undefined && cache.expanded !== expanded) {
      cache.expanded = expanded
      propsToBeUpdated.expanded = expanded
    }
    // INDENT
    if (indent !== undefined && cache.indent !== indent) {
      cache.indent = indent
      propsToBeUpdated.indent = indent
    }
    if (Object.keys(propsToBeUpdated).length > 0 && dataRow) {
      dataRow.update(propsToBeUpdated)
    }

    // SHOW COPY
    if (showCopy !== undefined && cache.showCopy !== showCopy) {
      cache.showCopy = showCopy
      containerElem.classList.toggle("show-copy", showCopy)
    }
    // SHOW LINK
    if (showLink !== undefined && cache.showLink !== showLink) {
      cache.showLink = showLink
      containerElem.classList.toggle("show-link", showLink)
    }
    // SHOW LINE BREAKS
    if (showLineBreaks !== undefined && cache.showLineBreaks !== showLineBreaks) {
      cache.showLineBreaks = showLineBreaks
      containerElem.classList.toggle("show-line-breaks", showLineBreaks)
    }
    // SHOW SIZE
    if (showSize !== undefined && cache.showSize !== showSize) {
      cache.showSize = showSize
      containerElem.classList.toggle("show-size", showSize)
      if (toolbar) {
        toolbar.updateShowDetails(cache.showSize || cache.showDataTypes)
      }
    }
    // SHOW DATA TYPES
    if (showDataTypes !== undefined && cache.showDataTypes !== showDataTypes) {
      cache.showDataTypes = showDataTypes
      containerElem.classList.toggle("show-data-types", showDataTypes)
      if (toolbar) {
        toolbar.updateShowDetails(cache.showSize || cache.showDataTypes)
      }
    }
    // EXPAND ICON TYPE
    if (expandIconType !== undefined && cache.expandIconType !== expandIconType) {
      containerElem.classList.add(`expand-icon-${expandIconType}`)
      containerElem.classList.remove(`expand-icon-${cache.expandIconType}`)
      cache.expandIconType = expandIconType
    }
  }

  this.expandAll = () => {
    if (!dataRow) return
    dataRow.expandAll(true)
    cache.expanded = dataRow.maxLevel
    if (toolbar) toolbar.expanded = dataRow.maxLevel
  }

  this.collapseAll = () => {
    if (!dataRow) return
    dataRow.expandAll(false)
    cache.expanded = 0
    if (toolbar) toolbar.expanded = 0
  }

  this.search = (term) => {
    if (toolbar) {
      toolbar.setSearchTerm(term)
    } else {
      applySearch(term)
    }
  }

  this.update(options)
}

export default Container
