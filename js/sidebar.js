// The menu that slides in on small screens
$(function () {
  var $header = $('.site-header');
  var $toggle = $('.menu-toggle');

  var isOpen = function () {
    return $toggle.attr('aria-expanded') === 'true';
  };

  var setOpen = function (open) {
    $toggle.attr('aria-expanded', String(open));
    $header.toggleClass('menu-open', open);
  };

  $toggle.on('click', function () {
    setOpen(!isOpen());
  });

  $(document)
    .on('keydown', function (e) {
      if (e.key === 'Escape' && isOpen() && !e.isDefaultPrevented()) {
        setOpen(false);
        $toggle.trigger('focus');
      }
    })
    // A click or the focus outside the header closes the menu.
    .on('click focusin', function (e) {
      if (isOpen() && !$(e.target).closest('.site-header').length) {
        setOpen(false);
      }
    });
});
