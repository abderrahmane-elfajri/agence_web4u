(function () {
  var key = 'agence-web4u-theme';
  var theme = 'dark';
  try {
    var saved = localStorage.getItem(key);
    if (saved === 'dark' || saved === 'light') theme = saved;
  } catch (e) {}
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
})();
