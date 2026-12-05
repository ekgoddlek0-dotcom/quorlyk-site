// 12-05 임신·출산·육아 지원금 계산기. 브라우저 안에서만 계산(서버·AI 호출 없음). 금액 단위: 만원.
// 2027년 수치는 정부 예산 기준이고, 지급 근거 법(아동기본수당법)은 국회 심사 중이다 — 화면 고지와 함께 쓴다.
(function () {
  var M = 24; // 월 지급 항목은 출생 후 24개월 기준으로 더한다

  function items(o) {
    var uni = [], work = [], wed = [];
    var order = o.order; // 1, 2, 3(셋째 이상)
    uni.push({ n: '임신·출산 진료비 바우처', a: 100, k: '바우처', t: '국민행복카드, 임신 확인 후' });

    if (o.born === '2026') {
      uni.push({ n: '첫만남이용권', a: order === 1 ? 200 : 300, k: '바우처', t: '국민행복카드 포인트' });
      if (o.care === 'home') {
        uni.push({ n: '부모급여 0세 (월 100만 × 12개월)', a: 1200, k: '현금', t: '' });
        uni.push({ n: '부모급여 1세 (월 50만 × 12개월)', a: 600, k: '현금', t: '' });
      } else {
        uni.push({ n: '부모급여 (어린이집 이용)', a: null, k: '바우처+현금', t: '보육료 바우처를 빼고 남은 금액만 현금' });
      }
      uni.push({ n: '아동수당 (월 10만 × 24개월)', a: 240, k: '현금', t: '만 9세 미만까지 계속' });
    } else {
      var base = order === 1 ? 1000 : order === 2 ? 1200 : 1500;
      var plus = o.region === 'pref' ? 500 : 0;
      uni.push({ n: '아이맞이지원금' + (plus ? ' (우대지역 +500만 포함)' : ''), a: base + plus, k: '현금',
        t: o.born === '2027a' ? '분기 4회 지급, 1~6월생은 7월에 한꺼번에 소급' : '분기 4회 지급' });
      if (o.care === 'home') uni.push({ n: '0~1세 가정양육 추가 (월 30만 × 24개월)', a: 720, k: '현금', t: '' });
      else uni.push({ n: '0~1세 가정양육 추가', a: 0, k: '현금', t: '어린이집 이용 시 대상 아님' });
      if (o.region === 'pref') {
        uni.push({ n: '아동기본수당 현금분 (월 10만 × 24개월)', a: 240, k: '현금', t: '' });
        uni.push({ n: '아동기본수당 지역사랑상품권분 (월 20만 × 24개월)', a: 480, k: '상품권', t: '우대지역 월 30만 중 현금·상품권 비율은 시행령 확정 전' });
      } else {
        uni.push({ n: '아동기본수당 현금분 (월 10만 × 24개월)', a: 240, k: '현금', t: '' });
        uni.push({ n: '아동기본수당 지역사랑상품권분 (월 10만 × 24개월)', a: 240, k: '상품권', t: '' });
      }
      if (o.born === '2027a') uni.push({ n: '출생~2027년 6월분', a: null, k: '확인 필요', t: '7월 전까지는 현행 첫만남이용권·부모급여·아동수당 기준. 새 제도와 겹치는 부분 처리는 세부안 발표 전' });
    }

    if (o.mom) work.push({ n: '출산전후휴가 급여 (최대)', a: 660, k: '현금', t: '고용보험 가입 근로자, 통상임금에 따라 적을 수 있음' });
    for (var i = 0; i < o.leave; i++) work.push({ n: '육아휴직 급여 (최대)' + (o.leave > 1 ? ' · 부모 ' + (i + 1) : ''), a: 2310, k: '현금', t: '12개월 상한 기준, 통상임금에 따라 적을 수 있음' });
    if (o.wed) wed.push({ n: '혼인지원금 (부부, 생애 1회)', a: 100, k: '현금', t: '2027-01-01 이후 혼인신고' });
    return { uni: uni, work: work, wed: wed };
  }

  function won(a) { return a == null ? '확인 필요' : a.toLocaleString('ko-KR') + '만 원'; }

  function table(el, list, title) {
    if (!list.length) { el.hidden = true; return; }
    el.hidden = false;
    var sum = {}, rows = list.map(function (x) {
      if (x.a) sum[x.k] = (sum[x.k] || 0) + x.a;
      return '<tr><td>' + x.n + (x.t ? '<small>' + x.t + '</small>' : '') + '</td><td>' + x.k + '</td><td>' + won(x.a) + '</td></tr>';
    }).join('');
    var foot = Object.keys(sum).map(function (k) { return k + ' ' + won(sum[k]); }).join(' · ');
    el.innerHTML = '<h3>' + title + '</h3><table><thead><tr><th>항목</th><th>지급 형태</th><th>금액</th></tr></thead><tbody>' + rows +
      '</tbody></table><p class="bb-sum">소계(확정 금액만): ' + (foot || '없음') + '</p>';
  }

  function steps(o) {
    var s = [];
    if (o.wed) s.push(['결혼', '혼인신고(2027-01-01 이후) 뒤 혼인지원금 신청', '정부24·주민센터 (세부 창구 발표 전)']);
    s.push(['임신 확인', '임신·출산 진료비 바우처 신청, 국민행복카드 발급', '복지로·병원·카드사']);
    if (o.mom) s.push(['출산 전', '출산전후휴가 사용 계획을 회사에 알리고 급여 신청 준비', '고용24']);
    s.push(['출산 직후', o.born === '2026' ? '출생신고와 함께 첫만남이용권·부모급여·아동수당 한 번에 신청(행복출산)' : '출생신고와 함께 아이맞이지원금·아동기본수당 신청(창구·서류는 발표 전)', '정부24·복지로·주민센터']);
    if (o.leave) s.push(['0~1세', '육아휴직 시작 1개월 뒤부터 급여 신청', '고용24']);
    s.push(['0~1세', o.care === 'home' ? '가정양육 유지 — 어린이집 입소 시 신고' : '어린이집 입소 전 보육료(바우처) 신청', '복지로·주민센터']);
    s.push(['2세 이후', o.born === '2026' ? '아동수당은 만 9세 미만까지 자동 지급, 계좌 변경만 확인' : '아동기본수당은 2027년 만 10세 미만 → 2030년 만 13세 미만까지 단계 확대(계획)', '복지로']);
    return '<ol class="bb-steps">' + s.map(function (x) { return '<li><b>' + x[0] + '</b><span>' + x[1] + '</span><small>신청처: ' + x[2] + '</small></li>'; }).join('') + '</ol>';
  }

  if (typeof module !== 'undefined') module.exports = { items: items };
  if (typeof document === 'undefined') return;
  var f = document.getElementById('bb-form');
  if (!f) return;
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var o = {
      born: f.born.value, order: +f.order.value, region: f.region.value, care: f.care.value,
      mom: f.mom.checked, leave: +f.leave.value, wed: f.wed.checked
    };
    var r = items(o);
    table(document.getElementById('bb-uni'), r.uni, '① 국가 보편 지원 (출생 후 24개월 기준)');
    table(document.getElementById('bb-work'), r.work, '② 근로 조건부 (고용보험)');
    table(document.getElementById('bb-wed'), r.wed, '③ 혼인지원금');
    document.getElementById('bb-steps').innerHTML = '<h3>신청 시기·신청처 체크리스트</h3>' + steps(o);
    var out = document.getElementById('bb-out');
    out.hidden = false;
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
})();
