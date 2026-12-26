(function () {
  var root = document.documentElement;
  root.removeAttribute('data-theme');
  root.style.colorScheme = 'dark';
  try {
    localStorage.removeItem('agence-web4u-theme');
  } catch (e) {}
})();
