// 쿼릭 판매 화면: 미리 보기 + 신청 접수(구글 설문지 '쿼릭 접수함' → 자체주문.py 가 15분마다 읽는다) + 누름 측정. 개인을 알아볼 정보는 측정에 보내지 않는다.
(function(){
var BOX="https://docs.google.com/forms/d/e/1FAIpQLSeK559_EG_2f-KTyU01BSOMR4LiOP3lVrYztKIQ2meAsST5tw/formResponse",FIELD="entry.68134325",MAIL="moveworksai@daum.net";
var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
var ev=function(n,p){try{gtag("event",n,p||{})}catch(_){}};
var one=function(v){return String(v||"").replace(/\s+/g," ").trim()};
function oid(){var d=new Date(),p=function(n){return String(n).padStart(2,"0")};return"Q"+String(d.getFullYear()).slice(2)+p(d.getMonth()+1)+p(d.getDate())+p(d.getHours())+p(d.getMinutes())+Math.random().toString(36).slice(2,5).padEnd(3,"0").toUpperCase()}
var from=[];try{from=JSON.parse(sessionStorage.getItem("from")||"null");if(!from){var u=new URLSearchParams(location.search),r=document.referrer?new URL(document.referrer).hostname:"";
  from=["utm_source","utm_medium","utm_campaign","utm_content"].map(function(k){return u.get(k)||""}).filter(Boolean);if(/^[A-Z0-9]{6,16}$/.test(u.get("r")||""))from.push("소개 "+u.get("r"));if(r&&r!==location.hostname)from.push(r);from=from.map(function(x){return x.slice(0,60)});sessionStorage.setItem("from",JSON.stringify(from))}}catch(_){from=[]}
document.addEventListener("click",function(e){var a=e.target.closest("[data-ev]");if(a)ev(a.dataset.ev)});

// 첫 화면 미리 보기
var nm=$("#nm"),kd=$("#kd"),views=$$(".vw[data-w]");
function fit(){views.forEach(function(v){var f=$("iframe",v);if(f){var k=v.clientWidth/v.dataset.w;f.style.width=v.dataset.w+"px";f.style.height=Math.ceil(v.clientHeight/k)+"px";f.style.transform="scale("+k+")"}})}
function load(){views.forEach(function(v){if(!v.clientWidth)return;var f=$("iframe",v)||v.appendChild(Object.assign(document.createElement("iframe"),{title:"내 가게 홈페이지 미리 보기",tabIndex:-1}));
  f.src="/work/"+kd.value+"/?embed=1&n="+encodeURIComponent(one(nm.value))});fit()}
if(nm&&kd){load();addEventListener("resize",fit);kd.addEventListener("change",function(){load();ev("try_kind",{kind:kd.value})});var once=0;
  nm.addEventListener("input",function(){if(!once++)ev("try_name");views.forEach(function(v){var f=$("iframe",v);if(f&&f.contentWindow)f.contentWindow.postMessage({n:one(nm.value)||kd.selectedOptions[0].dataset.n},location.origin)})});
  $("#take").addEventListener("click",function(e){e.preventDefault();var f=$("#f-lead");f.elements["상호"].value=one(nm.value);f.elements["업종"].value=kd.selectedOptions[0].textContent;$("#start").scrollIntoView();(one(nm.value)?f.elements["고민"]:f.elements["상호"]).focus({preventScroll:true})})}

var sw=$("#stopwall");if(sw)sw.addEventListener("click",function(){var x=$(".wall").classList.toggle("stop");sw.setAttribute("aria-pressed",x);sw.textContent=x?"다시 움직이기":"움직임 멈추기"});

// 휴대폰 아래 단추
var bar=$(".bar"),hero=$(".hero"),st=$("#start");
if(bar&&hero&&st){var a=1,b=0,set=function(){bar.classList.toggle("on",!a&&!b)};new IntersectionObserver(function(x){a=x[0].isIntersecting;set()}).observe(hero);new IntersectionObserver(function(x){b=x[0].isIntersecting;set()}).observe(st)}

// 신청
window.quorlykSend=function(lines){var d=new URLSearchParams();d.append(FIELD,lines.join("\n"));return fetch(BOX,{method:"POST",mode:"no-cors",body:d})};
window.quorlykId=oid;
$$("form[data-lead]").forEach(function(f){var began=0;f.addEventListener("input",function(){if(!began++)ev("form_start",{form_id:f.id})});
  f.addEventListener("submit",function(e){e.preventDefault();var fd=new FormData(f),id=oid(),btn=$("button",f),txt=btn.textContent,mail=one(fd.get("이메일"));
    var L=["주문번호: "+id,"상품: "+(f.dataset.item||"대행"),"구성: "+f.dataset.lead,"금액: 0","이름: "+(one(fd.get("이름"))||one(fd.get("상호"))||"사장"),"이메일: "+mail];
    ["연락처","상호","업종","지역","고민","채널","시안","선택","결제방법"].forEach(function(k){var v=one(fd.get(k));if(v)L.push(k+": "+v.slice(0,900))});
    L.push("결제: 무료","유입: "+(from.concat([f.id]).join(" / ")));btn.disabled=true;btn.textContent="보내는 중입니다";
    window.quorlykSend(L).then(function(){ev("generate_lead",{form_id:f.id});var x=document.createElement("div");x.className="done f";x.setAttribute("role","status");
      x.innerHTML='<b></b><p class="m"></p><p class="n"></p>';$("b",x).textContent=f.dataset.done||"신청이 들어왔습니다";$(".m",x).textContent=(f.dataset.msg||"").replace("{메일}",mail);$(".n",x).textContent="신청번호 "+id;
      if(f.dataset.after){var t=document.getElementById(f.dataset.after);if(t){var c=t.content.cloneNode(true);$$("[data-v]",c).forEach(function(n){var k=n.dataset.v;n.textContent=k==="번호"?id:one(fd.get(k))});x.appendChild(c)}}
      f.replaceWith(x);x.scrollIntoView({block:"center"})},
    function(){btn.disabled=false;btn.textContent=txt;var p=$(".err",f)||f.appendChild(Object.assign(document.createElement("p"),{className:"err f"}));p.textContent="인터넷 연결 때문에 보내지 못했습니다. 다시 눌러 주시거나 "+MAIL+" 로 보내 주세요."})})});
})();
