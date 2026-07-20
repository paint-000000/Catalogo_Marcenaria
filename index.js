/* ═══════════════════════════════════════════════════════════════
   index.js · script específico da HOME
   Espelha a arquitetura do site de pisos: catalogo.js = motor
   compartilhado; index.js = comportamento da página inicial.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  // Ano corrente no rodapé
  const y = document.getElementById('footer-year');
  if (y) y.textContent = new Date().getFullYear();
})();
