/* =========================================================
   jquery-extras.js — дополнительное задание: элементы jQuery
   Подключается после jQuery и script.js. Не меняет логику script.js.
   Разделы: плавная прокрутка → кнопка «Наверх» → фильтр навыков
            → счётчики в кейсах
   ========================================================= */
(function ($) {
  "use strict";

  $(function () {
    initSmoothScroll();
    initBackToTop();
    initTechFilter();
    initCountUp();
  });

  /* 1. Плавная прокрутка по якорным ссылкам (меню, кнопка START) */
  function initSmoothScroll() {
    $('a[href^="#"]').on("click", function (e) {
      var href = $(this).attr("href");
      if (!href || href.length < 2) return;

      var $target = $(href);
      if (!$target.length) return;

      e.preventDefault();
      var offset = $(".topbar").outerHeight() || 0;
      $("html, body")
        .stop()
        .animate({ scrollTop: $target.offset().top - offset }, 600);
    });
  }

  /* 2. Кнопка «Наверх»: появляется после прокрутки вниз */
  function initBackToTop() {
    var $btn = $(
      '<button type="button" class="jq-to-top" aria-label="Наверх">▲ НАВЕРХ</button>',
    );
    $("body").append($btn);

    $(window).on("scroll", function () {
      if ($(this).scrollTop() > 400) {
        $btn.stop(true, true).fadeIn(200);
      } else {
        $btn.stop(true, true).fadeOut(200);
      }
    });

    $btn.on("click", function () {
      $("html, body").stop().animate({ scrollTop: 0 }, 500);
    });
  }

  /* 3. Фильтр карточек навыков по уровню владения */
  function initTechFilter() {
    var $grid = $(".tech-grid");
    if (!$grid.length) return;

    var $cards = $grid.find(".tech-card");

    /* Уровень берём из последнего <span> внутри .tech-level: «85%» */
    function levelOf($card) {
      return parseInt($card.find(".tech-level span").last().text(), 10) || 0;
    }

    var filters = [
      { label: "ВСЕ", test: function () { return true; } },
      { label: "ОСНОВНОЕ (80%+)", test: function (lvl) { return lvl >= 80; } },
      { label: "В РАЗВИТИИ (<80%)", test: function (lvl) { return lvl < 80; } },
    ];

    var $bar = $('<div class="jq-filter" role="group" aria-label="Фильтр навыков"></div>');

    filters.forEach(function (f, i) {
      var $btn = $(
        '<button type="button" class="pixel-btn pixel-btn-secondary btn-sm jq-filter__btn"></button>',
      ).text(f.label);

      if (i === 0) $btn.addClass("jq-filter__btn--active");

      $btn.on("click", function () {
        $bar.find(".jq-filter__btn").removeClass("jq-filter__btn--active");
        $(this).addClass("jq-filter__btn--active");
        applyFilter(f.test);
      });

      $bar.append($btn);
    });

    $grid.before($bar);

    function applyFilter(test) {
      $cards.stop(true, true);

      var $show = $cards.filter(function () {
        return test(levelOf($(this)));
      });
      var $hide = $cards.not($show);

      $hide.fadeOut(200);
      $show.delay(200).fadeIn(250);
    }
  }

  /* 4. Счётчики в бейджах кейсов: +42% LTV, -120 Ч/МЕС, +18% CR.
        Число плавно «набегает» один раз, когда бейдж появляется на экране. */
  function initCountUp() {
    $(".art-badge").each(function () {
      var $badge = $(this);
      var m = $.trim($badge.text()).match(/^([+-]?)(\d+)(.*)$/);
      if (!m) return;

      var sign = m[1];
      var end = parseInt(m[2], 10);
      var suffix = m[3];
      var played = false;

      function check() {
        if (played) return;
        var viewBottom = $(window).scrollTop() + $(window).height();
        if ($badge.offset().top < viewBottom - 40) {
          played = true;
          $(window).off("scroll", check);

          $({ n: 0 }).animate(
            { n: end },
            {
              duration: 1200,
              step: function (now) {
                $badge.text(sign + Math.round(now) + suffix);
              },
            },
          );
        }
      }

      $(window).on("scroll resize", check);
      check();
    });
  }
})(jQuery);