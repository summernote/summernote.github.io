---
layout: doc
bodyClass: doc
title: Plugins
description: Add buttons and features to the editor with plugins, or write your own.
permalink: /plugins/
menu: true
---
{% capture plugin_js %}{% raw %}
/**
 * summernote-ext-example.js
 *
 * Adds a button that asks for a text and inserts it highlighted.
 */
(function(factory) {
  if (typeof define === 'function' && define.amd) {
    // AMD. Register as an anonymous module.
    define(['jquery'], factory);
  } else if (typeof module === 'object' && module.exports) {
    // Node/CommonJS
    module.exports = factory(require('jquery'));
  } else {
    // Browser globals
    factory(window.jQuery);
  }
}(function($) {
  // 1. The texts, for each language
  $.extend(true, $.summernote.lang, {
    'en-US': {
      examplePlugin: {
        title: 'Insert highlighted text',
        label: 'Text',
        insert: 'Insert'
      }
    },
    'ko-KR': {
      examplePlugin: {
        title: '강조한 글 넣기',
        label: '글',
        insert: '넣기'
      }
    }
  });

  // 2. The default options
  var defaults = {
    icon: '<i class="note-icon-pencil"></i>',
    color: '#ffff00'
  };

  $.extend($.summernote.plugins, {
    /**
     * @param {Object} context - the editor that the plugin belongs to
     */
    'examplePlugin': function(context) {
      var self = this;
      var ui = $.summernote.ui; // creates buttons and dialogs in the style of the page
      var options = context.options;
      var lang = options.langInfo.examplePlugin;
      var settings = $.extend({}, defaults, options.examplePlugin);

      // 3. The button, which gets the name `examplePlugin`
      context.memo('button.examplePlugin', function() {
        return ui.button({
          contents: settings.icon,
          tooltip: lang.title,
          click: context.createInvokeHandler('examplePlugin.show')
        }).render();
      });

      // 4. Runs when the editor is created
      this.initialize = function() {
        var $container = options.dialogsInBody ? $(document.body) : options.container;
        var id = 'note-example-text-' + options.id; // unique for each editor

        this.$dialog = ui.dialog({
          title: lang.title,
          fade: options.dialogsFade,
          lang: options.langInfo,
          body:
            '<div class="form-group note-form-group">' +
              '<label for="' + id + '" class="note-form-label">' + lang.label + '</label>' +
              '<input id="' + id + '" class="form-control note-input note-example-text" type="text">' +
            '</div>',
          footer:
            '<button type="button" class="btn btn-primary note-btn note-btn-primary note-example-btn">' +
              lang.insert +
            '</button>'
        }).render().appendTo($container);
      };

      // 5. Runs when the editor is destroyed: remove what `initialize` added
      this.destroy = function() {
        ui.hideDialog(this.$dialog);
        this.$dialog.remove();
      };

      // 6. Runs on a click on the button
      this.show = function() {
        // The editor loses the caret to the dialog, so keep it
        context.invoke('editor.saveRange');

        this.askText().then(function(text) {
          context.invoke('editor.restoreRange');
          if (text) {
            var $mark = $('<mark>').css('background-color', settings.color).text(text);
            context.invoke('editor.insertNode', $mark[0]);
          }
        }, function() {
          context.invoke('editor.restoreRange');
        });
      };

      // 7. Opens the dialog. The promise is rejected if the user closes it.
      this.askText = function() {
        var $input = this.$dialog.find('.note-example-text').val('');
        var $button = this.$dialog.find('.note-example-btn');

        return $.Deferred(function(deferred) {
          var submit = function(event) {
            event.preventDefault();
            deferred.resolve($input.val());
            ui.hideDialog(self.$dialog);
          };

          ui.onDialogShown(self.$dialog, function() {
            context.triggerEvent('dialog.shown');
            $input.trigger('focus').on('keydown', function(event) {
              if (event.key === 'Enter') {
                submit(event);
              }
            });
            $button.on('click', submit);
          });

          ui.onDialogHidden(self.$dialog, function() {
            $input.off();
            $button.off();
            if (deferred.state() === 'pending') {
              deferred.reject();
            }
          });

          ui.showDialog(self.$dialog);
        }).promise();
      };
    }
  });
}));
{% endraw %}{% endcapture %}

