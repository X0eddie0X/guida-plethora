// Menu su telefono e collegamento Instagram.
(function () {
  var bottone = document.querySelector('.apri-menu');
  var menu = document.querySelector('.menu');
  if (bottone && menu) {
    var imposta = function (aperto) {
      menu.classList.toggle('aperto', aperto);
      bottone.setAttribute('aria-expanded', String(aperto));
      bottone.setAttribute('aria-label', aperto ? 'Chiudi il menu' : 'Apri il menu');
    };
    bottone.addEventListener('click', function () { imposta(!menu.classList.contains('aperto')); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) imposta(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('aperto')) { imposta(false); bottone.focus(); }
    });
  }
  var ig = document.getElementById('instagram');
  if (ig && window.PLETHORA.instagram) { ig.href = window.PLETHORA.instagram; ig.hidden = false; }
})();
