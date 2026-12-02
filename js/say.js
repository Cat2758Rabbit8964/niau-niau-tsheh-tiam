// 台語教學:點喇叭播放辭典音檔,一次只播一個
(function () {
  var player = new Audio();
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.say');
    if (!btn) return;
    player.pause();
    player.src = btn.dataset.src;
    player.play().catch(function () {
      btn.textContent = '⚠️';
      btn.title = '音檔無法播放';
    });
  });
})();
