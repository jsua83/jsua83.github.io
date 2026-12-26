/* 방문 통계(GoatCounter) + 화면 오른쪽 위 "오늘 · 전체" 방문자 수 표시
   네 자료방(메인 · serinfo · readingjesus · bible)의 모든 페이지가 이 파일 하나를 불러 씁니다.
   새 페이지에는 </body> 바로 앞에 아래 한 줄만 넣으면 됩니다.
   <script src="https://jsua83.github.io/visitors.js" defer></script> */
(function () {
  'use strict';
  if (window.top !== window.self || document.getElementById('visitor-count')) return;

  var HOST = 'https://jsua83.goatcounter.com';
  var SITES = { serinfo: '설교 인포그래픽', readingjesus: '리딩지저스', bible: '성경통독' };
  var dir = location.pathname.split('/')[1];
  var known = Object.prototype.hasOwnProperty.call(SITES, dir);
  // 자료방마다 합계를 따로 셉니다 (같은 사람이 한 번에 여러 페이지를 봐도 1명)
  var KEY = 'visitors-' + (known ? dir : 'main');
  var NAME = known ? SITES[dir] : '말씀자료방';

  /* ---------- 오른쪽 위 표시 ---------- */
  var st = document.createElement('style');
  st.textContent =
    '#visitor-count{display:block;box-sizing:border-box;width:100%;align-self:stretch;flex:none;margin:0;padding:6px 12px;text-align:right;line-height:1;visibility:hidden}' +
    '#visitor-count.on{visibility:visible}' +
    '#visitor-count span{display:inline-block;padding:5px 11px;border:1px solid #cbd5e0;border-radius:20px;background:#fff;color:#2d3748;font:700 13px/1.2 "Noto Sans KR","Malgun Gothic",sans-serif;white-space:nowrap}' +
    '@media print{#visitor-count{display:none}}';
  document.head.appendChild(st);
  var box = document.createElement('div');
  box.id = 'visitor-count';
  var label = document.createElement('span');
  label.title = NAME + ' 방문자 수';
  box.appendChild(label);
  document.body.insertBefore(box, document.body.firstChild);

  /* 화면 숫자는 Abacus(무료 카운터)로 셉니다. GoatCounter 의 공개 숫자는 4시간마다만 바뀌고
     하루가 한국 시간 오전 9시에 시작해서 "오늘"을 표시할 수 없기 때문입니다.
     한 기기는 자료방마다 하루(한국 시간)에 1명으로 셉니다. */
  var COUNTER = 'https://abacus.jasoncameron.dev';
  var SPACE = 'jsua83-github-io';
  var site = known ? dir : 'main';

  function ask(action, key) {
    return fetch(COUNTER + '/' + action + '/' + SPACE + '/' + key).then(function (r) {
      if (r.status === 404) return { value: 0 };   // 아직 아무도 안 온 날
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (d) { return d.value; });
  }
  function showVisitors() {
    var today = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
    var action = 'get';
    try {
      var mine = localStorage.getItem('skipgc') === 't';   // #toggle-goatcounter 로 뺀 기기
      if (location.hostname === 'jsua83.github.io' && !navigator.webdriver && !mine &&
          localStorage.getItem('visited-' + site) !== today) {
        localStorage.setItem('visited-' + site, today);
        action = 'hit';
      }
    } catch (e) {}
    Promise.all([ask(action, site + '-' + today.replace(/-/g, '')), ask(action, site)])
      .then(function (n) {
        if (!n[1]) return;
        label.textContent = '오늘 ' + n[0].toLocaleString('ko-KR') + '명 · 전체 ' + n[1].toLocaleString('ko-KR') + '명';
        box.classList.add('on');
      })
      .catch(function () {});   // 숫자를 못 가져오면 아무것도 표시하지 않음
  }
  if (document.visibilityState === 'visible') showVisitors();
  else document.addEventListener('visibilitychange', function f() {
    if (document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange', f);
    showVisitors();
  });

  /* ---------- 방문 기록 ---------- */
  function countSite() {
    window.goatcounter.count({ path: KEY, title: NAME + ' 방문자 합계', event: true });
  }
  var gc = document.createElement('script');
  gc.async = true;
  gc.src = 'https://gc.zgo.at/count.js';
  gc.setAttribute('data-goatcounter', HOST + '/count');
  gc.onload = function () {
    if (document.visibilityState === 'visible') { countSite(); return; }
    document.addEventListener('visibilitychange', function f() {
      if (document.visibilityState !== 'visible') return;
      document.removeEventListener('visibilitychange', f);
      countSite();
    });
  };
  document.body.appendChild(gc);
})();
