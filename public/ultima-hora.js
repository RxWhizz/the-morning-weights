// Última hora: pasa cada hora a la del lector y quita lo caducado, aunque la web lleve horas sin rehacerse.
(function () {
  var panel = document.getElementById('ultima-hora');
  if (!panel) return;
  var idioma = document.documentElement.lang === 'es' ? 'es-ES' : 'en-US';
  var hora = new Intl.DateTimeFormat(idioma, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  function dia(d) { return d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate(); }
  function repasar() {
    var ahora = new Date(), vivos = 0;
    panel.querySelectorAll('li').forEach(function (li) {
      var caduca = new Date(li.dataset.caduca);
      li.hidden = !(caduca > ahora);
      if (li.hidden) return;
      vivos++;
      var t = li.querySelector('time'), casilla = li.querySelector('.hora');
      // sin hora, el aviso es del día en que se vio: doce horas antes de caducar
      var de = t ? new Date(t.dateTime) : new Date(caduca - 12 * 3600e3), hoy = dia(de) === dia(ahora);
      if (t) t.textContent = hoy ? hora.format(de) : panel.dataset.ayer + ' ' + hora.format(de);
      else casilla.textContent = hoy ? panel.dataset.hoy : panel.dataset.ayer;
    });
    panel.hidden = !vivos;
  }
  repasar();
  setInterval(repasar, 60e3);
})();
