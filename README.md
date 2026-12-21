# json-viewer

![Size](https://img.shields.io/badge/size-37.9KB-green.svg) ![Gzipped](https://img.shields.io/badge/gzipped-12.4KB-brightgreen.svg) [![License](https://img.shields.io/npm/l/%40andypf%2Fjson-viewer?color=yellow)](https://github.com/andypf/json-viewer/blob/main/LICENSE.md) ![Coverage Status](https://img.shields.io/badge/coverage-88.5%25-orange.svg) [![Version](https://img.shields.io/npm/v/%40andypf%2Fjson-viewer)](https://github.com/andypf/json-viewer/blob/main/LICENSE.md) ![Tools](https://img.shields.io/badge/tools-Shadow_DOM%2C_Web_Component%2C_React-red) [![Sponsor](https://img.shields.io/badge/sponsor-GitHub_Sponsors-ea4aaa?logo=github)](https://github.com/sponsors/andypf)

**json-viewer** is a modern JavaScript-based JSON data visualization tool designed with cutting-edge web technologies, including Web Components and Shadow DOM. This versatile tool empowers you to elegantly and attractively present JSON data within your web browser. It's well-suited for use in standalone web applications and seamlessly integrates with popular frameworks like React.

The packed size of this project is approximately **37.9KB** minified (**12.4KB gzipped**).
Please note that about one-third of this size is dedicated to the 46 predefined themes, allowing for rich visual customization.

> **Need editing?** [`@andypf/json-editor`](https://github.com/andypf/json-editor)
> ([npm](https://www.npmjs.com/package/@andypf/json-editor)) is the editable
> further development of **json-viewer**. It keeps the same themes and option
> vocabulary and adds inline editing, undo/redo and dirty-state tracking. It is
> a separate package, so **json-viewer** remains the leaner choice for read-only
> display. Try the
> [live playground](https://pfau-software.de/json-editor/demo/) or install it
> with `npm install @andypf/json-editor`.

![Demo Dark](doc/jsonViewer.png)

![Demo Light](doc/jsonViewer_light.png)

## Demo

For a live demonstration of **json-viewer**, please visit our [demo](https://pfau-software.de/json-viewer/demo/).

## Inspired by react-json-view

**json-viewer** is inspired by the functionality and user-friendliness of [react-json-view](https://github.com/mac-s-g/react-json-view). However, our mission was to make this feature-rich visualization tool accessible beyond the confines of React. We've taken the best ideas from react-json-view and implemented them in **json-viewer** to cater to a broader audience.

## Features

- Stylish visualization of JSON data.
- Supports usage in the browser and within React applications.
- Utilizes modern web technologies like Web Components and Shadow DOM.
- Easy integration into existing projects.
- Customizable presentation and configuration.
- Powerful search with match count, previous/next navigation and an optional
  filter mode that shows only matching rows and their path.

## Installation

### npm

You can easily install the **json-viewer** package using npm with the following commands:

```bash
npm install @andypf/json-viewer
```

Next, include it in your project:

```javascript
import "@andypf/json-viewer"
```

Now, you're ready to use it as a custom HTML tag within your web application:

```html
<andypf-json-viewer data='{"test": "Hello World"}'></andypf-json-viewer>
```

### Browser Integration

To use **json-viewer** in your web application, load json-viewer.js and embed your JSON object within an HTML element of your choice and initialize **json-viewer** as follows:

```html
<!doctype html>
<html>
  <head>
    <script src="https://pfau-software.de/json-viewer/dist/iife/index.js"></script>
  </head>
  <body>
    <andypf-json-viewer>{"name": "Helmut"}</andypf-json-viewer>
  </body>
</html>
```

## Usage

### As an HTML Element

To include the "json-viewer" element in your HTML, you can pass options as attributes:

```html
<andypf-json-viewer
  indent="2"
  expanded="true"
  theme="default-light"
  show-data-types="true"
  show-toolbar="false"
  expand-icon-type="arrow"
  show-copy="true"
  show-size="true"
  expand-empty="false"
  data='{"example": "data"}'
></andypf-json-viewer>
```

You can also provide the `data` option as the content of the "json-viewer" element:

```html
<andypf-json-viewer
  indent="2"
  expanded="true"
  theme="default-light"
  show-data-types="true"
  show-toolbar="false"
  expand-icon-type="square"
  show-copy="true"
  show-size="true"
>
  { "string": "this is a test ...", "integer": 42, "array":[ 1, 2, 3, "test", "NaN"], "float":3.14159,
  "string_number":"1234", "date": "Tue, Oct 17, 2023, 08:58 AM" }
</andypf-json-viewer>
```

You can also provide a URL to a JSON file as the 'data':

```html
<andypf-json-viewer
  data="https://microsoftedge.github.io/Demos/json-dummy-data/64KB.json"
  theme="monokai"
  expanded="2"
  show-toolbar="true"
></andypf-json-viewer>
```

### Using JavaScript API

If you prefer JavaScript, you can set the options programmatically:

```javascript
const jsonViewer = document.createElement("andypf-json-viewer")
jsonViewer.id = "json"
jsonViewer.expanded = 2
jsonViewer.indent = 2
jsonViewer.showDataTypes = true
jsonViewer.theme = "monokai"
jsonViewer.showToolbar = true
jsonViewer.showSize = true
jsonViewer.showCopy = true
jsonViewer.expandIconType = "square"
jsonViewer.expandEmpty = false
jsonViewer.data = { example: "data" }
```

### Integration with React

**json-viewer** can also be used as a React component in your React applications.

```js
import React from "react"
import JsonViewer from "@andypf/json-viewer/react"

// use the component in your app!
const MyComponent = () => <JsonViewer data={jsonObject} />
```

Or if you prefer a more customized approach:

```js
import React from "react"
import "@andypf/json-viewer"

const JsonViewer = ({ data, ...props }) => {
  const ref = React.useRef(null)

  React.useEffect(() => {
    if (ref.current) {
      ref.current.data = data
    }
  }, [data])
  return <andypf-json-viewer ref={ref} {...props} />
}

export default JsonViewer
```

## Options

| Option                                   | Type                           | Default Value   | Description                                                                                                                                                                           |
| ---------------------------------------- | ------------------------------ | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `indent`                                 | Number                         | 2               | The number of spaces used for indentation when rendering the JSON data.                                                                                                               |
| `expanded`                               | Number or Boolean              | 1               | The initial depth to which the JSON data is expanded. You can also set it to `true` to fully expand the data, or `false` to collapse it.                                              |
| `theme`                                  | String or JSON Object          | "default-light" | The theme used for styling the JSON viewer. You can provide a JSON object with custom CSS variables. There are many [predefined themes](#themes)                                      |
| `showDataTypes` (`show-data-types`)      | Boolean                        | true            | Whether to display data types (e.g., "string", "number") alongside the values.                                                                                                        |
| `showToolbar` (`show-toolbar`)           | Boolean                        | false           | Whether to display the toolbar with expand and indent options and a searchbar.                                                                                                        |
| `expandIconType` (`expand-icon-type`)    | String                         | "arrow"         | The type of icons used for expanding and collapsing JSON nodes. You can choose "square", "circle" or "arrow".                                                                         |
| `showCopy` (`show-copy`)                 | Boolean                        | true            | Whether to show the copy button to copy the JSON data to the clipboard.                                                                                                               |
| `showLink` (`show-link`)                 | Boolean                        | true            | Whether HTTP/HTTPS string values get an icon to open them in a new tab.                                                                                                               |
| `showLineBreaks` (`show-line-breaks`)    | Boolean                        | false           | Whether line breaks inside string values are displayed instead of being collapsed into spaces.                                                                                        |
| `copyWithKey` (`copy-with-key`)          | Boolean                        | false           | Whether to copy both key and value (`"key": value`) or just the value when clicking the copy button. When `false` (default), only the value is copied for backward compatibility.     |
| `showSize` (`show-size`)                 | Boolean                        | true            | Whether to display the size (number of characters) of the JSON data.                                                                                                                  |
| `expandEmpty` (`expand-empty`)           | Boolean                        | true            | Whether to automatically expand empty objects and arrays. When `false`, empty collections remain collapsed regardless of the `expanded` level, but can still be manually expanded.    |
| `preserveExpanded` (`preserve-expanded`) | Boolean                        | false           | Whether to preserve the expanded/collapsed state of nodes when the data is updated.                                                                                                   |
| `data`                                   | Stringified JSON or URL String | (Not specified) | The JSON data to be visualized. You can provide it as a stringified JSON or a URL string. Alternatively, you can pass the data via the API as an object or as content within the tag. |

### Attributes vs. properties

Every option can be set either as a property or as a kebab-case attribute:

```js
viewer.showDataTypes = false
viewer.setAttribute("show-data-types", "false")
```

Boolean attributes follow standard HTML semantics: their presence enables the option,
their absence disables it or falls back to the documented default.

```html
<!-- enabled -->
<andypf-json-viewer show-toolbar></andypf-json-viewer>

<!-- explicitly disabled -->
<andypf-json-viewer show-toolbar="false"></andypf-json-viewer>
```

Removing an attribute resets the option to its default value.

### Methods

```js
viewer.expandAll()
viewer.collapseAll()
viewer.search("needle")
viewer.clearSearch()
```

The component also exports the `JsonViewer` class and the list of available themes:

```js
import { JsonViewer, availableThemes } from "@andypf/json-viewer"
```

## Toolbar Functions

If the toolbar is enabled, users have access to the following functions:

- Reset: Restore the original view.
- Expand: Expand all levels by one (+1).
- Collapse: Collapse all levels by one (-1).
- Indent: Increase the indentation level by one (+1).
- Indent: Decrease the indentation level by one (-1).
- Search: Search for specific elements within the JSON.
- Search navigation: Shows the number of matches and lets you jump to the
  previous/next match with the arrow buttons, `Enter` (next) or
  `Shift+Enter` (previous).
- Search filter: The funnel button hides all rows that do not match the search
  and keeps the keys/structural rows leading to each match visible.
- Clear search: `Escape` clears the search and resets the highlighting.

## Themes

The "theme" option allows you to choose from various themes:

- apathyashes
- atelier-dune-light
- atelier-dune
- atlas
- bespin
- black-metal
- brewer
- bright
- brogrammer
- brushtrees-dark
- brushtrees
- chalk
- circus
- classic-dark
- classic-light
- codeschool
- cupcake
- cupertino
- darcula
- darktooth
- default-dark
- default-light
- dracula
- eighties
- embers
- flat
- fruit-soda
- github
- google-dark
- google-light
- grayscale-dark
- grayscale-light
- greenscreen
- gruvbox-dark-hard
- gruvbox-light-hard
- harmonic-dark
- harmonic-light
- heetch-light
- heetch
- helios
- hopscotch
- horizon-dark
- ia-dark
- ia-light
- icy
- isotope
- macintosh
- marrakesh
- materia
- material-lighter
- material
- mellow-purple
- mexico-light
- mocha
- monokai
- nord
- ocean
- one-light
- onedark
- papercolor-dark
- papercolor-light
- paraiso
- pico
- pop
- railscasts
- seti
- solarized-dark
- solarized-light
- spacemacs
- summerfruit-dark
- summerfruit-light
- tomorrow-night
- tomorrow
- tube
- twilight
- woodland
- zenburn

### Customizations

### Styling with CSS (Shadow DOM)

The viewer renders inside a shadow root, so global CSS selectors cannot reach its
internal elements. Use `::part()` or CSS custom properties instead:

```css
/* Style exposed parts */
andypf-json-viewer::part(key) {
  color: hotpink;
}
andypf-json-viewer::part(value-data) {
  word-break: normal;
  white-space: pre-wrap;
}

/* Common layout knobs */
andypf-json-viewer {
  --json-viewer-word-break: break-word; /* default: anywhere */
  --json-viewer-row-align: flex-start; /* default: flex-start */

  /* Theme colors can be overridden from the outside */
  --base00: #ffffff;
  --base05: #333333;
}
```

Available parts: `container`, `toolbar`, `row`, `key`, `value`, `value-data`,
`value-type`, `copy`, `link`.

### Custom Theme Customization

Tailor the visual theme to your preferences by crafting a JSON object with the following properties, based on the 16 fundamental colors outlined in the [Base16 styling](https://github.com/chriskempson/base16/blob/main/styling.md). Please note that not all colors are employed in this project:

- `base00`: Default Background
- `base01` (**unused**): Lighter Background (Reserved for status bars, line numbers, and folding marks)
- `base02`: Borders and Background for types NaN, null, and undefined
- `base03` (**unused**): Comments, Invisibles, Line Highlighting
- `base04`: Item Size
- `base05`: Default Foreground, Brackets, and Colons
- `base06` (**unused**): Light Foreground (Infrequently used)
- `base07`: Keys, Colons, and Brackets
- `base08`: Color for NaN
- `base09`: Ellipsis and String Values
- `base0A`: Regular Expressions and Null Values
- `base0B`: Floating-Point Values
- `base0C`: Number Keys
- `base0D`: Icons, Search Input, Date
- `base0E`: Booleans and Expanded Icons
- `base0F`: Integers

Custom theme objects are validated: only `base00`–`base0F` keys with valid CSS colors (or `var(--name)`) are accepted.

This versatile approach empowers you to create a tailored theme that aligns with your specific UI element requirements, giving you the freedom to fine-tune the visual experience of your JSON viewer.

Example:

```html
<andypf-json-viewer
  indent="2"
  expanded="true"
  show-data-types="true"
  show-toolbar="false"
  expand-icon-type="arrow"
  show-copy="true"
  show-size="true"
  theme='{"base00": "gray", "base01": "blue", "base02": "yellow", "base03": "orange", "base04": "red", "base05": "#9DA0A2", "base06": "#D2D5D7", "base07": "#F1F2F3", "base08": "#EF5253", "base09": "#E66B2B", "base0A": "#E4B51C", "base0B": "#7CC844", "base0C": "#52CBB0", "base0D": "#33A3DC", "base0E": "#A363D5", "base0F": "gray"}'
>
  {"string": "this is a test ...", "integer": 42, "array":[ 1, 2, 3, "test", "NaN"], "float":3.14159,
  "string_number":"1234", "date": "Tue, Oct 17, 2023, 08:58 AM"}
</andypf-json-viewer>
```

## Sponsor

If you find json-viewer useful, you can support its maintenance via
[GitHub Sponsors](https://github.com/sponsors/andypf).

If your company relies on it in production, a company sponsorship helps fund
bug fixes, compatibility updates and new features.

## Disclaimer

This is a personal open-source project maintained in my free time.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE.md) file for details.
