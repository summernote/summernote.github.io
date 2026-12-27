---
layout: doc
bodyClass: doc
title: Deep dive
description: Customize Summernote's modules, toolbar and plugins to get your very own version
permalink: /deep-dive/
menu: true
---

This page is the reference for the options, API, callbacks and module system of Summernote {{ site.version }}. If you are new to Summernote, read [Getting started](/getting-started/) first.

## What changed in 0.10.2

These are the changes that you are most likely to notice when you update from 0.10.1:

- `preventDefault()` in `onPaste` also stops an image file. If you call it for every paste, images can no longer be pasted. See [onPaste](#onpaste) for a way to keep them.
- `disableDragAndDrop` refuses what is dropped from outside of the editor. See [Disable drag and drop](#disable-drag-and-drop).
- `onCodeviewToggled` is also called for Esc, and the callbacks of the code view are called once for each change.
- `prettifyHtml` keeps the line breaks in a `<pre>` and between words.
- Links made by AutoLink follow `linkAddNoReferrer` and `linkAddNoOpener`.
- Enter, paste and line commands keep `<section>`, `<figure>`, `<form>` and similar elements whole, and put paragraphs into them.
- The toolbar works with the keyboard. Tab stops at it once, and the arrow keys move inside of it.
- The `summernote.*` events also reach listeners added with `addEventListener`. If your page passes them on as native events itself, it now gets them twice.
- The Bootstrap 5 and Lite versions have a [dark mode](#colors-and-dark-mode).

The [release notes of v0.10.2](https://github.com/summernote/summernote/releases/tag/v0.10.2) list all the changes.

## What changed in 0.10.1

These are the changes that you are most likely to notice when you update from 0.10.0:

- `tabDisable` now does what its name says, and its default is `true`. If you set it, use the opposite value to keep what you have. See [Tab key](#disable-tab).
- Formatting writes the same HTML in every browser. Bold and the other toggles turn off only if all of the selection has them.
- HTML from Word, Excel, Outlook, Google Docs and Google Sheets is cleaned when it is pasted. See [Pasting](#clean-paste).
- Cells of a table can be selected with the mouse, merged and split. If you set `popover.table`, [add the two new buttons](#custom-toolbar-popover) to it.
- Links to `javascript:` and `vbscript:` URLs are no longer created. See [XSS protection](#xss-protection-for-codeview).
- `reset` also clears an editor that was made from a `<div>`. See [reset](#reset).
- Undo has a separate step for `code(html)`, the code view, AutoLink, `replace`, a hint and resizing an image.

The [release notes of v0.10.1](https://github.com/summernote/summernote/releases/tag/v0.10.1) list all the changes.

## What changed in 0.10.0

These are the changes that you are most likely to notice when you update:

- Leaving the code view and `pasteHTML` remove event handlers, `javascript:` URLs, `srcdoc` and iframes that are not in the whitelist. See [XSS protection](#xss-protection-for-codeview).
- Dropped HTML is reduced to a list of allowed tags and attributes. A disabled editor no longer accepts drops.
- Undo has a separate step for the text typed before a command, Enter or a paste.
- `onCreateLink` gets the URL as it was entered. It has to add `http://` or `mailto:` itself. See [onCreateLink](#oncreatelink).
- `onApplyCustomStyle` gets the tag name as a new last argument. See [onApplyCustomStyle](#onapplycustomstyle).
- Links to email addresses and phone numbers are `mailto:a@b.c` and `tel:123`, without `//`.
- The Bootstrap 5 and Lite versions support jQuery 4.
- The npm package includes type declarations. TypeScript projects need `@types/jquery` and no longer need `@types/summernote`.
- The npm package contains only `dist` and `src`. Load plugins and languages from `dist/plugin` and `dist/lang`.

The [release notes of v0.10.0](https://github.com/summernote/summernote/releases/tag/v0.10.0) list all the changes.

## Options

Pass options when you create the editor. They are read only once: to change them later, call `$('#summernote').summernote('destroy')` and create the editor again.

{% highlight javascript %}
$('#summernote').summernote({
  height: 300,
  minHeight: 100,
  maxHeight: 500,
  focus: true
});
{% endhighlight %}

To change a default for every editor on the page, set it on `$.summernote.options` before you create the editors.

{% highlight javascript %}
$.summernote.options.height = 300;
{% endhighlight %}

An object or array that you pass replaces the whole default value. For example, a `toolbar` of your own replaces all the default groups, and a `keyMap` needs both `pc` and `mac`. The only exception is `icons`, which is merged with the defaults.

### Editor {#options-editor}

| Option | Type | Default | Meaning |
|---|---|---|---|
| `width` | Number or String | `null` | Width of the editor in pixels. Not used in air mode. |
| `height` | Number or String | `null` | Height of the editing area in pixels. With `null` it grows with the content. Not used in air mode. |
| `minHeight` | Number | not set | Minimum height of the editing area in pixels. Not used in air mode. |
| `maxHeight` | Number | not set | Maximum height of the editing area in pixels. Not used in air mode. |
| `focus` | Boolean | `false` | Focus the editor after it is created. |
| `airMode` | Boolean | `false` | Edit without a toolbar. A popover with buttons appears when text is selected. |
| `overrideContextMenu` | Boolean | `false` | In air mode, a right click opens the popover instead of the menu of the browser. |
| `lang` | String | `'en-US'` | Language of the editor. Load its file from `dist/lang` first. |
| [`placeholder`](#custom-placeholder) | String | `null` | HTML to show while the editor is empty. |
| [`inheritPlaceholder`](#custom-placeholder) | Boolean | `false` | Use the `placeholder` attribute of the original element. |
| `maxTextLength` | Number | `0` | Maximum number of characters. `0` means no limit. |
| [`spellCheck`](#disable-spellchecking) | Boolean | `true` | Let the browser check the spelling. |
| [`disableGrammar`](#disable-grammarly-browser-addon) | Boolean | `false` | Turn off the Grammarly browser extension in the editor. |
| `disableResizeEditor` | Boolean | not set | Do not resize the editor by dragging the status bar. |
| [`disableDragAndDrop`](#disable-drag-and-drop) | Boolean | not set | Turn off the drop area of the editor, and refuse what is dropped from outside of it. |
| `historyLimit` | Number | `200` | Maximum number of undo steps. |
| `recordEveryKeystroke` | Boolean | `false` | Record an undo step for every key instead of for a stretch of typing. |
| `textareaAutoSync` | Boolean | `true` | Has no effect. A `<textarea>` always gets the content of its editor. Changes in the code view follow when the user leaves it. |

### Toolbar and popovers {#options-toolbar}

| Option | Type | Default | Meaning |
|---|---|---|---|
| [`toolbar`](#custom-toolbar-popover) | Array or `false` | [see below](#custom-toolbar-popover) | Groups of buttons in the toolbar. `false` or `[]` hides the toolbar. |
| `toolbarPosition` | String | `'top'` | Put the toolbar at the `'top'` or at the `'bottom'` of the editor. |
| `toolbarContainer` | Selector, Element or jQuery | not set | Move the toolbar into this element. |
| `followingToolbar` | Boolean | `false` | Keep the toolbar in view while the page scrolls. |
| `otherStaticBar` | Selector, Element or jQuery | `''` | A fixed bar at the top of the page. The following toolbar stays below it. |
| [`popover`](#custom-toolbar-popover) | Object | [see below](#custom-toolbar-popover) | Groups of buttons in the `image`, `link`, `table` and `air` popovers. |
| `popatmouse` | Boolean | `true` | Show the image popover at the mouse pointer instead of at the corner of the image. |
| [`buttons`](#using-button-with-options) | Object | `{}` | Your own buttons, by name. |
| [`icons`](#custom-icons) | Object | [settings.ts]({{ site.repository }}/blob/v{{ site.version }}/src/js/settings.ts) | Class names or markup of the icons. |
| `tooltip` | Boolean or String | `'auto'` | Show tooltips on buttons. `'auto'` shows them except on touch devices. |
| `container` | Selector, Element or jQuery | `null` | Where to add popovers, tooltips and dialogs. `null` means the editor. |
| `codeviewKeepButton` | Boolean | `false` | Has no effect as an option of the editor. Set it on a [button of your own](#define-button) to keep that button enabled in the code view. |

### Styles, fonts and tables {#options-styles}

| Option | Type | Default | Meaning |
|---|---|---|---|
| [`styleTags`](#custom-styles) | Array | `['p', 'blockquote', 'pre', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6']` | Items of the style dropdown. |
| `styleWithCSS` | Boolean | `false` | Format text with CSS instead of tags such as `<b>` and `<font>`. |
| [`fontNames`](#custom-fontnames) | Array | 11 common fonts | Items of the font dropdown. |
| [`fontNamesIgnoreCheck`](#custom-fontnames) | Array | `[]` | Fonts to list without checking that they are installed. |
| [`addDefaultFonts`](#custom-fontnames) | Boolean | `true` | Also list the installed fonts of the `font-family` that the editing area has from CSS. |
| [`fontSizes`](#custom-font-sizes) | Array | `['8', '9', '10', '11', '12', '14', '18', '24', '36']` | Items of the font size dropdown. |
| [`fontSizeUnits`](#custom-font-size-units) | Array | `['px', 'pt']` | Items of the font size unit dropdown. |
| [`lineHeights`](#custom-line-heights) | Array | `['1.0', '1.2', '1.4', '1.5', '1.6', '1.8', '2.0', '3.0']` | Items of the line height dropdown. |
| `colors` | Array of arrays | 8 rows of 8 colors | Colors of the palette, by row. |
| `colorsName` | Array of arrays | 8 rows of 8 names | Names of the colors, in the same order. |
| `colorButton` | Object | `{ foreColor: '#000000', backColor: '#FFFF00' }` | The colors that the color button applies at first. |
| `tableClassName` | String or Array | `'table table-bordered'` | Class names of a new table. |
| `insertTableMaxSize` | Object | `{ col: 10, row: 10 }` | Largest table that the table button offers. |

### Links, images and dialogs {#options-links}

| Option | Type | Default | Meaning |
|---|---|---|---|
| [`linkTargetBlank`](#link-dialog) | Boolean | `true` | Check "Open in new window" for a new link, and open links made by AutoLink in a new window. |
| [`disableLinkTarget`](#link-dialog) | Boolean | not set | Remove "Open in new window" from the link dialog. |
| [`linkAddNoReferrer`](#link-dialog) | Boolean | `false` | Add `rel="noreferrer"` to links that open in a new window. |
| [`linkAddNoOpener`](#link-dialog) | Boolean | `false` | Add `rel="noopener"` to links that open in a new window. |
| [`onCreateLink`](#oncreatelink) | Function | not set | Change the URL of a link before it is created. |
| `showDomainOnlyForAutolink` | Boolean | `false` | Show only the domain when a typed URL becomes a link. |
| `acceptImageFileTypes` | String | `'image/*'` | The `accept` attribute of the file input in the image dialog. |
| `maximumImageFileSize` | Number | `null` | Maximum size in bytes of an image that is added as a data URL. |
| `allowClipboardImagePasting` | Boolean | `true` | Insert image files from the clipboard. |
| [`cleanPaste`](#clean-paste) | Boolean | `true` | Clean HTML that is pasted from office applications. |
| `disableResizeImage` | Boolean | not set | Do not resize images by dragging their corner. |
| [`dialogsInBody`](#dialogs) | Boolean | `false` | Add the dialogs to `<body>` instead of the editor. |
| [`dialogsFade`](#dialogs) | Boolean | `false` | Fade the dialogs in and out. |

### Keyboard and typing {#options-keyboard}

| Option | Type | Default | Meaning |
|---|---|---|---|
| [`shortcuts`](#disable-shortcuts) | Boolean | `true` | Turn on the keyboard shortcuts of the editor, and its own handling of Enter and Tab. |
| `keyMap` | Object | [settings.ts]({{ site.repository }}/blob/v{{ site.version }}/src/js/settings.ts) | The method to call for each shortcut, in `pc` and `mac`. |
| [`tabDisable`](#disable-tab) | Boolean | `true` | `true`: Tab leaves the editor. `false`: Tab indents. |
| [`tabSize`](#disable-tab) | Number | `4` | Number of spaces that Tab inserts. Used only with `tabDisable: false`. |
| [`blockquoteBreakingLevel`](#blockquote-breaking-level) | Number | `2` | How Enter leaves a quote: `0`, `1` or `2`. |
| [`hint`](#hints-and-replacements) | Object or Array | not set | Suggestions while typing, such as mentions or emoji. |
| [`hintMode`](#hints-and-replacements) | String | `'word'` | Match a hint with the last `'word'`, or with several `'words'`. |
| [`hintSelect`](#hints-and-replacements) | String | `'after'` | Where the caret goes: at the end of the inserted hint (`'after'`), or outside of it (`'next'`). |
| [`hintDirection`](#hints-and-replacements) | String | `'bottom'` | Show the hints at the `'bottom'` or at the `'top'` of the text. |
| [`replace`](#hints-and-replacements) | Object | not set | Replace words while typing. |

### Code view {#options-codeview}

| Option | Type | Default | Meaning |
|---|---|---|---|
| [`codeviewFilter`](#xss-protection-for-codeview) | Boolean | `true` | Remove code that can run scripts. Keep it on. |
| [`codeviewFilterRegex`](#xss-protection-for-codeview) | RegExp | [see below](#xss-protection-for-codeview) | The tags to remove. |
| [`codeviewIframeFilter`](#xss-protection-for-codeview) | Boolean | `true` | Remove iframes from hosts that are not in the whitelist. |
| [`codeviewIframeWhitelistSrc`](#xss-protection-for-codeview) | Array | `[]` | Hosts to allow in iframes, in addition to the default ones. |
| [`codeviewIframeWhitelistSrcBase`](#xss-protection-for-codeview) | Array | 10 video and social media hosts | The default hosts. Replace it to allow fewer. |
| `codemirror` | Object | `{ mode: 'text/html', htmlMode: true, lineNumbers: true }` | Options of CodeMirror 5, if the page loads it. |
| `prettifyHtml` | Boolean | not set | Add line breaks between blocks in the code view, and remove them when leaving it. Line breaks in a `<pre>` and between words stay. Up to 0.10.1, all line breaks were removed. |

### Extensions {#options-extensions}

| Option | Type | Default | Meaning |
|---|---|---|---|
| [`callbacks`](#callbacks) | Object | `{}` | Functions to call on events of the editor. |
| [`modules`](#module-with-options) | Object | the built-in modules | The modules of the editor. |

<div id="customization"></div>

## Initialization options

This section shows how to use the options that need more than one line.

### Custom toolbar, popover

Set the buttons of the toolbar with the `toolbar` option.

{% highlight javascript %}
$('#summernote').summernote({
  toolbar: [
    // [groupName, [list of buttons]]
    ['style', ['bold', 'italic', 'underline', 'clear']],
    ['font', ['strikethrough', 'superscript', 'subscript']],
    ['fontsize', ['fontsize']],
    ['color', ['color']],
    ['para', ['ul', 'ol', 'paragraph']],
    ['height', ['height']]
  ]
});
{% endhighlight %}

This is that toolbar:

<div class="custom-toolbar"></div>
<script>
  $(function() {
    $('.custom-toolbar').summernote({
      toolbar: [
        ['style', ['bold', 'italic', 'underline', 'clear']],
        ['font', ['strikethrough', 'superscript', 'subscript']],
        ['fontsize', ['fontsize']],
        ['color', ['color']],
        ['para', ['ul', 'ol', 'paragraph']],
        ['height', ['height']]
      ],
      placeholder: 'Toolbar for font style...'
    });
  });
</script>

You can use these buttons:

- Insert
  - `picture`: open the image dialog
  - `link`: open the link dialog
  - `video`: open the video dialog
  - `table`: insert a table
  - `hr`: insert a horizontal rule
- Font style
  - `fontname`: set the font family
  - `fontsize`: set the font size
  - `fontsizeunit`: set the unit of the font size
  - `color`: set the text and background color
  - `forecolor`: set the text color
  - `backcolor`: set the background color
  - `bold`: toggle bold
  - `italic`: toggle italic
  - `underline`: toggle underline
  - `strikethrough`: toggle strikethrough
  - `superscript`: toggle superscript
  - `subscript`: toggle subscript
  - `clear`: remove the font style
- Paragraph style
  - `style`: format the selected block
  - `ol`: toggle an ordered list
  - `ul`: toggle an unordered list
  - `paragraph`: dropdown for alignment and indentation
  - `height`: set the line height
  - `justifyLeft`, `justifyCenter`, `justifyRight`, `justifyFull`: set the alignment
  - `indent`, `outdent`: change the indentation
  - `style.h1`, `style.p` and so on: apply one item of `styleTags`
- Misc
  - `fullscreen`: toggle fullscreen
  - `codeview`: toggle the code view
  - `undo`: undo
  - `redo`: redo
  - `help`: open the help dialog

This is the default toolbar:

{% highlight javascript %}
$('#summernote').summernote({
  toolbar: [
    ['style', ['style']],
    ['font', ['bold', 'underline', 'clear']],
    ['fontname', ['fontname']],
    ['color', ['color']],
    ['para', ['ul', 'ol', 'paragraph']],
    ['table', ['table']],
    ['insert', ['link', 'picture', 'video']],
    ['view', ['fullscreen', 'codeview', 'help']]
  ]
});
{% endhighlight %}

Popovers appear next to images, links, tables and, in air mode, next to selected text. Set their buttons with the `popover` option. These are the defaults:

{% highlight javascript %}
$('#summernote').summernote({
  popover: {
    image: [
      ['resize', ['resizeFull', 'resizeHalf', 'resizeQuarter', 'resizeNone']],
      ['float', ['floatLeft', 'floatRight', 'floatNone']],
      ['remove', ['removeMedia']]
    ],
    link: [
      ['link', ['linkDialogShow', 'unlink']]
    ],
    table: [
      ['add', ['addRowDown', 'addRowUp', 'addColLeft', 'addColRight']],
      ['merge', ['mergeCells', 'splitCell']],
      ['delete', ['deleteRow', 'deleteCol', 'deleteTable']]
    ],
    air: [
      ['color', ['color']],
      ['font', ['bold', 'underline', 'clear']],
      ['para', ['ul', 'paragraph']],
      ['table', ['table']],
      ['insert', ['link', 'picture']],
      ['view', ['fullscreen', 'codeview']]
    ]
  }
});
{% endhighlight %}

The `popover` option replaces all the popovers. If you set only `popover.air`, the image, link and table popovers no longer appear. To change one popover and keep the others, start from the defaults:

{% highlight javascript %}
$('#summernote').summernote({
  airMode: true,
  popover: $.extend({}, $.summernote.options.popover, {
    air: [
      ['color', ['color']],
      ['font', ['bold', 'underline', 'clear']]
    ]
  })
});
{% endhighlight %}

### Blockquote breaking level

The `blockquoteBreakingLevel` option sets what Enter does in a quote:

- `0`: the new paragraph stays inside the quote.
- `1`: the new paragraph leaves the innermost quote.
- `2`: the new paragraph leaves all the quotes. (default)

{% highlight javascript %}
$('#summernote').summernote({
  blockquoteBreakingLevel: 2
});
{% endhighlight %}

### Custom styles

Set the items of the style dropdown with the `styleTags` option.

{% highlight javascript %}
$('#summernote').summernote({
  styleTags: [
    'p',
    { title: 'Blockquote', tag: 'blockquote', className: 'blockquote', value: 'blockquote' },
    'pre', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'
  ]
});
{% endhighlight %}

An item is a tag name, or an object with these properties:

- `tag`: the tag of the item in the dropdown
- `title`: the text of the item
- `style`: inline CSS of the item in the dropdown
- `className`: class of the item, which the formatted block gets as well
- `value`: the tag that is applied when the item is clicked. Without it, the item does nothing.

### Custom fontNames

Set the items of the font dropdown with the `fontNames` option.

{% highlight javascript %}
$('#summernote').summernote({
  fontNames: ['Arial', 'Arial Black', 'Comic Sans MS', 'Courier New']
});
{% endhighlight %}

Summernote lists only the fonts that it finds on the device. A web font may not be loaded yet when it checks. List such fonts in `fontNamesIgnoreCheck` as well.

{% highlight javascript %}
$('#summernote').summernote({
  fontNames: ['Arial', 'Arial Black', 'Comic Sans MS', 'Courier New', 'Merriweather'],
  fontNamesIgnoreCheck: ['Merriweather']
});
{% endhighlight %}

Summernote also adds the installed fonts of the `font-family` of the editing area. With Bootstrap, it usually comes from the CSS of your page. Set `addDefaultFonts` to `false` to list only your own. This example lists only Arial and Arial Black:

{% highlight javascript %}
$('#summernote').summernote({
  fontNames: ['Arial', 'Arial Black'],
  addDefaultFonts: false
});
{% endhighlight %}

### Custom font sizes

You can set the values in the font size dropdown with the `fontSizes` option. Include the `fontsize` button in your toolbar to display the dropdown, because the default toolbar does not have it.

{% highlight javascript %}
$('#summernote').summernote({
  toolbar: [
    ['fontsize', ['fontsize']]
  ],
  fontSizes: ['8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '20', '24', '36', '48']
});
{% endhighlight %}

This example shows only the font size control. Add `fontsize` to your existing toolbar configuration to keep your other controls.

### Custom font size units

Set the units of the font size with the `fontSizeUnits` option. The dropdown is the `fontsizeunit` button.

{% highlight javascript %}
$('#summernote').summernote({
  toolbar: [
    ['fontsize', ['fontsize', 'fontsizeunit']]
  ],
  fontSizeUnits: ['px', 'pt']
});
{% endhighlight %}

### Custom line heights

Set the items of the line height dropdown with the `lineHeights` option. The values are multiples of the font size, without a unit.

{% highlight javascript %}
$('#summernote').summernote({
  lineHeights: ['0.8', '1.0', '1.2', '1.4', '1.5', '2.0', '3.0']
});
{% endhighlight %}

### Custom placeholder

Set the text of an empty editor with the `placeholder` option. It is inserted as HTML, so do not put text from users in it without escaping it.

{% highlight javascript %}
$('#summernote').summernote({
  placeholder: 'write here...'
});
{% endhighlight %}

Summernote can also use the `placeholder` attribute of the original element.

{% highlight html %}
<div class="summernote" placeholder="first placeholder"></div>
<div class="summernote" placeholder="second placeholder"></div>
{% endhighlight %}

Set `inheritPlaceholder` to `true` for that.

{% highlight javascript %}
$('.summernote').summernote({
  inheritPlaceholder: true
});
{% endhighlight %}

### Hints and replacements

The `hint` option offers suggestions while the user types. `match` is a regular expression, and `search` gets its first group. This example completes the words `apple`, `orange` and `banana`:

{% highlight javascript %}
$('#summernote').summernote({
  hint: {
    words: ['apple', 'orange', 'banana'],
    match: /\b(\w+)$/,
    search: function(keyword, callback) {
      callback($.grep(this.words, function(word) {
        return word.indexOf(keyword) === 0;
      }));
    }
  }
});
{% endhighlight %}

A hint can also have `template`, which returns the HTML of an item in the list, and `content`, which returns the text or node to insert. The list shows its items as HTML, even without a `template`. If they contain text from users, such as names, add a `template` that returns the escaped text. Do not escape the items themselves: a string is inserted as plain text. See the [examples](/examples/) of mentions and emoji.

The `replace` option replaces the last word when the user types a space, Enter, `/`, `.`, `,` or `;`. Call the callback with a string or a node to replace the word, or with nothing to keep it.

{% highlight javascript %}
$('#summernote').summernote({
  replace: {
    match: function(keyword, callback) {
      callback({ teh: 'the', adn: 'and' }[keyword]);
    }
  }
});
{% endhighlight %}

### Link dialog

The link dialog has a checkbox "Open in new window". It is checked for a new link. These options change that:

{% highlight javascript %}
$('#summernote').summernote({
  linkTargetBlank: false,  // do not check it for a new link
  linkAddNoOpener: true,   // rel="noopener" if the link opens in a new window
  linkAddNoReferrer: true  // rel="noreferrer" if the link opens in a new window
});
{% endhighlight %}

Links made by AutoLink use the same options. Up to 0.10.1, they had no `rel`.

Set `disableLinkTarget` to `true` to remove the checkbox.

The dialog completes the URL when you leave the field. An email address gets `mailto:`, a phone number gets `tel:`, and a URL without a scheme gets `http://`. URLs that start with `#` or `/` are kept. Use [onCreateLink](#oncreatelink) to change this, for example to add `https://`.

#### Use default protocol

Versions 0.8.14 to 0.8.20 had a second checkbox, "Use default protocol". When it was checked, a URL without a scheme got the default protocol, `http://`. When it was not checked, the URL was kept as it was entered.

Version 0.9.0 removed the checkbox, and with it the options `useProtocol` and `defaultProtocol`. The URL is now always completed as described above.

### Dialogs

If the editor is inside a modal dialog of your page, add the dialogs of Summernote to `<body>` with the `dialogsInBody` option.

{% highlight javascript %}
$('#summernote').summernote({
  dialogsInBody: true
});
{% endhighlight %}

Dialogs open and close without an effect. Set `dialogsFade` to `true` to fade them.

{% highlight javascript %}
$('#summernote').summernote({
  dialogsFade: true
});
{% endhighlight %}

### Disable drag and drop

Turn off the drop area of the editor with the `disableDragAndDrop` option. Files, text and HTML from outside of the editor can then not be dropped into it. Users can still move a selection inside of the editor, and drop text into the open code view.

{% highlight javascript %}
$('#summernote').summernote({
  disableDragAndDrop: true
});
{% endhighlight %}

Up to 0.10.1, the browser still accepted drops on the text and inserted them itself, without the [filter for dropped HTML](#xss-protection-for-codeview).

### Disable shortcuts

Turn off the keyboard shortcuts of the editor with the `shortcuts` option. This turns off all of `keyMap`, which includes Enter and Tab. The browser then handles these keys, and `blockquoteBreakingLevel`, `tabDisable: false` and `tabSize` have no effect.

{% highlight javascript %}
$('#summernote').summernote({
  shortcuts: false
});
{% endhighlight %}

### Tab key {#disable-tab}

The `tabDisable` option sets whether the editor leaves the Tab key to the browser:

- `tabDisable: true` (default): Tab and Shift+Tab leave the editor, as in other form fields.
- `tabDisable: false`: Tab stays in the editor and inserts spaces. At the start of a list item, Tab and Shift+Tab change its level. In a table, they go to the next and previous cell.

Up to 0.10.0, the two values worked the other way round, and the default was `false`.

`tabSize` is the number of spaces. It has an effect only with `tabDisable: false`. With `tabSize: 0`, Tab leaves the editor except in a table and at the start of a list item.

{% highlight javascript %}
$('#summernote').summernote({
  tabDisable: false,
  tabSize: 2
});
{% endhighlight %}

Users who work with the keyboard only cannot leave the editor with Tab when it indents. Keep the default unless you need the indentation.

### Pasting {#clean-paste}

HTML from Word, Excel, Outlook, Google Docs and Google Sheets is cleaned when it is pasted. Headings, lists, tables, links, colors and alignment stay. Fonts, font sizes and the widths of cells are removed. If the application offers a picture of the content as well, the HTML is used. Pictures in a Word document that are stored on the computer are not pasted.

To leave pasting to the browser, set `cleanPaste` to `false`.

{% highlight javascript %}
$('#summernote').summernote({
  cleanPaste: false
});
{% endhighlight %}

### Disable Spellchecking

Set `spellCheck` to `false` to turn off the spell checker of the browser in the editing area.

{% highlight javascript %}
$('#summernote').summernote({
  spellCheck: false
});
{% endhighlight %}

### Disable Grammarly Browser Addon

Set `disableGrammar` to `true` to turn off the Grammarly browser extension in the editing area.

{% highlight javascript %}
$('#summernote').summernote({
  disableGrammar: true
});
{% endhighlight %}

### XSS protection {#xss-protection-for-codeview}

Summernote removes code that can run scripts from some of the HTML that users enter. This protects the user who edits. It does not protect your site, because a request to your server does not have to come from the editor. **Always sanitize the HTML on the server as well.**

#### What is filtered

The filter is on by default. `codeviewFilter` and `codeviewIframeFilter` are both `true`.

- **Leaving the code view and `pasteHTML`**: Summernote removes tags such as `<script>`, `<style>`, `<object>` and `<embed>`, event handlers such as `onerror`, `javascript:` URLs, `srcdoc`, and iframes from hosts that are not in the whitelist. The text inside a removed tag may stay.
- **Dropped HTML**: Summernote first keeps only a list of allowed tags and attributes. Iframes, audio, video, SVG, form controls, `id` and `data-*` are removed. The filter of the code view applies as well. With `disableDragAndDrop: true`, nothing from outside of the editor can be dropped. Up to 0.10.1, the browser inserted it without this filter.
- **Links**: the link dialog, `createLink` and AutoLink do not create links to `javascript:` and `vbscript:` URLs.

#### What is not filtered

- The content that the editor starts with, and `$('#summernote').summernote('code', html)`. Sanitize HTML before you pass it to the editor.
- What `$('#summernote').summernote('code')` returns while the code view is open, and what `onChangeCodeview` and `onBlurCodeview` get. It is the raw text of the code view.
- The `placeholder`, and the items of a [hint](#hints-and-replacements) in its list. Both are shown as HTML.
- Nodes that you insert with `insertNode`.
- An ordinary paste. The browser inserts it, not Summernote. Only HTML from office applications is [cleaned](#clean-paste).

#### Allow more iframes

The default whitelist has the hosts of some video and social media sites, such as `www.youtube.com` and `player.vimeo.com`. Add your own with `codeviewIframeWhitelistSrc`. Give the exact host, without `https://`:

{% highlight javascript %}
$('#summernote').summernote({
  codeviewIframeWhitelistSrc: ['maps.example.com']
});
{% endhighlight %}

This keeps `<iframe src="https://maps.example.com/embed">`. The URL needs a path after the host, and `src` needs double quotes. Scripts and iframes from other hosts are still removed.

#### Remove more tags

`codeviewFilterRegex` matches the tags to remove. Your value **replaces** the default, so it must still match everything that the default does. This is the [default]({{ site.repository }}/blob/v{{ site.version }}/src/js/settings.ts) with `form` and `input` added:

{% highlight javascript %}
$('#summernote').summernote({
  codeviewFilterRegex: /<\/*(?:applet|b(?:ase|gsound|link)|embed|form|frame(?:set)?|ilayer|input|l(?:ayer|ink)|meta|object|s(?:cript|tyle)|t(?:itle|extarea)|xml)[^>]*?>/gi
});
{% endhighlight %}

If your regular expression does not remove `<script>`, Summernote takes it that you want to allow scripts. It then also keeps event handlers and `javascript:` URLs.

#### Do not turn the filter off

With `codeviewFilter: false`, nothing is removed from the code view or `pasteHTML`, and links may have `javascript:` URLs. Scripts, event handlers and all iframes then run in the page of the user who edits. `codeviewIframeFilter: false` allows iframes from every host, and their pages can run scripts of their own. Do not use either of them with content that you do not fully trust.

<div id="api"></div>

## Basic API

Create an editor with the `summernote` method.

{% highlight javascript %}
$('#summernote').summernote();
{% endhighlight %}

Then call the API with the same method. This example inserts the text 'hello world'.

{% highlight javascript %}
$('#summernote').summernote('editor.insertText', 'hello world');
{% endhighlight %}

The first argument is the name of a module and its method. The other arguments go to the method. You can leave out the module for the methods of `editor`:

{% highlight javascript %}
$('#summernote').summernote('insertText', 'hello world');
{% endhighlight %}

A call returns what the method returns. If the selector matches several editors, only the first one is used.

`code`, `destroy`, `disable`, `enable`, `isDisabled` and `reset` belong to no module. Call them without one. With `editor.` in front, they do nothing, except `editor.destroy`, which does the same as `destroy`. Up to 0.10.1, it stopped the editor without removing it. See Getting started for [`code`](/getting-started/#get--set-code) and [`destroy`](/getting-started/#destroy).

### codeview

Open or close the code view.

{% highlight javascript %}
$('#summernote').summernote('codeview.toggle');
{% endhighlight %}

### commit

Remove all the undo steps and keep the content. The user can then not go back to an earlier state.

{% highlight javascript %}
$('#summernote').summernote('commit');
{% endhighlight %}

### createRange

Focus the editor and return a range object of the current selection.

{% highlight javascript %}
var range = $('#summernote').summernote('createRange');
{% endhighlight %}

### disable, enable

Disable the editor.

{% highlight javascript %}
$('#summernote').summernote('disable');
{% endhighlight %}

Enable it again.

{% highlight javascript %}
$('#summernote').summernote('enable');
{% endhighlight %}

Return whether it is disabled.

{% highlight javascript %}
var isDisabled = $('#summernote').summernote('isDisabled');
{% endhighlight %}

### focus

Focus the editor.

{% highlight javascript %}
$('#summernote').summernote('focus');
{% endhighlight %}

### fullscreen

Toggle fullscreen.

{% highlight javascript %}
$('#summernote').summernote('fullscreen.toggle');
{% endhighlight %}

### getSelectedText

Return the selected text. If the whole selection or the caret is in a link, return the whole text of the link.

{% highlight javascript %}
var text = $('#summernote').summernote('getSelectedText');
{% endhighlight %}

### isFullscreen

Return `true` if the editor is in fullscreen, or else `false`.

{% highlight javascript %}
$('#summernote').summernote('fullscreen.isFullscreen');
{% endhighlight %}

### interface

The version of Summernote that the page loaded: `bs3`, `bs4`, `bs5` or `lite`. This is a property, not a method of an editor.

{% highlight javascript %}
$.summernote.interface;
{% endhighlight %}

### isEmpty

Return whether the editor is empty.

An empty editor still contains `<p><br></p>`, which it needs for the caret. Use this method instead of comparing the content with an empty string.

{% highlight javascript %}
if ($('#summernote').summernote('isEmpty')) {
  alert('editor content is empty');
}
{% endhighlight %}

### reset

Empty the editor and remove all the undo steps.

{% highlight javascript %}
$('#summernote').summernote('reset');
{% endhighlight %}

To return to the original content, keep it and set it again. `commit` removes the undo steps:

{% highlight javascript %}
var original = $('#summernote').summernote('code');

$('#summernote').summernote('code', original);
$('#summernote').summernote('commit');
{% endhighlight %}

### saveRange, restoreRange

The editor keeps its last selection by itself. `restoreRange` selects it again and focuses the editor, for example after the user worked in a dialog.

{% highlight javascript %}
$('#summernote').summernote('restoreRange');
{% endhighlight %}

`saveRange` changes something only if you pass `true`: it then collapses the visible selection to its end. If the editor has the focus, the range that it keeps stays the same, so `restoreRange` selects the old range again.

{% highlight javascript %}
$('#summernote').summernote('saveRange', true);
{% endhighlight %}

### undo, redo

Undo or redo the last command.

{% highlight javascript %}
$('#summernote').summernote('undo');
$('#summernote').summernote('redo');
{% endhighlight %}

## Font style API

### backColor, foreColor

Set the background or text color.

{% highlight javascript %}
// @param {String} color
$('#summernote').summernote('backColor', 'red');

// @param {String} color
$('#summernote').summernote('foreColor', 'blue');
{% endhighlight %}

### bold, italic, underline, strikethrough

Toggle a font style.

{% highlight javascript %}
$('#summernote').summernote('bold');
$('#summernote').summernote('italic');
$('#summernote').summernote('underline');
$('#summernote').summernote('strikethrough');
{% endhighlight %}

### color

Set the text and background color in one step. You can leave out one of them.

{% highlight javascript %}
// @param {Object} colorInfo
// @param {String} colorInfo.foreColor - text color
// @param {String} colorInfo.backColor - background color
$('#summernote').summernote('color', {
  foreColor: '#0000FF',
  backColor: '#FFFF00'
});
{% endhighlight %}

### fontName

Set the font family.

{% highlight javascript %}
// @param {String} fontName
$('#summernote').summernote('fontName', 'Arial');
{% endhighlight %}

### fontSize

Set the font size.

{% highlight javascript %}
// @param {Number} size - in the unit of the current font size
$('#summernote').summernote('fontSize', 20);
{% endhighlight %}

### fontSizeUnit

Set the unit of the font size.

{% highlight javascript %}
// @param {String} unit
$('#summernote').summernote('fontSizeUnit', 'pt');
{% endhighlight %}

### removeFormat

Remove the font style.

{% highlight javascript %}
$('#summernote').summernote('removeFormat');
{% endhighlight %}

### superscript, subscript

Toggle superscript or subscript.

{% highlight javascript %}
$('#summernote').summernote('superscript');
$('#summernote').summernote('subscript');
{% endhighlight %}

## Paragraph API

### formatBlock

Change the current paragraph to another block.

{% highlight javascript %}
// @param {String} tagName
// @param {jQuery} $target - optional, an element with this tag. The block gets its class.
$('#summernote').summernote('formatBlock', 'blockquote');
$('#summernote').summernote('formatBlock', 'h2', $('<h2 class="title"></h2>'));
{% endhighlight %}

### formatH1-H6

Change the current paragraph to a heading, `<h1>` to `<h6>`.

{% highlight javascript %}
$('#summernote').summernote('formatH2');
$('#summernote').summernote('formatH6');
{% endhighlight %}

### formatPara

Change the current paragraph to a `<p>`.

{% highlight javascript %}
$('#summernote').summernote('formatPara');
{% endhighlight %}

### indent and outdent

Indent or outdent the current paragraph. A list item moves into the item before it, or out of its list. The first item of a list cannot be indented.

{% highlight javascript %}
$('#summernote').summernote('indent');
$('#summernote').summernote('outdent');
{% endhighlight %}

### insertOrderedList, insertUnorderedList {#insertorderedlist}

Toggle an ordered or unordered list.

{% highlight javascript %}
$('#summernote').summernote('insertOrderedList');
{% endhighlight %}

{% highlight javascript %}
$('#summernote').summernote('insertUnorderedList');
{% endhighlight %}

### insertParagraph

Insert a paragraph, as Enter does.

{% highlight javascript %}
$('#summernote').summernote('insertParagraph');
{% endhighlight %}

### justify left, right and more

Set the alignment of the current paragraph.

{% highlight javascript %}
$('#summernote').summernote('justifyLeft');
$('#summernote').summernote('justifyRight');
$('#summernote').summernote('justifyCenter');
$('#summernote').summernote('justifyFull');
{% endhighlight %}

### lineHeight

Set the line height of the current paragraph.

{% highlight javascript %}
// @param {Number|String} lineHeight - a multiple of the font size, without a unit
$('#summernote').summernote('lineHeight', 1.5);
{% endhighlight %}

## Insertion API

### createLink, unlink

Create or remove a link.

{% highlight javascript %}
// @param {Object} linkInfo
// @param {String} linkInfo.text - text of the link, required
// @param {String} linkInfo.url - URL of the link
// @param {Boolean} linkInfo.isNewWindow - optional, whether the link opens in a new window
$('#summernote').summernote('createLink', {
  text: "This is the Summernote's Official Site",
  url: 'https://summernote.org',
  isNewWindow: true
});

$('#summernote').summernote('unlink');
{% endhighlight %}

### insertHorizontalRule

Insert a horizontal rule.

{% highlight javascript %}
$('#summernote').summernote('insertHorizontalRule');
{% endhighlight %}

### insertImage

Insert an image. It is inserted when it has loaded. The method returns a jQuery promise that tells you when.

{% highlight javascript %}
// @param {String} url
// @param {String|Function} filename - optional
$('#summernote').summernote('insertImage', 'https://summernote.org/img/icons/icon_ios_180x180.png', 'icon.png');
{% endhighlight %}

Pass a function instead of the file name to change the image before it is inserted.

{% highlight javascript %}
$('#summernote').summernote('insertImage', 'https://summernote.org/img/icons/icon_ios_180x180.png', function($image) {
  $image.css('width', $image.width() / 3);
  $image.attr('alt', 'Summernote');
});
{% endhighlight %}

### insertNode

Insert an element or a text node. Text and inline elements replace the selection. A block, such as a `<div>`, is inserted before the selected content, which stays.

{% highlight javascript %}
var node = document.createElement('div');
// @param {Node} node
$('#summernote').summernote('insertNode', node);
{% endhighlight %}

### insertTable

Insert a table.

{% highlight javascript %}
// @param {String} dimension - columns x rows
$('#summernote').summernote('insertTable', '3x2'); // 3 columns, 2 rows
{% endhighlight %}

### mergeCells, splitCell

Merge the selected cells of a table, or split a merged cell. Users select cells by dragging over them.

{% highlight javascript %}
$('#summernote').summernote('mergeCells');
$('#summernote').summernote('splitCell');
{% endhighlight %}

### addRow, addCol, deleteRow, deleteCol, deleteTable

Change the table that has the caret.

{% highlight javascript %}
// @param {String} position - 'top' or 'bottom'
$('#summernote').summernote('addRow', 'bottom');

// @param {String} position - 'left' or 'right'
$('#summernote').summernote('addCol', 'right');

$('#summernote').summernote('deleteRow');
$('#summernote').summernote('deleteCol');
$('#summernote').summernote('deleteTable');
{% endhighlight %}

### insertText

Insert text.

{% highlight javascript %}
// @param {String} text
$('#summernote').summernote('insertText', 'Hello, world');
{% endhighlight %}

### pasteHTML

Insert HTML. Code that can run scripts is removed, see [XSS protection](#xss-protection-for-codeview).

{% highlight javascript %}
// @param {String} HTML string
var HTMLstring = '<div><p>Hello, world</p><p>Summernote can insert HTML string</p></div>';
$('#summernote').summernote('pasteHTML', HTMLstring);
{% endhighlight %}

## Range & Selection API

### saveRange

See [saveRange, restoreRange](#saverange-restorerange).

### restoreRange

See [saveRange, restoreRange](#saverange-restorerange).

### getLastRange

Summernote keeps the last selection of the editor in a range object, a `WrappedRange`.

{% highlight javascript %}
var rng = $('#summernote').summernote('editor.getLastRange');
{% endhighlight %}

It is updated on these events:
{: #when-summernote-save-a-range-with-dom-event}

- keydown
- keyup
- focus
- mouseup
- paste

These methods set it to what they inserted:
{: #when-summernote-save-a-range-with-api}

- `editor.insertImage`: after the image
- `editor.insertNode`: after a text node or an image, or at the end inside of any other element, such as a `<b>` or a `<div>`
- `editor.insertText`: after the text
- `editor.pasteHTML`: the same, for the last inserted node
- `editor.insertHorizontalRule`: the start of the node after the rule
- `editor.createLink`: the link

### setLastRange

Set the last range yourself. This example puts the caret at the end of the first paragraph.

{% highlight javascript %}
var paragraph = $('.note-editable p')[0];
var rng = $.summernote.range.createFromNodeAfter(paragraph).select();
$('#summernote').summernote('editor.setLastRange', rng);
{% endhighlight %}

### `range` utility

`$.summernote.range` creates range objects. The examples below use these variables:

{% highlight javascript %}
var range = $.summernote.range;
var paragraph = $('.note-editable p')[0];
var text = paragraph.firstChild; // a text node
{% endhighlight %}

#### create WrappedRange Object

These functions return a `WrappedRange`.

##### create

Create a range from a start and an end. With only a container and an offset, the range is collapsed at that point.

{% highlight javascript %}
// range.create(startContainer, startOffset, endContainer, endOffset)
var rng = range.create(text, 0, text, 3);
{% endhighlight %}

Without arguments it is the same as `range.createFromSelection()`.

{% highlight javascript %}
var rng = range.create();
{% endhighlight %}

##### createFromNode

Create a range that contains a node.

{% highlight javascript %}
var rng = range.createFromNode(paragraph);
{% endhighlight %}

##### createFromNodeBefore

Create a collapsed range at the start of a node.

{% highlight javascript %}
var rng = range.createFromNodeBefore(paragraph);
{% endhighlight %}

##### createFromNodeAfter

Create a collapsed range at the end of a node.

{% highlight javascript %}
var rng = range.createFromNodeAfter(paragraph);
{% endhighlight %}

##### createFromSelection

Create a range from the selection of the page. Returns `null` if there is none.

{% highlight javascript %}
var rng = range.createFromSelection();
{% endhighlight %}

#### WrappedRange Object

The examples below use this range:

{% highlight javascript %}
var rng = $.summernote.range.create(text, 0, text, 3);
{% endhighlight %}

##### select()

Select the range in the page.

{% highlight javascript %}
rng.select();
{% endhighlight %}

##### collapse(isCollapseToStart)

Return a range that is collapsed to the start or to the end.

{% highlight javascript %}
var start = rng.collapse(true);
var end = rng.collapse();
{% endhighlight %}

##### splitText()

Split the text nodes at the edges of the range, and return the range of the text between them.

{% highlight javascript %}
var textRng = rng.splitText();
{% endhighlight %}

##### deleteContents()

Delete the contents of the range.

{% highlight javascript %}
var newRng = rng.deleteContents();
{% endhighlight %}

##### isCollapsed()

Return whether the range is collapsed.

{% highlight javascript %}
var isCollapsed = rng.isCollapsed();
{% endhighlight %}

##### wrapBodyInlineWithPara()

Wrap inline nodes in a paragraph if they are directly in the editing area.

{% highlight javascript %}
var newRng = rng.wrapBodyInlineWithPara();
{% endhighlight %}

##### insertNode(node)

Insert a node at the range. A block does not replace the contents of the range, as with [insertNode](#insertnode) of the editor.

{% highlight javascript %}
var node = rng.insertNode(document.createElement('div'));
{% endhighlight %}

##### pasteHTML(markup)

Insert HTML at the range. Unlike the method of the editor, this one does **not** remove scripts.

{% highlight javascript %}
var nodes = rng.pasteHTML('<div>summernote</div>');
{% endhighlight %}

##### toString()

Return the text of the range.

{% highlight javascript %}
var content = rng.toString();
{% endhighlight %}

##### getWordRange(findAfter)

Return the range of the word before the end of the range. With `true`, it also includes the rest of the word and the space after it, if there is one.

{% highlight javascript %}
var before = rng.getWordRange();
var whole = rng.getWordRange(true);
{% endhighlight %}

##### getWordsMatchRange(regex)

Return the range of the words before the end of the range that match a regular expression, or `null`. The match has to reach up to the end of the range.

{% highlight javascript %}
// The caret is at the end of 'hi @Peter Pan'
var rng = $('#summernote').summernote('getLastRange');
var match = rng.getWordsMatchRange(/@[a-z ]+/i);

console.log(match && match.toString()); // '@Peter Pan'
{% endhighlight %}

##### getClientRects()

Return a list of `DOMRect` objects, the areas of the screen that the range covers. See [Range.getClientRects()](https://developer.mozilla.org/en-US/docs/Web/API/Range/getClientRects) on MDN.
{: #rangegetclientrects}

{% highlight javascript %}
var rects = rng.getClientRects();
{% endhighlight %}

## Callbacks

You can react to events of the editor in two ways: with a function in the `callbacks` option, or with a jQuery event on the original element.

{% highlight javascript %}
// callback
$('#summernote').summernote({
  callbacks: {
    onChange: function(contents, $editable) {
      console.log('onChange:', contents, $editable);
    }
  }
});

// jQuery event. The first argument is the event of jQuery.
$('#summernote').on('summernote.change', function(we, contents, $editable) {
  console.log('summernote.change:', contents, $editable);
});
{% endhighlight %}

In a callback, `this` is the original element. Use `$(this).summernote(...)` to call the API of the editor.

Put every callback in the `callbacks` object. Before v0.7.0 they were options of their own.
{: #position-of-callbacks-in-options-is-changed-after-v070}

Write the names in camel case, such as `onInit`. Before v0.6.5 some of them were in lower case.
{: #callback-only-works-with-camel-case-string-after-v065}

### Event names overlap

jQuery reads the parts of an event name after `summernote` as namespaces. A handler of `summernote.change.codeview` therefore also runs for `summernote.change`, one of `summernote.blur.codeview` also for `summernote.blur`, and one of `summernote.image.upload.error` also for `summernote.image.upload`. Use the callbacks for these events, or check the namespace:

{% highlight javascript %}
$('#summernote').on('summernote.change.codeview', function(we, contents) {
  if (we.namespace === 'change.codeview') {
    console.log('code view changed:', contents);
  }
});
{% endhighlight %}

jQuery sorts the parts. For `summernote.image.upload.error`, compare with `'error.image.upload'`.

### onApplyCustomStyle

`onApplyCustomStyle($target, context, onFormatBlock, tagName)`

Replaces what happens when a style is applied to a block, with the style dropdown or `formatBlock`. Nothing is formatted unless you call `onFormatBlock(tagName, $target)`. `$target` is the clicked item, or undefined. There is no jQuery event for it, and `this` is the editor module.

{% highlight javascript %}
$('#summernote').summernote({
  callbacks: {
    onApplyCustomStyle: function($target, context, onFormatBlock, tagName) {
      // use h2 instead of h1
      onFormatBlock(tagName.toLowerCase() === 'h1' ? 'h2' : tagName, $target);
    }
  }
});
{% endhighlight %}

### onBeforeCommand

`onBeforeCommand(contents)`

Called before a command changes the content. `contents` is the HTML before the change.

{% highlight javascript %}
$('#summernote').summernote({
  callbacks: {
    onBeforeCommand: function(contents) {
      console.log('before the command:', contents);
    }
  }
});

// summernote.before.command
$('#summernote').on('summernote.before.command', function(we, contents) {
  console.log('before the command:', contents);
});
{% endhighlight %}

### onChange

`onChange(contents, $editable)`

Called when the content changes, by typing, by a command, or by `code` and `reset`. If you set the content with `code` in this callback, it is called again. Do that only under a condition, or it never ends.

{% highlight javascript %}
// onChange callback
$('#summernote').summernote({
  callbacks: {
    onChange: function(contents, $editable) {
      console.log('onChange:', contents, $editable);
    }
  }
});

// summernote.change
$('#summernote').on('summernote.change', function(we, contents, $editable) {
  console.log('summernote\'s content is changed.');
});
{% endhighlight %}

### onChangeCodeview

`onChangeCodeview(contents, codable)`

Called when the text of the code view changes. `contents` is that text, before it is filtered. `codable` is the jQuery object of the `<textarea>`, or the CodeMirror editor if the page uses CodeMirror. `onChange` is not called until the user leaves the code view.

{% highlight javascript %}
$('#summernote').summernote({
  callbacks: {
    onChangeCodeview: function(contents, codable) {
      console.log('code view changed:', contents);
    }
  }
});
{% endhighlight %}

The event is `summernote.change.codeview`. Its handler [also runs for `summernote.change`](#event-names-overlap).

### onCodeviewToggled

`onCodeviewToggled()`

Called after the code view was opened or closed with its button or `codeview.toggle`, or closed with Esc. It is not called for `codeview.activate` and `codeview.deactivate`. Up to 0.10.1, it was not called for Esc either.

{% highlight javascript %}
$('#summernote').summernote({
  callbacks: {
    onCodeviewToggled: function() {
      console.log('code view is open:', $(this).summernote('codeview.isActivated'));
    }
  }
});

// summernote.codeview.toggled
$('#summernote').on('summernote.codeview.toggled', function() {
  console.log('code view is open:', $(this).summernote('codeview.isActivated'));
});
{% endhighlight %}

### onCreateLink

`onCreateLink(url)`

Changes the URL of a link that is made with the link dialog or `createLink`. Return the URL to use. Unlike the others, this is an option of its own and does **not** go into `callbacks`.

It gets the URL as it was entered and replaces the completion of the editor, so it has to add `mailto:` or a scheme itself. This example adds `https://` instead of `http://`:

{% highlight javascript %}
$('#summernote').summernote({
  onCreateLink: function(url) {
    if (/^([a-z][a-z0-9+.-]*:|#|\/)/i.test(url)) {
      return url;
    }
    return (/^[^\s\/@]+@[^\s\/@]+$/.test(url) ? 'mailto:' : 'https://') + url;
  }
});
{% endhighlight %}

### onDestroy

`onDestroy(context)`

Called when the editor is destroyed. `reset` calls it as well, because it creates the modules again.

{% highlight javascript %}
$('#summernote').summernote({
  callbacks: {
    onDestroy: function(context) {
      console.log('editor is destroyed', context);
    }
  }
});

// summernote.destroy
$('#summernote').on('summernote.destroy', function(we, context) {
  console.log('editor is destroyed', context);
});
{% endhighlight %}

### onDialogShown

`onDialogShown()`

Called when the link, image, video or help dialog was opened. It does not tell which one.

{% highlight javascript %}
$('#summernote').summernote({
  callbacks: {
    onDialogShown: function() {
      console.log('a dialog is open');
    }
  }
});

// summernote.dialog.shown
$('#summernote').on('summernote.dialog.shown', function() {
  console.log('a dialog is open');
});
{% endhighlight %}

### onDisable

`onDisable(disabled)`

Called when the editor is disabled, with `true`, and when it is enabled, with `false`.

{% highlight javascript %}
$('#summernote').summernote({
  callbacks: {
    onDisable: function(disabled) {
      console.log(disabled ? 'editor is disabled' : 'editor is enabled');
    }
  }
});

// summernote.disable
$('#summernote').on('summernote.disable', function(we, disabled) {
  console.log(disabled ? 'editor is disabled' : 'editor is enabled');
});
{% endhighlight %}

### onEnter

`onEnter(event)`

Called when Enter is pressed. Call `event.preventDefault()` to stop the new paragraph.

{% highlight javascript %}
// onEnter callback
$('#summernote').summernote({
  callbacks: {
    onEnter: function(e) {
      console.log('Enter/Return key pressed');
    }
  }
});

// summernote.enter
$('#summernote').on('summernote.enter', function(we, e) {
  console.log('Enter/Return key pressed');
});
{% endhighlight %}

### onFocus, onBlur, onBlurCodeview

`onFocus(event)` and `onBlur(event)` are called when the editing area gets or loses the focus.

{% highlight javascript %}
// onFocus callback
$('#summernote').summernote({
  callbacks: {
    onFocus: function(e) {
      console.log('Editable area is focused');
    }
  }
});

// summernote.focus
$('#summernote').on('summernote.focus', function(we, e) {
  console.log('Editable area is focused');
});
{% endhighlight %}

{% highlight javascript %}
// onBlur callback
$('#summernote').summernote({
  callbacks: {
    onBlur: function(e) {
      console.log('Editable area loses focus');
    }
  }
});

// summernote.blur
$('#summernote').on('summernote.blur', function(we, e) {
  console.log('Editable area loses focus');
});
{% endhighlight %}

`onBlurCodeview(contents, event)` is called when the code view loses the focus. `contents` is the text of the code view. If the page uses CodeMirror, the second argument is the CodeMirror editor instead of an event.

{% highlight javascript %}
// onBlurCodeview callback
$('#summernote').summernote({
  callbacks: {
    onBlurCodeview: function(contents, e) {
      console.log('Codeview area loses focus');
    }
  }
});
{% endhighlight %}

The event is `summernote.blur.codeview`. Its handler [also runs for `summernote.blur`](#event-names-overlap).

### onImageLinkInsert

`onImageLinkInsert(url)`

Replaces how an image is inserted from the URL in the image dialog. The editor inserts nothing itself.

{% highlight javascript %}
$('#summernote').summernote({
  callbacks: {
    onImageLinkInsert: function(url) {
      var $img = $('<img>').attr({ src: url, alt: '' });
      $(this).summernote('insertNode', $img[0]);
    }
  }
});
{% endhighlight %}

There is an event `summernote.image.link.insert`, but it fires only if this callback is set. An event handler alone does nothing.

### onImageUpload

`onImageUpload(files)`

Replaces how image files are inserted that are selected, dropped or pasted. Without it, the editor adds them to the content as data URLs. Use it to upload the files to your server. In this example the server saves the file and answers with its URL:

{% highlight javascript %}
$('#summernote').summernote({
  callbacks: {
    onImageUpload: function(files) {
      var $note = $(this);
      $.each(files, function(idx, file) {
        var data = new FormData();
        data.append('file', file);
        $.ajax({
          url: '/upload',
          method: 'POST',
          data: data,
          contentType: false,
          processData: false
        }).done(function(url) {
          $note.summernote('insertImage', url, file.name);
        });
      });
    }
  }
});
{% endhighlight %}

With this callback, `maximumImageFileSize` is not checked. Check the size and type of the files yourself, on the server too. For uploads to AWS S3, see [this discussion]({{ site.repository }}/issues/72).

There is an event `summernote.image.upload`, but it fires only if this callback is set. An event handler alone does nothing.

### onImageUploadError

`onImageUploadError(error)`

Called when the editor cannot insert an image. The editor shows no message itself. `error` is one of these:

- a message, if the file is larger than `maximumImageFileSize`
- the jQuery object of the `<img>`, if the image cannot be loaded
- undefined, if the file cannot be read

{% highlight javascript %}
$('#summernote').summernote({
  maximumImageFileSize: 1024 * 1024, // 1 MB
  callbacks: {
    onImageUploadError: function(error) {
      alert(typeof error === 'string' ? error : 'The image could not be loaded.');
    }
  }
});

// summernote.image.upload.error
$('#summernote').on('summernote.image.upload.error', function(we, error) {
  if (we.namespace === 'error.image.upload') {
    console.log('image error:', error);
  }
});
{% endhighlight %}

Without the check of the namespace, the handler [also runs for `summernote.image.upload`](#event-names-overlap), which fires for every upload if `onImageUpload` is set.

### onInit

`onInit(layoutInfo)`

Called when the editor is ready. `layoutInfo` has the parts of the editor as jQuery objects, such as `editor`, `toolbar` and `editable`.

{% highlight javascript %}
$('#summernote').summernote({
  callbacks: {
    onInit: function(layoutInfo) {
      console.log('Summernote is launched');
    }
  }
});
{% endhighlight %}

Bind the event **before** you create the editor. A handler that is bound later misses it.

{% highlight javascript %}
$('#summernote').on('summernote.init', function(we, layoutInfo) {
  console.log('Summernote is launched');
});
$('#summernote').summernote();
{% endhighlight %}

### onKeyup, onKeydown

`onKeyup(event)` and `onKeydown(event)`

{% highlight javascript %}
// onKeyup callback
$('#summernote').summernote({
  callbacks: {
    onKeyup: function(e) {
      console.log('Key is released:', e.key);
    }
  }
});

// summernote.keyup
$('#summernote').on('summernote.keyup', function(we, e) {
  console.log('Key is released:', e.key);
});
{% endhighlight %}

{% highlight javascript %}
// onKeydown callback
$('#summernote').summernote({
  callbacks: {
    onKeydown: function(e) {
      console.log('Key is pressed:', e.key);
    }
  }
});

// summernote.keydown
$('#summernote').on('summernote.keydown', function(we, e) {
  console.log('Key is pressed:', e.key);
});
{% endhighlight %}

### onMediaDelete

`onMediaDelete($target, $editable)`

Called after an image was removed with the button of the image popover. `$target` is the removed image. For an image in a `<figure>`, the whole figure is removed and `$target` is the parent of the image.

{% highlight javascript %}
$('#summernote').summernote({
  callbacks: {
    onMediaDelete: function($target, $editable) {
      console.log('removed:', $target.attr('src'));
    }
  }
});

// summernote.media.delete
$('#summernote').on('summernote.media.delete', function(we, $target, $editable) {
  console.log('removed:', $target.attr('src'));
});
{% endhighlight %}

It is not called when the user deletes an image with the keyboard. To delete unused files on your server, compare the saved content with the files instead.

### onMousedown, onMouseup {#onmousedownonmouseup}

`onMousedown(event)` and `onMouseup(event)`. Mind the spelling: `onMouseDown` and `onMouseUp` are never called.

{% highlight javascript %}
$('#summernote').summernote({
  callbacks: {
    onMousedown: function(e) {
      console.log('Mouse button is pressed');
    },
    onMouseup: function(e) {
      console.log('Mouse button is released');
    }
  }
});

// summernote.mousedown, summernote.mouseup
$('#summernote').on('summernote.mousedown summernote.mouseup', function(we, e) {
  console.log(e.type);
});
{% endhighlight %}

### onPaste

`onPaste(event)`

Called before the browser pastes. Call `event.preventDefault()` to stop the paste, also of an image file. Up to 0.10.1, the editor still inserted the image.

{% highlight javascript %}
// onPaste callback
$('#summernote').summernote({
  callbacks: {
    onPaste: function(e) {
      console.log('Called event paste');
    }
  }
});

// summernote.paste
$('#summernote').on('summernote.paste', function(we, e) {
  console.log('Called event paste');
});
{% endhighlight %}

This example pastes text without its format. It stops the paste only if there is text, so that images can still be pasted. All the text goes into one paragraph:

{% highlight javascript %}
$('#summernote').summernote({
  callbacks: {
    onPaste: function(e) {
      var text = e.originalEvent.clipboardData.getData('Text');
      if (text) {
        e.preventDefault();
        $(this).summernote('insertText', text);
      }
    }
  }
});
{% endhighlight %}

### onScroll

`onScroll(event)`

Called when the editing area scrolls. It scrolls only if its height is limited, for example with `height`.

{% highlight javascript %}
$('#summernote').summernote({
  height: 200,
  callbacks: {
    onScroll: function(e) {
      console.log('scrolled to', e.target.scrollTop);
    }
  }
});

// summernote.scroll
$('#summernote').on('summernote.scroll', function(we, e) {
  console.log('scrolled to', e.target.scrollTop);
});
{% endhighlight %}

## Custom button

You can create a button of your own and add it to the toolbar or to a popover.

### Define button

Write a function that creates the button with `$.summernote.ui.button`. These are its main options:

- `contents`: HTML of the button
- `tooltip`: text to show when the mouse is over the button
- `click`: function to call when the button is clicked
- `className`: class names to add to the button
- `codeviewKeepButton`: `true` keeps the button enabled in the code view

This button inserts the text 'hello'.

{% highlight javascript %}
var HelloButton = function(context) {
  var ui = $.summernote.ui;

  // create button
  var button = ui.button({
    contents: '<i class="note-icon-pencil"></i> Hello',
    tooltip: 'hello',
    click: function() {
      // invoke insertText method with 'hello' on editor module.
      context.invoke('editor.insertText', 'hello');
    }
  });

  return button.render(); // return button as jquery object
};
{% endhighlight %}

### Using button with options

Give the button a name in the `buttons` option, and use that name in the `toolbar` option.

{% highlight javascript %}
$('.summernote').summernote({
  toolbar: [
    ['mybutton', ['hello']]
  ],

  buttons: {
    hello: HelloButton
  }
});
{% endhighlight %}

This toolbar has only the new button. To keep the default buttons, add your group to them:

{% highlight javascript %}
$('.summernote').summernote({
  toolbar: $.summernote.options.toolbar.concat([
    ['mybutton', ['hello']]
  ]),

  buttons: {
    hello: HelloButton
  }
});
{% endhighlight %}

You can use the button in the `popover` option in the same way.

## Custom icons

You can replace the icons of the editor with your own, for example with SVG.

### Define your own icons

Set the icons with the `icons` option. A value is a class name, or HTML that starts with `<`. Up to 0.10.1, `font` had to be a class name. Icons that you leave out keep their default. The names are in [settings.ts]({{ site.repository }}/blob/v{{ site.version }}/src/js/settings.ts).

{% highlight javascript %}
$('.summernote').summernote({
  icons: {
    bold: '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1h5a3 3 0 0 1 2 5 3.5 3.5 0 0 1-2 7H3z"/></svg>',
    italic: 'my-icon my-icon-italic'
  }
});
{% endhighlight %}

## Colors and dark mode

The Bootstrap 5 and Lite versions are dark inside an element with `data-bs-theme="dark"`, for example `<html data-bs-theme="dark">`. The editor does not follow the setting of the system.

The colors are CSS custom properties. Set them on any element around the editor:

{% highlight css %}
.my-form {
  --note-bar-bg: #eef3f8;     /* toolbar and status bar */
  --note-border-color: #b6c4d2;
  --note-focus-color: #0b5cad;
}
{% endhighlight %}

The [list of the properties]({{ site.repository }}/blob/v{{ site.version }}/src/styles/summernote/README.md#colors) is next to the source of the styles. With Bootstrap, buttons, menus and dialogs have the colors of Bootstrap.

## Module system

Summernote is made of modules. You can add your own.

### Key terms

- Module: a part of the editor, such as the toolbar or the link dialog.
- Context: one editor. It holds the modules, the options and the elements of the editor.
- Renderer: a function that creates an element.
- UI: the renderers for buttons, dropdowns, dialogs and so on.

### Module

A module is a function that gets the context. It is called with `new`, so it adds its methods to `this`. The editor calls the three methods below, if the module has them.

#### initialize

Called when the editor is created. Add elements and events here.

{% highlight javascript %}
this.initialize = function() {
  // create button
  var button = ui.button({
    className: 'note-btn-bold',
    contents: '<i class="note-icon-bold"></i>',
    click: function(e) {
      context.invoke('editor.bold'); // invoke bold method of a module named editor
    }
  });

  // generate jQuery element from button instance.
  this.$button = button.render();
  $toolbar.append(this.$button);
};
{% endhighlight %}

#### destroy

Called when the editor is destroyed. Remove what `initialize` added.

{% highlight javascript %}
this.destroy = function() {
  this.$button.remove();
  this.$button = null;
};
{% endhighlight %}

#### events

This is an object, not a method. It has jQuery events of the original element and their handlers. The editor binds them after `initialize` and removes them when it is destroyed.

{% highlight javascript %}
this.events = {
  'summernote.keyup': function(we, e) {
    console.log('Key is released:', e.key);
  }
};
{% endhighlight %}

#### shouldInitialize

Called before `initialize`. If it returns `false`, the module is not used. For example, the popover of the air mode does this:

{% highlight javascript %}
this.shouldInitialize = function() {
  return context.options.airMode && !$.summernote.lists.isEmpty(context.options.popover.air);
};
{% endhighlight %}

#### A complete module {#complete-module}

This module adds a bold button at the end of the toolbar. `hello` is a method that you can call from outside.

{% highlight javascript %}
// @param {Object} context - states of editor
var MyModule = function(context) {
  // layoutInfo has the elements of the editor
  // (note, editor, toolbar, editingArea, editable, codable, statusbar)
  var $toolbar = context.layoutInfo.toolbar;

  // ui is a set of renderers to build ui elements.
  var ui = $.summernote.ui;

  this.shouldInitialize = function() {
    return !context.options.airMode;
  };

  this.initialize = function() {
    var button = ui.button({
      className: 'note-btn-bold',
      contents: '<i class="note-icon-bold"></i>',
      click: function(e) {
        context.invoke('editor.bold');
      }
    });

    this.$button = button.render();
    $toolbar.append(this.$button);
  };

  this.destroy = function() {
    this.$button.remove();
    this.$button = null;
  };

  this.hello = function(name) {
    context.invoke('editor.insertText', 'hello ' + name);
  };
};
{% endhighlight %}

For more examples, see the [built-in modules]({{ site.repository }}/tree/v{{ site.version }}/src/js/module).

### Module with options

Add your module with the `modules` option. The option replaces all the built-in modules, so start from the defaults. With only `modules: { myModule: MyModule }`, the editor would be empty and have none of the default buttons.

{% highlight javascript %}
$('.summernote').summernote({
  modules: $.extend({}, $.summernote.options.modules, {
    myModule: MyModule
  })
});
{% endhighlight %}

Call a method of the module with the name of the module.

{% highlight javascript %}
$('.summernote').summernote('myModule.hello', 'world');
{% endhighlight %}

### Plugin

A plugin is a module that every editor on the page gets. Add it to `$.summernote.plugins` before you create the editors.

{% highlight javascript %}
// src/mymodule.js
$.extend($.summernote.plugins, {
  myModule: function(context) {
    // define module
    // ...
  }
});
{% endhighlight %}

See [plugin-hello]({{ site.repository }}/blob/v{{ site.version }}/public/plugin/hello/summernote-ext-hello.js) for a complete plugin.

Plugins for versions before v0.7.0 were written in another way and do not work with later versions.
{: #plugin-was-redesigned-by-new-module-system-after-v070}

## Modules

### Notification / Information Area

The editor has an area for messages, `.note-status-output`. It is below the editing area, in air mode too. It is hidden while it is empty.

The area can contain any HTML. It has styles for the alerts of Bootstrap: `alert-info`, `alert-success`, `alert-warning` and `alert-danger`.

{% highlight javascript %}
$('.note-status-output').html(
  '<div class="alert alert-danger">' +
  'This is an error using a Bootstrap alert that has been restyled to fit here.' +
  '</div>'
);
{% endhighlight %}

This selector finds the areas of all the editors on the page. For one editor, use `$('#summernote').next('.note-editor').find('.note-status-output')`.

For plain text, leave out the alert.

{% highlight javascript %}
$('.note-status-output').html(
  'Text Information'
);
{% endhighlight %}

To move text to the right, put it in an element with the class `pull-right`. To color it, use `text-muted`, `text-primary`, `text-success`, `text-info`, `text-warning` or `text-danger`.

The editor uses the area too, and clears it when the font changes.
