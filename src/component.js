// /**
//  * This component supports three ways to pass the source JSON:
//  * 1. via the "json" attribute,
//  *    <andypf-json-viewer json='{"name": "test"}'></andypf-json-viewer>
//  * 2. via the "json" property,
//  *    const jsonViewer = document.createElement("json-viewer");
//  *    jsonViewer.json = {name: "test"}
//  * 3. via content,
//  *    <andypf-json-viewer>{"name": "test"}</andypf-json-viewer>
//  **/

//#########################################NEW
import styles from "./styles.css"
import { themeStyles } from "./themes"
import { isUrl } from "./data-helpers"
import {
  validateBoolean,
  validateBooleanOrPositiveNumber,
  validatePositiveNumber,
  validateStringOrJson,
  validateString,
} from "./validator"
import Renderer from "./renderer/container"

const DEFAULT_PARAMS = {
  indent: 2,
  expanded: 1,
  theme: "default-light",
  showDataTypes: true,
  showToolbar: false,
  expandIconType: "arrow",
  showCopy: true,
  showSize: true,
  showLink: true,
  showLineBreaks: false,
  preserveExpanded: false,
  expandEmpty: true,
  copyWithKey: false,
  data: null,
}

const BOOLEAN_PARAMS = new Set([
  "showDataTypes",
  "showToolbar",
  "showCopy",
  "showSize",
  "showLink",
  "showLineBreaks",
  "preserveExpanded",
  "expandEmpty",
  "copyWithKey",
])

const PRESENCE_TRUE_PARAMS = new Set([...BOOLEAN_PARAMS, "expanded"])

const supportsConstructableStylesheets =
  typeof CSSStyleSheet !== "undefined" &&
  typeof CSSStyleSheet.prototype.replaceSync === "function" &&
  typeof ShadowRoot !== "undefined" &&
  "adoptedStyleSheets" in ShadowRoot.prototype

const baseStyleSheet = supportsConstructableStylesheets ? new CSSStyleSheet() : null
if (baseStyleSheet) {
  baseStyleSheet.replaceSync(styles)
}

export class JsonViewer extends HTMLElement {
  #shadowRoot
  #themeStyleSheet
  #themeStylesContainer
  #themeApplied = false
  #fetchController = null
  #pendingUrl = null
  #reloadOnConnect = false
  #options
  #contentData
  #renderer

  constructor() {
    super()

    this.#options = { ...DEFAULT_PARAMS }
    this.#shadowRoot = this.attachShadow({ mode: "open" })

    if (baseStyleSheet) {
      this.#themeStyleSheet = new CSSStyleSheet()
      this.#shadowRoot.adoptedStyleSheets = [baseStyleSheet, this.#themeStyleSheet]
    } else {
      const basicStyles = document.createElement("style")
      basicStyles.textContent = styles
      this.#themeStylesContainer = document.createElement("style")
      this.#shadowRoot.appendChild(basicStyles)
      this.#shadowRoot.appendChild(this.#themeStylesContainer)
    }

    // set default theme
    this.theme = this.#options.theme
    // initialize renderer
    this.#renderer = new Renderer(this.#shadowRoot, this.#options)
  }

  // component attributes
  static get observedAttributes() {
    // convert camelCase to kebab-case
    return Object.keys(DEFAULT_PARAMS).map((k) => k.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase())
  }

