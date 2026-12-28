---
layout: doc
bodyClass: doc
title: Getting started
description: An overview of Summernote, how to download and use, basic features, examples, and more.
permalink: /getting-started/
menu: true
---
{% capture bs4_html %}{% include bs4.html %}{% endcapture %}
{% capture bs5_html %}{% include bs5.html %}{% endcapture %}
{% capture lite_html %}{% include lite.html %}{% endcapture %}

## Get Summernote

### Compiled CSS, JS

The archive contains the compiled CSS and JavaScript for each style, minified and not, with the icon fonts, the languages and three plugins.

<a href="{{ site.repository }}/releases/download/v{{ site.version }}/summernote-{{ site.version }}-dist.zip" class="btn-important ">Download compiled</a>

### Install with npm {#npm}

{% highlight bash %}
npm install summernote jquery
{% endhighlight %}

With Bootstrap 3 or 4, install `jquery@3` instead.

The package contains the same files in its `dist` folder, for example `dist/summernote-lite.js`, `dist/lang/summernote-ko-KR.js` and `dist/plugin/hello/summernote-ext-hello.js`. See [use with a bundler](#bundler) for the imports.

### Download source code

Get the latest source code, written in TypeScript and Sass, from GitHub.
[Download]({{ site.repository }}/archive/main.zip)

### Clone or fork on GitHub {#clone-or-fork-via-github}

Clone or fork the [project]({{ site.repository }}) to change Summernote itself.

## Installation

### Requires HTML5 doctype

Start your page with <code>&lt;!DOCTYPE html&gt;</code>. Bootstrap needs it.

{% highlight html %}
<!DOCTYPE html>
<html lang="en">
...
</html>
{% endhighlight %}

### Include js/css

Summernote needs jQuery and, except for the Lite style, Bootstrap. Pick the files for the Bootstrap version of your page:

| Your page uses | Summernote files | jQuery |
| --- | --- | --- |
| Bootstrap 3 | `summernote.css`, `summernote.js` | 3 |
| [Bootstrap 4](#for-bootstrap-4) | `summernote-bs4.css`, `summernote-bs4.js` | 3 |
| [Bootstrap 5](#for-bootstrap-5) | `summernote-bs5.css`, `summernote-bs5.js` | 3 or 4 |
| [No Bootstrap](#without-bootstrap-lite) | `summernote-lite.css`, `summernote-lite.js` | 3 or 4 |
{: .table}

jQuery 4 is supported since v0.10.0, with the Bootstrap 5 and Lite styles only.

For Bootstrap 3, include the following code in the <code>head</code> of your page.

{% highlight html %}
<!-- include libraries(jQuery, bootstrap) -->
<link href="{{ site.cdn }}/bootstrap@{{ site.bootstrap3_version }}/dist/css/bootstrap.min.css" rel="stylesheet">
<script src="{{ site.cdn }}/jquery@{{ site.jquery_version }}/dist/jquery.min.js"></script>
<script src="{{ site.cdn }}/bootstrap@{{ site.bootstrap3_version }}/dist/js/bootstrap.min.js"></script>

<!-- include summernote css/js -->
<link href="{{ site.cdn }}/summernote@{{ site.version }}/dist/summernote.min.css" rel="stylesheet">
<script src="{{ site.cdn }}/summernote@{{ site.version }}/dist/summernote.min.js"></script>
{% endhighlight %}

If you host the files yourself, change the paths. Keep the `font` folder next to the stylesheet of Summernote.

You can also put the scripts at the end of the <code>body</code>. Keep their order: jQuery, Bootstrap, Summernote, then languages and plugins.

> **Icons**
>
> Summernote has its own icon font and does not need Font Awesome. You can still use Font Awesome, or any other icons, in your [custom buttons](/deep-dive/#custom-button), and replace the icons of the toolbar with the [icons](/deep-dive/#custom-icons) option.
{: #fontawesome-dependency}

### Embed

Summernote can be used with or without a <code>form</code>.

Without a <code>form</code>, put a <code>div</code> where you want the editor.

{% highlight html %}
<div id="summernote">Hello Summernote</div>
{% endhighlight %}

In a <code>form</code>, use a <code>textarea</code> with a <code>name</code>. Summernote keeps its value up to date, so that your server receives the content under that name. Changes in the code view follow when the user leaves the code view. Set <code>method="post"</code>: with <code>get</code>, the content becomes part of the URL, whose length is limited.

{% highlight html %}
<form method="post">
  <textarea id="summernote" name="editordata"></textarea>
</form>
{% endhighlight %}

To include what is in an open code view, close the code view when the form is submitted. This also applies the [filter of the code view](/deep-dive/#xss-protection-for-codeview). Run this when the document is ready:

{% highlight javascript %}
$('form').on('submit', function() {
  $(this).find('textarea').each(function() {
    var $note = $(this);
    if ($note.data('summernote') && $note.summernote('codeview.isActivated')) {
      $note.summernote('codeview.deactivate');
    }
  });
});
{% endhighlight %}

Anyone can send a request to your server without the editor, so sanitize the HTML there.

### Run summernote

Run the script below when the document is ready.

{% highlight javascript %}
$(document).ready(function() {
  $('#summernote').summernote();
});
{% endhighlight %}

<code>$(document).ready</code> waits until the element exists. You need it if your script is in the <code>head</code>. With Bootstrap 5 you always need it, because Bootstrap adds its jQuery methods only when the document is ready.

### Simple example

Save the code below as `index.html` and open it in your browser.

{% highlight html %}
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Summernote</title>
  <link href="{{ site.cdn }}/bootstrap@{{ site.bootstrap3_version }}/dist/css/bootstrap.min.css" rel="stylesheet">
  <script src="{{ site.cdn }}/jquery@{{ site.jquery_version }}/dist/jquery.min.js"></script>
  <script src="{{ site.cdn }}/bootstrap@{{ site.bootstrap3_version }}/dist/js/bootstrap.min.js"></script>
  <link href="{{ site.cdn }}/summernote@{{ site.version }}/dist/summernote.min.css" rel="stylesheet">
  <script src="{{ site.cdn }}/summernote@{{ site.version }}/dist/summernote.min.js"></script>
</head>
<body>
  <div id="summernote"><p>Hello Summernote</p></div>
  <script>
    $(document).ready(function() {
      $('#summernote').summernote();
    });
  </script>
</body>
</html>
{% endhighlight %}

### For Bootstrap 4

Use `summernote-bs4.js` and `summernote-bs4.css`.

{::nomarkdown}
{% include demo-frame.html id="bs4-frame" title="Demo of Summernote with Bootstrap 4" height="200" html=bs4_html %}
{:/nomarkdown}

{% highlight html %}
{{ bs4_html | strip }}
{% endhighlight %}

### For Bootstrap 5

Use `summernote-bs5.js` and `summernote-bs5.css`.

{::nomarkdown}
{% include demo-frame.html id="bs5-frame" title="Demo of Summernote with Bootstrap 5" height="200" html=bs5_html %}
{:/nomarkdown}

{% highlight html %}
{{ bs5_html | strip }}
{% endhighlight %}

### Without Bootstrap (lite)

Without Bootstrap, use `summernote-lite.js` and `summernote-lite.css`.

When hosting these files locally, also copy the `font` directory and its contents from the compiled distribution. Keep `font` next to `summernote-lite.css`: the stylesheet loads the toolbar's icon fonts using relative URLs such as `font/summernote.woff2`. Copying only the JavaScript and CSS files will leave the icons missing.

For example, if the stylesheet is at `/assets/summernote/summernote-lite.css`, the fonts should be at `/assets/summernote/font/`. Use the JavaScript, CSS, and fonts from the same Summernote version. Lite still requires jQuery. The other styles need the same `font` directory.

{::nomarkdown}
{% include demo-frame.html id="lite-frame" title="Demo of Summernote without Bootstrap" height="220" html=lite_html %}
{:/nomarkdown}

{% highlight html %}
{{ lite_html | strip }}
{% endhighlight %}

### Use with a bundler {#bundler}

Import the files of one style from `summernote/dist`. This is the Lite style:

{% highlight javascript %}
import $ from 'jquery';
import 'summernote/dist/summernote-lite.css';
import 'summernote/dist/summernote-lite.js';

$('#summernote').summernote();
{% endhighlight %}

The stylesheet loads the icon fonts, so the bundler has to handle CSS and font files. Vite does this by default. For esbuild, add `--loader:.woff2=file --loader:.woff=file --loader:.ttf=file --loader:.eot=file`.

Bootstrap 5, the languages and the plugins look for a global `jQuery`. Set it in a file of its own, because imports run before the other code of a file:

{% highlight javascript %}
// jquery-global.js
import $ from 'jquery';

window.jQuery = window.$ = $;
{% endhighlight %}

{% highlight javascript %}
// main.js, after `npm install bootstrap @popperjs/core`
import './jquery-global.js';
import 'bootstrap/dist/css/bootstrap.css';
import 'bootstrap';
import 'summernote/dist/summernote-bs5.css';
import 'summernote/dist/summernote-bs5.js';
import 'summernote/dist/lang/summernote-ko-KR.js';

$(document).ready(function() {
  $('#summernote').summernote({
    lang: 'ko-KR'
  });
});
{% endhighlight %}

### TypeScript

Type declarations are part of the package since v0.10.0. They need the types of jQuery:

{% highlight bash %}
npm install --save-dev @types/jquery
{% endhighlight %}

Remove `@types/summernote` and your own declaration of `summernote()`, if you have them.

If you write `jquery-global.js` of the [bundler example](#bundler) as a `.ts` file, set the global with `Object.assign(window, { jQuery: $, $: $ })`. If TypeScript does not accept the import of a CSS file, add a file `css.d.ts` with `declare module '*.css';`.

## Basic API

Initialize Summernote.

{% highlight javascript %}
$('#summernote').summernote();
{% endhighlight %}

### Height and Focus

Pass an object to initialize Summernote with options. With the `focus` option, the editor gets the focus when it is created.

{% highlight javascript %}
$('#summernote').summernote({
  height: 300, // set editor height
  minHeight: null, // set minimum height of editor
  maxHeight: null, // set maximum height of editor
  focus: true // set focus to editable area after initializing summernote
});
{% endhighlight %}

With a height, the content scrolls and the bar below resizes the editor.

<div class="height"><p>blah blah~<br/>blah blah~<br/>blah blah~<br/>blah blah~<br/>blah blah~<br/>blah blah~<br/>blah blah~<br/>blah blah~<br/>blah blah~<br/>blah blah~<br/>blah blah~<br/>blah blah~<br/>blah blah~<br/>blah blah~<br/>blah blah~<br/>blah blah~<br/>blah blah~<br/>blah blah~<br/>blah blah~<br/>blah blah~<br/>blah blah~<br/>blah blah~<br/>blah blah~<br/>blah blah~</p></div>
<script>
  $(function() {
    $('.height').summernote({height: 150});
  });
</script>

Without a height, the editor grows with its content.

<div class="noheight"><p>press enter key.</p></div>
<script>
  $(function() {
    $('.noheight').summernote();
  });
</script>

### Destroy

Remove the editor and show the original element again. Only the first matched editor is destroyed.

{% highlight javascript %}
$('#summernote').summernote('destroy');
{% endhighlight %}

### Get &amp; set code

Get the HTML content of the first matched editor.

{% highlight javascript %}
var markupStr = $('#summernote').summernote('code');
{% endhighlight %}

If there are several editors, get the HTML of the second one with <a href="https://api.jquery.com/eq/">eq</a> of jQuery.

{% highlight javascript %}
var markupStr = $('.summernote').eq(1).summernote('code');
{% endhighlight %}

Pass a string of HTML to set the content. Like the other methods, this changes only the first matched editor. Use <a href="https://api.jquery.com/each/">each</a> of jQuery to change several.

{% highlight javascript %}
var markupStr = 'hello world';
$('#summernote').summernote('code', markupStr);
{% endhighlight %}

See [all methods of the API](/deep-dive/#basic-api) for more.

> **destroy and code**
>
> The jQuery methods `.destroy()` and `.code()` were removed in v0.7.0. Call them through `summernote()`, as above.
{: #destroy-and-code}

## i18n support

### Language

Include the file of the language after Summernote, for example <code>summernote-ko-KR.js</code>.

{% highlight html %}
<link href="{{ site.cdn }}/bootstrap@{{ site.bootstrap3_version }}/dist/css/bootstrap.min.css" rel="stylesheet">
<script src="{{ site.cdn }}/jquery@{{ site.jquery_version }}/dist/jquery.min.js"></script>
<script src="{{ site.cdn }}/bootstrap@{{ site.bootstrap3_version }}/dist/js/bootstrap.min.js"></script>

<link href="{{ site.cdn }}/summernote@{{ site.version }}/dist/summernote.min.css" rel="stylesheet">
<script src="{{ site.cdn }}/summernote@{{ site.version }}/dist/summernote.min.js"></script>

<!-- include summernote-ko-KR -->
<script src="{{ site.cdn }}/summernote@{{ site.version }}/dist/lang/summernote-ko-KR.min.js"></script>
{% endhighlight %}

Set the `lang` option.

{% highlight javascript %}
$(document).ready(function() {
  $('#summernote').summernote({
    lang: 'ko-KR' // default: 'en-US'
  });
});
{% endhighlight %}

<div class="lang"></div>
<script>
  $(document).ready(function() {
    $('.lang').summernote({
      lang: 'ko-KR',
      placeholder: 'move your mouse on toolbar...'
    });
  });
</script>

See the [list of languages]({{ site.repository }}/tree/main/packages/lang/src).

## Integration

These packages of other developers connect Summernote to a framework. All of them were released before v{{ site.version }}, so check which version of Summernote they use.

### Django

- [django-summernote](https://github.com/lqez/django-summernote){:target="\_blank"} adds Summernote to the Django admin and to your forms. It is on [PyPI](https://pypi.org/project/django-summernote/){:target="\_blank"}; the last release is 0.8.20.0 of 2021.

### Rails

- [summernote-rails](https://github.com/hackerwins/summernote-rails){:target="\_blank"} adds Summernote to the asset pipeline. The last release is 0.8.12.0 of 2019, for Summernote 0.8.12.

### Angular

- [ngx-summernote](https://github.com/lula/ngx-summernote){:target="\_blank"} is for Angular. Its last release, 1.0.0 of 2023, is for Angular 14 to 16.
- [angular-summernote](https://github.com/outsideris/angular-summernote){:target="\_blank"} is for AngularJS (1.x) and has not changed since 2020.

### React

- [@easylogic/react-summernote](https://github.com/easylogic/react-summernote){:target="\_blank"} is for React 18. The last release is 0.1.4 of 2024.
- [react-summernote](https://github.com/hackerwins/react-summernote){:target="\_blank"} is for React 15. The last release is 2.0.2 of 2020.

There are more in the list of [connectors](https://github.com/summernote/awesome-summernote#connectors){:target="\_blank"} in awesome-summernote, for example for Svelte and Flutter.
