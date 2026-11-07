// Pyta o potwierdzenie przed wysłaniem każdego formularza,
// który ma atrybut data-potwierdz="tekst pytania"
document.addEventListener('submit', function (e) {
  const pytanie = e.target.dataset.potwierdz;

  if (pytanie && !confirm(pytanie)) {
    e.preventDefault();
  }
});

// ===== Przełącznik motywu (jasny / ciemny) =====
(function () {
  var html = document.documentElement;
  var przyciski = document.querySelectorAll('.motyw-przycisk');

  function zaznacz() {
    var aktualny = html.getAttribute('data-motyw');
    przyciski.forEach(function (p) {
      p.setAttribute('aria-pressed', p.dataset.motyw === aktualny ? 'true' : 'false');
    });
  }

  przyciski.forEach(function (p) {
    p.addEventListener('click', function () {
      html.setAttribute('data-motyw', p.dataset.motyw);
      try { localStorage.setItem('motyw', p.dataset.motyw); } catch (e) {}
      zaznacz();
    });
  });

  // dopóki użytkownik nie wybierze motywu sam, podążamy za ustawieniem systemu
  window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', function (e) {
    var zapisany = null;
    try { zapisany = localStorage.getItem('motyw'); } catch (err) {}
    if (!zapisany) {
      html.setAttribute('data-motyw', e.matches ? 'light' : 'dark');
      zaznacz();
    }
  });

  zaznacz();
})();