## Plugins

Before you write a plugin, look at [awesome-summernote](https://github.com/summernote/awesome-summernote){:target="_blank"}. The list may already have what you need.

### Adding a Plugin

Load the script of the plugin after Summernote. Some plugins also have a stylesheet, or language files that go after the script.

Summernote comes with three plugins in `dist/plugin`: `databasic`, `hello` and `specialchars`. This page uses `specialchars`, which adds a dialog with special characters. Its icon comes from Font Awesome 4.

{% highlight html %}
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Summernote with a plugin</title>
  <!-- include libraries(jQuery, bootstrap) -->
  <link href="{{ site.cdn }}/bootstrap@{{ site.bootstrap3_version }}/dist/css/bootstrap.min.css" rel="stylesheet">
  <script src="{{ site.cdn }}/jquery@{{ site.jquery_version }}/dist/jquery.min.js"></script>
  <script src="{{ site.cdn }}/bootstrap@{{ site.bootstrap3_version }}/dist/js/bootstrap.min.js"></script>

  <!-- include summernote css/js -->
  <link href="{{ site.cdn }}/summernote@{{ site.version }}/dist/summernote.min.css" rel="stylesheet">
  <script src="{{ site.cdn }}/summernote@{{ site.version }}/dist/summernote.min.js"></script>

  <!-- include the plugin, and the font of its icon -->
  <link href="{{ site.cdn }}/font-awesome@4.7.0/css/font-awesome.min.css" rel="stylesheet">
  <script src="{{ site.cdn }}/summernote@{{ site.version }}/dist/plugin/specialchars/summernote-ext-specialchars.js"></script>
</head>
<body>
  <div id="summernote"><p>Hello Summernote</p></div>
  <script>
    $('#summernote').summernote({
      toolbar: [
        ['font', ['bold', 'underline', 'clear']],
        ['insert', ['link', 'picture', 'specialchars']]
      ]
    });
  </script>
</body>
</html>
{% endhighlight %}

### Add the button of a plugin {#adding-the-interactive-modules}

A plugin gives its button a name. Add the name to the `toolbar` option, in a group of its own or in another one. The examples use `examplePlugin`, the plugin of the [next section](#creating-plugins).

{% highlight javascript %}
$(document).ready(function() {
  $('#summernote').summernote({
    toolbar: [
      ['style', ['style']],
      ['font', ['bold', 'underline', 'clear']],
      ['insert', ['link', 'picture']],

      // a group for the button of the plugin
      ['custom', ['examplePlugin']]
    ]
  });
});
{% endhighlight %}

The button can also be in a popover, here in the one of images. Your `popover` option replaces the default one, so list the popovers and buttons that you want to keep.

{% highlight javascript %}
$(document).ready(function() {
  $('#summernote').summernote({
    popover: {
      image: [
        ['resize', ['resizeFull', 'resizeHalf', 'resizeQuarter', 'resizeNone']],
        ['float', ['floatLeft', 'floatRight', 'floatNone']],
        ['remove', ['removeMedia']],
        ['custom', ['examplePlugin']]
      ],
      link: [
        ['link', ['linkDialogShow', 'unlink']]
      ],
      table: [
        ['add', ['addRowDown', 'addRowUp', 'addColLeft', 'addColRight']],
        ['merge', ['mergeCells', 'splitCell']],
        ['delete', ['deleteRow', 'deleteCol', 'deleteTable']]
      ]
    }
  });
});
{% endhighlight %}

### Creating Plugins

This is a complete plugin. It adds a button that opens a dialog, asks for a text and inserts it highlighted. Save it as `summernote-ext-example.js`, load it after Summernote and add `examplePlugin` to the toolbar. It works with all styles of Summernote. Try it with the pencil button:

<div class="example-plugin"><p>Put the caret here and click the pencil.</p></div>
{::nomarkdown}
<script>
{{ plugin_js | strip }}
</script>
{:/nomarkdown}
<script>
  $(function() {
    $('.example-plugin').summernote({
      height: 100,
      toolbar: [
        ['font', ['bold', 'underline', 'clear']],
        ['custom', ['examplePlugin']],
        ['view', ['codeview']]
      ]
    });
  });
</script>

{% highlight javascript %}
{{ plugin_js | strip }}
{% endhighlight %}

The next sections explain the numbered parts.

#### Language

Part 1 adds the texts of the plugin to those of Summernote. The editor merges the chosen language over `en-US` into `options.langInfo`, so a language without your texts shows the English ones. You can move the other languages to files of their own. Load such a file after Summernote.

#### Options {#plugin-options}

Part 2 has the default options. Users change them under the name of the plugin:

{% highlight javascript %}
$('#summernote').summernote({
  toolbar: [
    ['custom', ['examplePlugin']]
  ],
  examplePlugin: {
    color: '#cce5ff'
  }
});
{% endhighlight %}

Summernote does not merge the nested options of a plugin. The plugin does it itself, so that the icon stays the default here.

#### Functions {#the-plugin-functionality}

`$.summernote.plugins` holds a constructor for each plugin. Every editor on the page creates its own instance and passes its `context`:

- `context.options` has the options of the editor.
- `context.layoutInfo` has its elements, such as `editor`, `toolbar` and `editable`.
- `context.memo('button.name', ...)` adds a button, as in part 3.
- `context.invoke('module.method', ...)` calls a method of the editor or of a plugin, for example `editor.insertNode`. `context.createInvokeHandler` makes a click handler of it.

`initialize` and `destroy` in parts 4 and 5 are called by Summernote. To react to events, set `this.events` as well. The [hello](https://github.com/summernote/summernote/blob/main/packages/plugin-hello/src/summernote-ext-hello.js){:target="_blank"} plugin shows this.

Parts 6 and 7 have names of our own. Commands such as `editor.insertNode` add an undo step and trigger the change event.

### Modal Markup

`ui.dialog` creates a dialog in the style of the page. The markup of its body and footer is yours. Bootstrap styles its own classes, and the Lite style those that start with `note-`. If you set both, one plugin works with all styles.

If you do need to know the style, `$.summernote.interface` is `bs3`, `bs4`, `bs5` or `lite`.

Ids have to be unique in the page. With several editors, add `options.id` to them as the plugin above does.

#### Form Layout

{% highlight javascript %}
var body =
  '<div class="form-group note-form-group">' +
    '<label for="note-input-1" class="note-form-label">Input Label 1</label>' +
    '<input type="text" id="note-input-1" class="form-control note-input">' +
    '<div class="help-block form-text note-help-block">Helpful text block</div>' +
  '</div>';
{% endhighlight %}

#### Tabbed Panes Layout

The first tab belongs to the last pane, because the Lite style shows the last pane until the user chooses another one. Bootstrap shows the pane that is `active`.

{% highlight javascript %}
var tab = function(id, title, active) {
  return '<li class="nav-item note-nav-item' + active + '">' +
    // Bootstrap 5 reads data-bs-toggle, Bootstrap 3 and 4 data-toggle
    '<a class="nav-link note-nav-link' + active + '" href="#' + id + '" data-toggle="tab" data-bs-toggle="tab">' +
      title +
    '</a>' +
  '</li>';
};

var body =
  '<ul class="nav nav-tabs note-nav note-nav-tabs">' +
    tab('note-pane-1', 'Pane 1', ' active') +
    tab('note-pane-2', 'Pane 2', '') +
    tab('note-pane-3', 'Pane 3', '') +
  '</ul>' +
  '<div class="tab-content note-tab-content">' +
    '<div class="tab-pane note-tab-pane" id="note-pane-2">Content 2</div>' +
    '<div class="tab-pane note-tab-pane" id="note-pane-3">Content 3</div>' +
    '<div class="tab-pane note-tab-pane active" id="note-pane-1">Content 1</div>' +
  '</div>';
{% endhighlight %}
