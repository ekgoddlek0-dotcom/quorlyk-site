/* 셀러 CS 도구 (/tools/seller-cs/) — 브라우저 안에서만 계산·문구 생성, 서버·AI 호출 없음.
   node 로 계산 확인: node -e "const s=require('./assets/seller-cs.js');console.log(s.calc({...}))" */
(function (root) {
  'use strict';

  // 판매 1건 기준 마진. 모든 금액은 원, rate 는 % 숫자.
  function calc(o) {
    var n = function (v) { v = Number(v); return isFinite(v) && v > 0 ? v : 0; };
    var price = n(o.price), shipIn = n(o.shipIn), cost = n(o.cost), shipOut = n(o.shipOut), etc = n(o.etc), rate = n(o.rate);
    var paid = price + shipIn;                       // 고객 결제 금액
    var fee = Math.round(paid * rate / 100);         // 플랫폼 수수료
    // 부가세 참고(일반과세자 가정): 매출세액 - 매입세액, 원가·택배비·기타·수수료가 부가세 포함 금액이라고 본다
    var vat = Math.max(0, Math.round((paid - cost - shipOut - etc - fee) / 11));
    var profit = paid - fee - cost - shipOut - etc - (o.withVat ? vat : 0);
    var margin = paid ? Math.round(profit / paid * 1000) / 10 : 0;
    return { paid: paid, fee: fee, vat: vat, profit: profit, margin: margin };
  }

  var T = {
    delay: function (d) {
      return d.hi + '\n\n' + d.item + '을(를) 기다리고 계실 텐데 발송이 늦어져 정말 죄송합니다.' +
        (d.extra ? '\n현재 상황: ' + d.extra : '\n입고·출고 일정이 확인되는 대로 바로 보내 드리겠습니다.') +
        '\n\n발송되면 송장번호를 다시 안내드리겠습니다. 기다리기 어려우시면 말씀해 주세요. 주문 취소도 바로 도와드리겠습니다.' + d.bye;
    },
    exchange: function (d) {
      return d.hi + '\n\n' + d.item + ' 교환 요청 확인했습니다. 불편을 드려 죄송합니다.' +
        '\n\n교환 진행 순서\n1) 주문 내역에서 교환 신청(또는 회수 요청) 해 주세요.\n2) 상품을 받으신 상태 그대로 포장해 주시면 택배 기사님이 회수합니다.\n3) 회수된 상품을 확인한 뒤 새 상품을 보내 드립니다.' +
        (d.extra ? '\n\n참고: ' + d.extra : '') +
        '\n\n교환 배송비는 사유(단순 변심·상품 문제)에 따라 달라질 수 있어 신청 화면의 안내를 함께 확인해 주세요.' + d.bye;
    },
    refund: function (d) {
      return d.hi + '\n\n' + d.item + ' 환불 요청 확인했습니다.' +
        '\n\n반품 상품이 회수되어 확인되면 환불이 진행됩니다. 결제 수단에 따라 실제 입금·취소 반영까지 영업일 기준 며칠이 걸릴 수 있습니다.' +
        (d.extra ? '\n\n참고: ' + d.extra : '') +
        '\n\n진행 상황은 주문 내역에서 확인하실 수 있고, 궁금하신 점은 언제든 문의해 주세요.' + d.bye;
    },
    soldout: function (d) {
      return d.hi + '\n\n죄송합니다. 주문하신 ' + d.item + '이(가) 재고 부족으로 지금 보내 드릴 수 없게 되었습니다.' +
        (d.extra ? '\n' + d.extra : '') +
        '\n\n원하시는 방법을 알려 주세요.\n1) 주문 취소 및 전액 환불\n2) 재입고 후 발송(입고 일정 확인되면 안내)\n\n답변이 없으시면 고객님께 불이익이 없도록 취소·환불로 처리하겠습니다. 불편을 드려 다시 한번 죄송합니다.' + d.bye;
    },
    review: function (d) {
      return d.hi + '\n\n' + d.item + '에 소중한 후기를 남겨 주셔서 감사합니다.' +
        (d.extra ? '\n' + d.extra : '') +
        '\n\n말씀해 주신 내용은 다음 상품 준비와 포장에 참고하겠습니다. 사용하시다 불편한 점이 생기면 편하게 문의해 주세요.' + d.bye;
    }
  };

  function reply(kind, o) {
    var name = (o.name || '').trim(), item = (o.item || '').trim() || '주문하신 상품';
    var order = (o.order || '').trim(), store = (o.store || '').trim();
    var d = {
      hi: '안녕하세요' + (name ? ', ' + name + ' 고객님' : ', 고객님') + '.' + (store ? ' ' + store + '입니다.' : '') +
        (order ? '\n(주문번호 ' + order + ')' : ''),
      item: item,
      extra: (o.extra || '').trim(),
      bye: '\n\n감사합니다.' + (store ? '\n' + store + ' 드림' : '')
    };
    return (T[kind] || T.delay)(d);
  }

  var api = { calc: calc, reply: reply, kinds: Object.keys(T) };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  // ---- 화면 연결 ----
  var FREE = 3, KEY = 'sellerCsUses';
  function uses() { try { return Number(localStorage.getItem(KEY)) || 0; } catch (e) { return 0; } }
  function use() {   // 남은 횟수가 있으면 1회 쓰고 true. 저장소를 못 쓰는 브라우저는 막지 않는다.
    var u = uses();
    if (u >= FREE) { show(); return false; }
    try { localStorage.setItem(KEY, String(u + 1)); } catch (e) {}
    left(); return true;
  }
  function $(id) { return document.getElementById(id); }
  function won(v) { return (v < 0 ? '-' : '') + Math.abs(v).toLocaleString('ko-KR') + '원'; }
  function left() { var r = Math.max(0, FREE - uses()); $('scs-left').textContent = r ? '무료 체험 ' + r + '회 남음' : '무료 체험을 모두 사용했습니다'; if (!r) show(); }
  function show() { $('scs-paywall').hidden = false; }

  document.addEventListener('DOMContentLoaded', function () {
    left();
    $('scs-platform').addEventListener('change', function () { if (+this.value) $('scs-rate').value = this.value; else $('scs-rate').focus(); });
    $('scs-calc').addEventListener('submit', function (e) {
      e.preventDefault();
      if (!use()) return;
      var f = this.elements, r = calc({
        price: f.price.value, cost: f.cost.value, shipIn: f.shipIn.value, shipOut: f.shipOut.value,
        etc: f.etc.value, rate: f.rate.value, withVat: f.withVat.checked
      });
      $('r-paid').textContent = won(r.paid); $('r-fee').textContent = won(r.fee);
      $('r-vat').textContent = won(r.vat); $('r-profit').textContent = won(r.profit);
      $('r-margin').textContent = r.margin + '%';
      $('scs-calc-out').hidden = false;
    });
    $('scs-reply').addEventListener('submit', function (e) {
      e.preventDefault();
      if (!use()) return;
      var f = this.elements;
      $('scs-text').value = reply(f.kind.value, { name: f.name.value, item: f.item.value, order: f.order.value, store: f.store.value, extra: f.extra.value });
      $('scs-reply-out').hidden = false;
    });
    $('scs-copy').addEventListener('click', function () {
      var t = $('scs-text'), b = this;
      t.select();
      (navigator.clipboard ? navigator.clipboard.writeText(t.value) : Promise.reject()).catch(function () { document.execCommand('copy'); })
        .then(function () { b.textContent = '복사됨'; setTimeout(function () { b.textContent = '문구 복사'; }, 1500); });
    });
  });
})(this);