  #warn = (...args) => {
    console.warn(`JsonViewer${this.id ? ` (${this.id})` : ""}:`, ...args)
  }

  #abortPendingFetch = () => {
    if (this.#fetchController) {
      this.#fetchController.abort()
      this.#fetchController = null
    }
  }

  #validateAndUpdate = (propName, value, validatorFunc, allowedValues) => {
    try {
      value = validatorFunc(value)
      if (allowedValues && !allowedValues.includes(value)) {
        throw new Error(`should be one of ${allowedValues.join(", ")}`)
      }
      if (this.#options[propName] === value) return

      this.#options[propName] = value
      this.#render()
    } catch (e) {
      this.#warn(`Attribute ${propName}: ${e.message}`)
    }
  }

  set showDataTypes(value) {
    this.#validateAndUpdate("showDataTypes", value, validateBoolean)
  }

  set showToolbar(value) {
    this.#validateAndUpdate("showToolbar", value, validateBoolean)
  }

  set indent(newIndent) {
    this.#validateAndUpdate("indent", newIndent, validatePositiveNumber)
  }

  set expandIconType(name) {
    this.#validateAndUpdate("expandIconType", name, validateString, ["arrow", "square", "circle"])
  }

  set expanded(newExpanded) {
    this.#validateAndUpdate("expanded", newExpanded, validateBooleanOrPositiveNumber)
  }

  set showSize(newShowSize) {
    this.#validateAndUpdate("showSize", newShowSize, validateBoolean)
  }

  set showCopy(showCopy) {
    this.#validateAndUpdate("showCopy", showCopy, validateBoolean)
  }

  set showLink(showLink) {
    this.#validateAndUpdate("showLink", showLink, validateBoolean)
  }

  set showLineBreaks(showLineBreaks) {
    this.#validateAndUpdate("showLineBreaks", showLineBreaks, validateBoolean)
  }

  set preserveExpanded(value) {
    this.#validateAndUpdate("preserveExpanded", value, validateBoolean)
  }

  set expandEmpty(value) {
    this.#validateAndUpdate("expandEmpty", value, validateBoolean)
  }

  set copyWithKey(value) {
    this.#validateAndUpdate("copyWithKey", value, validateBoolean)
  }

  // validate and set theme
  // theme can be a string or an object
  // validationg theme is more complex than other attributes
  set theme(newTheme) {
    try {
      newTheme = validateStringOrJson(newTheme)
      // do nothing if the theme is the same and styles were already applied
      if (this.#options.theme === newTheme && this.#themeApplied) return

      const css = themeStyles(newTheme)
      if (this.#themeStyleSheet) {
        this.#themeStyleSheet.replaceSync(css)
      } else if (this.#themeStylesContainer) {
        this.#themeStylesContainer.textContent = css
      }

      this.#themeApplied = true
      this.#options.theme = newTheme
    } catch (e) {
      this.#warn(`Attribute theme: ${e.message}`)
    }
  }

  #loadFromUrl = (url) => {
    if (typeof fetch !== "function" || typeof AbortController === "undefined") {
      this.#warn("Attribute data: URL loading is not supported in this environment")
      return
    }

    this.#abortPendingFetch()
    this.#reloadOnConnect = false
    this.#pendingUrl = url

    const controller = new AbortController()
    this.#fetchController = controller

    fetch(url, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }
        return response.json()
      })
      .then((data) => {
        if (controller.signal.aborted) return
        this.#contentData = data
        this.#pendingUrl = null
        this.#render()
      })
      .catch((error) => {
        if (this.#fetchController !== controller) return
        if (error.name !== "AbortError") {
          this.#pendingUrl = null
          this.#warn(`Attribute data: failed to load ${url}: ${error.message}`)
        }
      })
      .finally(() => {
        if (this.#fetchController === controller) {
          this.#fetchController = null
        }
      })
  }

  // validate and set data
  // data can be a string or an object
  // validating data is more complex than other attributes
  set data(newData) {
    if (newData === null) {
      this.#abortPendingFetch()
      this.#pendingUrl = null
      this.#reloadOnConnect = false
      this.#options.data = null
      this.#contentData = null
      this.#render()
      return
    }

    try {
      newData = validateStringOrJson(newData)
      // build a string from the value to compare with the current data
      const newDataString = JSON.stringify(newData)
      // do nothing if the data is the same
      if (this.#options.data === newDataString) return
      this.#options.data = newDataString

      // A new value supersedes any request that is still in flight.
      this.#abortPendingFetch()

      if (isUrl(newData)) {
        this.#loadFromUrl(newData)
      } else {
        this.#pendingUrl = null
        this.#reloadOnConnect = false
        this.#contentData = newData
        this.#render()
      }
    } catch (e) {
      this.#warn(`Attribute data: ${e.message}`)
    }
  }

  get data() {
    return this.#contentData ?? null
  }

  expandAll() {
    this.#renderer.expandAll()
  }

  collapseAll() {
    this.#renderer.collapseAll()
  }

  search(term) {
    if (typeof term === "string") {
      this.#renderer.search(term)
    }
  }

  clearSearch() {
    this.#renderer.search("")
  }

  get options() {
    return this.#options
  }

  connectedCallback() {
    if (this.#reloadOnConnect && this.#pendingUrl) {
      this.#reloadOnConnect = false
      this.#loadFromUrl(this.#pendingUrl)
      return
    }

    const data = this.textContent
    if (data.trim()) {
      this.textContent = ""
      this.data = data
    }
  }

  disconnectedCallback() {
    if (this.#fetchController) {
      this.#reloadOnConnect = true
      this.#abortPendingFetch()
    }
  }

  attributeChangedCallback(name, _oldValue, newValue) {
    // convert kebab-case to camelCase
    const propName = name.replace(/-([a-z])/g, (g) => g[1].toUpperCase())

    if (newValue === null) {
      if (propName === "data") {
        this.data = null
        return
      }
      newValue = DEFAULT_PARAMS[propName]
    } else if (PRESENCE_TRUE_PARAMS.has(propName) && (newValue === "" || newValue === name)) {
      // Standard boolean attribute semantics: presence means true.
      newValue = "true"
    }

    this[propName] = newValue
  }

  #render = () => {
    // console.log("====================RENDER");

    this.#renderer.update({
      data: this.#contentData,
      expanded: this.#options.expanded,
      expandIconType: this.#options.expandIconType,
      indent: this.#options.indent,
      showDataTypes: this.#options.showDataTypes,
      showToolbar: this.#options.showToolbar,
      showSize: this.#options.showSize,
      showCopy: this.#options.showCopy,
      showLink: this.#options.showLink,
      showLineBreaks: this.#options.showLineBreaks,
      preserveExpanded: this.#options.preserveExpanded,
      expandEmpty: this.#options.expandEmpty,
      copyWithKey: this.#options.copyWithKey,
    })
  }
}

if (!customElements.get("andypf-json-viewer")) {
  customElements.define("andypf-json-viewer", JsonViewer)
}
