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
    if (data !== undefined && data !== null) {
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
            onChange: ({ expanded, indent, showDetails }) => {
              const options = { expanded, indent }
              if (showDetails !== undefined) {
                options.showCopy = showDetails
                options.showSize = showDetails
                options.showDataTypes = showDetails
              }

              this.update(options)
            },
            onSearch: (searchTerm) => {
              if (dataRow) dataRow.update({ searchTerm })
            },
          })
        if (dataRow) toolbar.maxExpandLevel = dataRow.maxLevel
        containerElem.prepend(toolbar.element)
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

  this.update(options)
}

export default Container
