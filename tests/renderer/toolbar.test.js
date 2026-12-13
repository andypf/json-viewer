import Toolbar from "../../src/renderer/toolbar"

describe("Toolbar", () => {
  it("should be defined", () => {
    expect(Toolbar).toBeDefined()
  })
  it("should render the toolbar node", () => {
    let root = document.createElement("div")
    const toolbar = new Toolbar({})
    root.appendChild(toolbar.element)
    expect(root.children[0].className).toBe("toolbar")
  })
  it("should render the refresh icon", () => {
    const toolbar = new Toolbar({})
    expect(toolbar.element.querySelector(".refresh.icon")).not.toBe(null)
  })
  it("should render the expand icon", () => {
    const toolbar = new Toolbar({})
    expect(toolbar.element.querySelector(".plus.icon")).not.toBe(null)
  })
  it("should render the collapse icon", () => {
    const toolbar = new Toolbar({})
    expect(toolbar.element.querySelector(".minus.icon")).not.toBe(null)
  })
  it("should render the indent icon", () => {
    const toolbar = new Toolbar({})
    expect(toolbar.element.querySelector(".indent.icon")).not.toBe(null)
  })
  it("should render the outdent icon", () => {
    const toolbar = new Toolbar({})
    expect(toolbar.element.querySelector(".outdent.icon")).not.toBe(null)
  })
  it("should render the details icon", () => {
    const toolbar = new Toolbar({})
    expect(toolbar.element.querySelector(".info.icon")).not.toBe(null)
  })
  it("should render the search input", () => {
    const toolbar = new Toolbar({})
    expect(toolbar.element.querySelector(".search-input")).toBeDefined()
  })
  it("should call the onChange and onSearch callbacks when refresh icon is clicked", () => {
    const onChange = jest.fn()
    const onSearch = jest.fn()
    const onFilterChange = jest.fn()
    const toolbar = new Toolbar({ onChange, onSearch, onFilterChange })
    toolbar.element.querySelector(".refresh.icon").click()
    expect(onChange).toHaveBeenCalledWith({ indent: 2, expanded: 1 })
    expect(onSearch).toHaveBeenCalledWith("")
    expect(onFilterChange).toHaveBeenCalledWith(false)
  })
  it("should call the onChange callback when expand icon is clicked", () => {
    const onChange = jest.fn()
    const toolbar = new Toolbar({ expanded: 0, onChange })
    toolbar.maxExpandLevel = 2
    toolbar.element.querySelector(".plus.icon").click()
    expect(onChange).toHaveBeenCalledWith({ expanded: 1 })
  })
  it("should call the onChange callback when collapse icon is clicked", () => {
    const onChange = jest.fn()
    const toolbar = new Toolbar({ expanded: 2, onChange })
    toolbar.maxExpandLevel = 2
    toolbar.element.querySelector(".minus.icon").click()
    expect(onChange).toHaveBeenCalledWith({ expanded: 1 })
  })
  it("should call the onChange callback when indent icon is clicked", () => {
    const onChange = jest.fn()
    const toolbar = new Toolbar({ indent: 2, onChange })
    toolbar.element.querySelector(".indent.icon").click()
    expect(onChange).toHaveBeenCalledWith({ indent: 3 })
  })
  it("should call the onChange callback when outdent icon is clicked", () => {
    const onChange = jest.fn()
    const toolbar = new Toolbar({ indent: 2, onChange })
    toolbar.element.querySelector(".outdent.icon").click()
    expect(onChange).toHaveBeenCalledWith({ indent: 1 })
  })
  it("should call the onChange callback when details icon is clicked", () => {
    const onChange = jest.fn()
    const toolbar = new Toolbar({ onChange, showDetails: true })
    toolbar.element.querySelector(".info.icon").click()
    expect(onChange).toHaveBeenCalledWith({ showDetails: false })
  })
  it("should call the onSearch callback when search input is changed", () => {
    const onSearch = jest.fn()
    const toolbar = new Toolbar({ onSearch })
    toolbar.element.querySelector(".search-input").value = "test"
    toolbar.element.querySelector(".search-input").dispatchEvent(new Event("input"))
    expect(onSearch).toHaveBeenCalledWith("test")
  })

  it("should set the search term programmatically", () => {
    const onSearch = jest.fn()
    const toolbar = new Toolbar({ onSearch })

    toolbar.setSearchTerm("test")
    expect(toolbar.element.querySelector(".search-input").value).toBe("test")
    expect(onSearch).toHaveBeenCalledWith("test")
  })

  it("should render search count, navigation and filter controls", () => {
    const toolbar = new Toolbar({})
    expect(toolbar.element.querySelector(".search-count")).not.toBeNull()
    expect(toolbar.element.querySelector(".search-nav.prev")).not.toBeNull()
    expect(toolbar.element.querySelector(".search-nav.next")).not.toBeNull()
    expect(toolbar.element.querySelector(".search-filter-toggle")).not.toBeNull()
  })

  it("should show the match count and enable navigation", () => {
    const toolbar = new Toolbar({})
    const prev = toolbar.element.querySelector(".search-nav.prev")
    const next = toolbar.element.querySelector(".search-nav.next")
    const count = toolbar.element.querySelector(".search-count")

    expect(prev.disabled).toBe(true)
    expect(next.disabled).toBe(true)
    expect(count.textContent).toBe("")

    toolbar.setSearchInfo({ current: -1, total: 3 })
    expect(count.textContent).toBe("3 matches")
    expect(prev.disabled).toBe(false)
    expect(next.disabled).toBe(false)

    toolbar.setSearchInfo({ current: 1, total: 3 })
    expect(count.textContent).toBe("2/3")

    toolbar.setSearchInfo({ current: 0, total: 1 })
    expect(count.textContent).toBe("1/1")

    toolbar.setSearchInfo()
    expect(count.textContent).toBe("")
    expect(prev.disabled).toBe(true)
    expect(next.disabled).toBe(true)
  })

  it("should call onNavigate when next/previous are clicked", () => {
    const onNavigate = jest.fn()
    const toolbar = new Toolbar({ onNavigate })
    toolbar.setSearchInfo({ total: 2 })

    toolbar.element.querySelector(".search-nav.next").click()
    expect(onNavigate).toHaveBeenCalledWith(1)

    toolbar.element.querySelector(".search-nav.prev").click()
    expect(onNavigate).toHaveBeenCalledWith(-1)
  })

  it("should navigate with Enter and Shift+Enter", () => {
    const onNavigate = jest.fn()
    const toolbar = new Toolbar({ onNavigate })
    const input = toolbar.element.querySelector(".search-input")

    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }))
    expect(onNavigate).toHaveBeenCalledWith(1)

    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", shiftKey: true, bubbles: true }))
    expect(onNavigate).toHaveBeenCalledWith(-1)
  })

  it("should clear the search with Escape", () => {
    const onSearch = jest.fn()
    const toolbar = new Toolbar({ onSearch })
    const input = toolbar.element.querySelector(".search-input")
    input.value = "test"

    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))
    expect(input.value).toBe("")
    expect(onSearch).toHaveBeenCalledWith("")
  })

  it("should toggle the search filter", () => {
    const onFilterChange = jest.fn()
    const toolbar = new Toolbar({ onFilterChange })
    const button = toolbar.element.querySelector(".search-filter-toggle")

    expect(button.getAttribute("aria-pressed")).toBe("false")
    button.click()
    expect(onFilterChange).toHaveBeenCalledWith(true)
    expect(button.getAttribute("aria-pressed")).toBe("true")
    expect(button.classList.contains("active")).toBe(true)

    button.click()
    expect(onFilterChange).toHaveBeenCalledWith(false)
    expect(button.getAttribute("aria-pressed")).toBe("false")
  })

  it("should start with the filter active when requested", () => {
    const toolbar = new Toolbar({ filterSearch: true })
    const button = toolbar.element.querySelector(".search-filter-toggle")
    expect(button.classList.contains("active")).toBe(true)
    expect(button.getAttribute("aria-pressed")).toBe("true")
  })
})
