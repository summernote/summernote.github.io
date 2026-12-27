// The "On this page" list of a documentation page: every h2, with its h3s
// below it. Also makes wide code and tables scroll inside themselves.
$(function () {
  var $toc = $('#toc');
  if (!$toc.length) {
    return;
  }

  var $content = $('.doc-content');
  var $box = $('.doc-toc');
  var details = $box.find('details')[0];
  var wide = window.matchMedia('(min-width: 1025px)');

  // List
  var $list = $('<ul class="nav"></ul>');
  var $sublist = null;

  $content.find('h2[id], h3[id]').not('.note-editor *').each(function () {
    var $item = $('<li></li>').append(
      $('<a></a>').attr('href', '#' + this.id).text($(this).text())
    );
    if (this.nodeName === 'H2' || !$list.children().length) {
      $sublist = null;
      $list.append($item);
    } else {
      if (!$sublist) {
        $sublist = $('<ul class="nav"></ul>').appendTo($list.children().last());
      }
      $sublist.append($item);
    }
  });

  if ($list.children().length) {
    $toc.append($list);
    $box.prop('hidden', false);
  }

  // Always open beside the text; on small screens it opens on request and
  // closes after a choice.
  var fit = function () {
    details.open = wide.matches;
  };
  fit();
  wide.addEventListener('change', fit);
  $toc.on('click', 'a', function () {
    if (!wide.matches) {
      details.open = false;
    }
  });

  // Mark the section being read and keep its entry in view
  $(document.body).on('activate.bs.scrollspy', function () {
    $toc.find('[aria-current]').removeAttr('aria-current');
    var $link = $toc.find('.active > a').last().attr('aria-current', 'true');
    if (!wide.matches || !$link.length) {
      return;
    }
    var box = $box[0].getBoundingClientRect();
    var link = $link[0].getBoundingClientRect();
    if (link.top < box.top || link.bottom > box.bottom) {
      $box[0].scrollTop += link.top - box.top - box.height / 2;
    }
  }).scrollspy({ target: '#toc', offset: $('.site-header').height() + 90 });

  // Scrolling boxes need a tab stop for the keyboard
  $content.find('table').not('.note-editor *').wrap('<div class="table-wrap"></div>');
  var markScrollers = function () {
    $content.find('.table-wrap, .highlight pre').each(function () {
      var name = $(this).is('pre') ? 'Code' : 'Table';
      if (this.scrollWidth > this.clientWidth) {
        $(this).attr({ tabindex: 0, role: 'group', 'aria-label': name });
      } else {
        $(this).removeAttr('tabindex role aria-label');
      }
    });
  };
  markScrollers();
  $(window).on('load resize', markScrollers);
});
