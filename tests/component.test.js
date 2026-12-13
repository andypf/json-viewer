import { JsonViewer } from "../src/index.js"

globalThis.console.warn = jest.fn()

describe("JsonViewer", () => {
  it("should be defined", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    expect(jsonViewer).toBeDefined()
  })

  it("should use the exported JsonViewer class", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    expect(jsonViewer).toBeInstanceOf(JsonViewer)
  })

  it("should contain shadow root", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    expect(jsonViewer.shadowRoot).toBeDefined()
  })

  it("should contain styles", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    const hasAdoptedStyleSheet = (jsonViewer.shadowRoot.adoptedStyleSheets || []).length > 0
    const hasStyleElement = jsonViewer.shadowRoot.querySelector("style") !== null
    expect(hasAdoptedStyleSheet || hasStyleElement).toBe(true)
  })

  it("should set theme", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.theme = "default-light"
    expect(jsonViewer.options.theme).toEqual("default-light")
  })

  it("should log warning for invalid theme", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.theme = "test"
    expect(jsonViewer.options.theme).not.toEqual("test")
    expect(console.warn).toHaveBeenCalledWith(expect.anything(), expect.stringContaining("test not found"))
  })

  it("should set indent", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.indent = 4
    expect(jsonViewer.options.indent).toEqual(4)
  })
  it("should set indent as string", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.indent = "4"
    expect(jsonViewer.options.indent).toEqual(4)
  })
  it("should warn for invalid indent", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.indent = "test"
    expect(jsonViewer.options.indent).not.toEqual("test")
    expect(console.warn).toHaveBeenCalledWith(expect.anything(), expect.stringContaining("should be a positive number"))
  })

  it("should set expanded as number", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.expanded = 2
    expect(jsonViewer.options.expanded).toEqual(2)
  })

  it("should set expanded as boolean", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.expanded = true
    expect(jsonViewer.options.expanded).toEqual(true)
  })
  it("should set expanded number as string", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.expanded = "2"
    expect(jsonViewer.options.expanded).toEqual(2)
  })
  it("should set expanded boolean as string", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.expanded = "true"
    expect(jsonViewer.options.expanded).toEqual(true)
  })

  it("should warn for invalid expanded", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.expanded = "test"
    expect(jsonViewer.options.expanded).not.toEqual("test")
    expect(console.warn).toHaveBeenCalledWith(
      expect.anything(),
      expect.stringContaining("should be a boolean or a positive number")
    )
  })

  it("should set showDataTypes", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.showDataTypes = false
    expect(jsonViewer.options.showDataTypes).toEqual(false)
  })
  it("should set showDataTypes as string", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.showDataTypes = "false"
    expect(jsonViewer.options.showDataTypes).toEqual(false)
  })
  it("should warn for invalid showDataTypes", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.showDataTypes = "test"
    expect(jsonViewer.options.showDataTypes).not.toEqual("test")
    expect(console.warn).toHaveBeenCalledWith(expect.anything(), expect.stringContaining("should be a boolean"))
  })

  it("should set expandIconType", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.expandIconType = "arrow"
    expect(jsonViewer.options.expandIconType).toEqual("arrow")
  })
  it("should warn for invalid expandIconType", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.expandIconType = "test"
    expect(jsonViewer.options.expandIconType).not.toEqual("test")
    expect(console.warn).toHaveBeenCalledWith(
      expect.anything(),
      expect.stringContaining("should be one of arrow, square, circle")
    )
  })

  it("should set showCopy", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.showCopy = false
    expect(jsonViewer.options.showCopy).toEqual(false)
  })

  it("should set showCopy as string", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.showCopy = "false"
    expect(jsonViewer.options.showCopy).toEqual(false)
  })

  it("should warn for invalid showCopy", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.showCopy = "test"
    expect(jsonViewer.options.showCopy).not.toEqual("test")
    expect(console.warn).toHaveBeenCalledWith(expect.anything(), expect.stringContaining("should be a boolean"))
  })

  // It seems that the showDetails button is always in the active state by default,
  // even when json-viewer is initialized with show-data-types="false" and
  // show-size="false". In that scenario the button then requires two clicks
  // before it has the expected toggling effect.
  it("should not show details if show-data-types and show.size are false", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.setAttribute("show-toolbar", "true")
    jsonViewer.setAttribute("show-data-types", "false")
    jsonViewer.setAttribute("show-size", "false")
    expect(jsonViewer.shadowRoot.querySelector(".icon.info").classList).not.toContain("active")
  })

  it("should show details if show-data-types is true and show.size is false", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.setAttribute("show-toolbar", "true")
    jsonViewer.setAttribute("show-data-types", "true")
    jsonViewer.setAttribute("show-size", "false")
    expect(jsonViewer.shadowRoot.querySelector(".icon.info").classList).toContain("active")
  })

  it("should show details if show-data-types is false and show.size is true", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.setAttribute("show-toolbar", "true")
    jsonViewer.setAttribute("show-data-types", "false")
    jsonViewer.setAttribute("show-size", "true")
    expect(jsonViewer.shadowRoot.querySelector(".icon.info").classList).toContain("active")
  })

  it("should set preserveExpanded", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.preserveExpanded = true
    expect(jsonViewer.options.preserveExpanded).toEqual(true)
  })

  it("should set preserveExpanded as string", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.preserveExpanded = "true"
    expect(jsonViewer.options.preserveExpanded).toEqual(true)
  })

  it("should warn for invalid preserveExpanded", () => {
    console.warn = jest.fn()
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.preserveExpanded = "invalid"
    expect(jsonViewer.options.preserveExpanded).not.toEqual("invalid")
    expect(console.warn).toHaveBeenCalledWith(expect.anything(), expect.stringContaining("should be a boolean"))
  })

  it("should set showLink", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.showLink = false
    expect(jsonViewer.options.showLink).toEqual(false)
  })

  it("should set showLink as string", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.showLink = "false"
    expect(jsonViewer.options.showLink).toEqual(false)
  })

  it("should set showLineBreaks", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.showLineBreaks = true
    expect(jsonViewer.options.showLineBreaks).toEqual(true)
  })

  it("should set showLineBreaks as string", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.showLineBreaks = "true"
    expect(jsonViewer.options.showLineBreaks).toEqual(true)
  })

  it("should treat a present boolean attribute as true", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.setAttribute("show-toolbar", "")
    expect(jsonViewer.options.showToolbar).toEqual(true)
  })

  it("should support explicit false boolean attributes", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.setAttribute("show-toolbar", "true")
    jsonViewer.setAttribute("show-toolbar", "false")
    expect(jsonViewer.options.showToolbar).toEqual(false)
  })

  it("should treat a present expanded attribute as true", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.setAttribute("expanded", "")
    expect(jsonViewer.options.expanded).toEqual(true)
  })

  it("should reset an attribute to its default when removed", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.setAttribute("indent", "4")
    expect(jsonViewer.options.indent).toEqual(4)

    jsonViewer.removeAttribute("indent")
    expect(jsonViewer.options.indent).toEqual(2)
  })

  it("should clear the rendered data when data is set to null", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.showToolbar = true
    jsonViewer.data = { name: "John" }
    jsonViewer.search("John")
    expect(jsonViewer.shadowRoot.querySelector(".data-row")).not.toBeNull()
    expect(jsonViewer.shadowRoot.querySelector(".search-input").value).toBe("John")

    jsonViewer.data = null
    expect(jsonViewer.shadowRoot.querySelector(".data-row")).toBeNull()
    expect(jsonViewer.shadowRoot.querySelector(".search-input").value).toBe("")
  })

  it("should expose the current data through the data getter", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    const data = { name: "John" }
    jsonViewer.data = data
    expect(jsonViewer.data).toEqual(data)

    jsonViewer.data = null
    expect(jsonViewer.data).toBeNull()
  })

  it("should clear data when the data attribute is removed", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.setAttribute("data", '{"name":"John"}')
    expect(jsonViewer.shadowRoot.querySelector(".data-row")).not.toBeNull()

    jsonViewer.removeAttribute("data")
    expect(jsonViewer.shadowRoot.querySelector(".data-row")).toBeNull()
  })

  it("should abort an in-flight URL request when disconnected", () => {
    const originalFetch = global.fetch
    let signal

    global.fetch = jest.fn((url, options) => {
      signal = options.signal
      return new Promise(() => {})
    })

    try {
      const jsonViewer = document.createElement("andypf-json-viewer")
      jsonViewer.data = "https://example.com/data.json"

      expect(signal).toBeDefined()
      expect(signal.aborted).toBe(false)

      jsonViewer.disconnectedCallback()
      expect(signal.aborted).toBe(true)
    } finally {
      global.fetch = originalFetch
    }
  })

  it("should restart a pending URL request after reconnecting", async () => {
    const originalFetch = global.fetch
    const requests = []

    global.fetch = jest.fn((url, options) => {
      return new Promise((resolve) => {
        requests.push({ resolve, signal: options.signal })
      })
    })

    try {
      const jsonViewer = document.createElement("andypf-json-viewer")
      document.body.append(jsonViewer)
      jsonViewer.data = "https://example.com/data.json"
      expect(requests.length).toBe(1)

      jsonViewer.remove()
      expect(requests[0].signal.aborted).toBe(true)

      document.body.append(jsonViewer)
      expect(requests.length).toBe(2)

      requests[1].resolve({ ok: true, json: () => Promise.resolve({ name: "Loaded" }) })
      await new Promise((resolve) => setTimeout(resolve, 0))

      expect(jsonViewer.shadowRoot.querySelector(".data-row")).not.toBeNull()
    } finally {
      document.body.replaceChildren()
      global.fetch = originalFetch
    }
  })

  it("should expose expandAll, collapseAll, search and clearSearch", () => {
    const jsonViewer = document.createElement("andypf-json-viewer")
    jsonViewer.showToolbar = true
    jsonViewer.expanded = false
    jsonViewer.data = { a: { b: 1 } }

    const rootRow = jsonViewer.shadowRoot.querySelector(".data-row")
    expect(rootRow.classList.contains("expanded")).toBe(false)

    jsonViewer.expandAll()
    expect(rootRow.classList.contains("expanded")).toBe(true)

    jsonViewer.collapseAll()
    expect(rootRow.classList.contains("expanded")).toBe(false)

    jsonViewer.search("b")
    expect(jsonViewer.shadowRoot.querySelector(".search-input").value).toBe("b")
    expect(jsonViewer.shadowRoot.querySelectorAll(".match").length).toBeGreaterThan(0)

    jsonViewer.clearSearch()
    expect(jsonViewer.shadowRoot.querySelector(".search-input").value).toBe("")
    expect(jsonViewer.shadowRoot.querySelectorAll(".match").length).toBe(0)
  })
})
