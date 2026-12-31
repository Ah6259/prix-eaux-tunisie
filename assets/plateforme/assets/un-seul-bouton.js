/* § 99.6 (Ahmed, 21/12/2026) : le bouton « Demander » existe en haut (collant) ET en bas du formulaire, mais JAMAIS deux fois sur le
   même écran : quand le bouton du bas est visible, celui du haut s'efface s'il est collé en haut de l'écran ; si le haut est à sa
   place normale (formulaire court, tout tient sur l'écran), c'est celui du bas qui s'efface. Commun à tous les services. */
(function () {
  var haut = document.querySelector(".avance"), bas = document.querySelector(".avance-bas");
  if (!haut || !bas) return;
  var form = haut.closest("form") || haut.parentElement;
  function maj() {
    var r = bas.getBoundingClientRect(), vu = r.top < innerHeight && r.bottom > 0;
    var ligne = parseFloat(getComputedStyle(haut).top) || 0, colle = form.getBoundingClientRect().top < ligne - 1;
    haut.classList.toggle("cache-un", vu && colle);
    bas.classList.toggle("cache-un", vu && !colle);
  }
  addEventListener("scroll", maj, { passive: true }); addEventListener("resize", maj); maj();
})();
