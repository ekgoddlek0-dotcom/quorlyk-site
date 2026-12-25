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

// 첫 화면: 이름을 적거나 업종을 고르면 무대(색·글씨·견본)가 바뀐다. 손대기 전에는 견본 그림만 돌고, 손대면 진짜 화면(iframe)을 띄운다
var nm=$("#nm"),kd=$("#kd"),views=$$(".vw[data-w]"),live=0,KS={},ghost=$(".nmx i"),calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
try{KS=JSON.parse($("#kinds").textContent)}catch(_){}
function fit(){views.forEach(function(v){var f=$("iframe",v);if(f){var k=v.clientWidth/v.dataset.w;f.style.width=v.dataset.w+"px";f.style.height=Math.ceil(v.clientHeight/k)+"px";f.style.transform="scale("+k+")"}})}
function name(){return one(nm.value)||nm.dataset.d||nm.placeholder.replace(/^예: /,"")}
function width(){if(ghost)ghost.textContent=nm.value||nm.placeholder||" "}
function load(){live=1;views.forEach(function(v){if(!v.clientWidth)return;var f=$("iframe",v)||v.appendChild(Object.assign(document.createElement("iframe"),{title:"내 가게 홈페이지 미리 보기",tabIndex:-1}));
  f.classList.remove("on");f.onload=function(){f.classList.add("on");say()};f.src="/work/"+kd.value+"/?embed=1&n="+encodeURIComponent(name())});fit()}
function say(){views.forEach(function(v){var f=$("iframe",v);if(f&&f.contentWindow)f.contentWindow.postMessage({n:name()},location.origin)})}
var fonts={};function stage(k){var t=KS[k];if(!t)return;var r=document.documentElement.style;[["--tb","bg"],["--ti","ink"],["--ts","sub"],["--tp","pt"],["--to","on"],["--tw","w"]].forEach(function(x){r.setProperty(x[0],t[x[1]])});r.setProperty("--tf",'"'+t.font+'"');var m=$('meta[name="theme-color"]');if(m)m.content=t.bg;
  $$(".kd [data-k]").forEach(function(b){var on=b.dataset.k===k;b.setAttribute("aria-pressed",on);if(on&&innerWidth<761)b.parentNode.scrollTo({left:b.offsetLeft-20,behavior:calm?"auto":"smooth"})})}
function whole(k){var t=KS[k];if(t&&t.q&&!fonts[k]){fonts[k]=1;document.head.appendChild(Object.assign(document.createElement("link"),{rel:"stylesheet",href:"https://fonts.googleapis.com/css2?family="+t.q+"&display=swap"}))}}
function pics(k){views.forEach(function(v){if(!v.clientWidth)return;var u="/assets/w/"+k+(v.dataset.s||"")+".webp?v="+document.documentElement.dataset.v,o=$("img.on",v);if(o&&o.getAttribute("src")===u)return;var n=new Image();n.alt="";n.onload=function(){v.insertBefore(n,$("iframe",v));n.offsetWidth;n.classList.add("on");setTimeout(function(){$$("img",v).forEach(function(x){if(x!==n)x.remove()})},260)};n.src=u})}
if(nm&&kd){addEventListener("resize",fit);width();
  var spin,step=0,order=$$(".kd [data-k]").map(function(b){return b.dataset.k});
  function halt(){clearTimeout(spin);spin=0;var b=$("#stopkd");if(b)b.remove()}
  function type(t,i){nm.placeholder=t.slice(0,i);width();if(i<t.length)setTimeout(function(){if(!live&&!nm.value)type(t,i+1)},85);else nm.dataset.d=t}
  function turn(){step=(step+1)%order.length;var k=order[step];pics(k);kd.value=k;stage(k);type(KS[k].name,1);if(step)spin=setTimeout(turn,4200);else halt()}
  function go(){if(live)return;halt();nm.placeholder=nm.dataset.d||nm.placeholder;width();whole(kd.value);load()}
  if(order.length){nm.dataset.d=KS[kd.value].name;if(!calm)spin=setTimeout(turn,4200);else halt();
    document.addEventListener("visibilitychange",function(){if(document.hidden)clearTimeout(spin);else if(spin)spin=setTimeout(turn,2500)});
    new IntersectionObserver(function(x){if(!x[0].isIntersecting)clearTimeout(spin);else if(spin)spin=setTimeout(turn,2500)}).observe($(".hx"));
    $("#stopkd")&&$("#stopkd").addEventListener("click",halt);
    $$(".kd [data-k]").forEach(function(b){b.addEventListener("click",function(){halt();var k=b.dataset.k;kd.value=k;nm.dataset.d=nm.placeholder=KS[k].name;width();stage(k);pics(k);whole(k);load();ev("try_kind",{kind:k})})})}
  nm.addEventListener("focus",go);nm.addEventListener("pointerdown",go);var once=0;
  nm.addEventListener("input",function(){go();width();if(!once++)ev("try_name");say()});
  nm.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();$("#take").click()}});
  $("#take").addEventListener("click",function(e){e.preventDefault();var f=$("#f-lead");f.elements["상호"].value=one(nm.value);if(one(nm.value)||live)f.elements["업종"].value=f.elements["업종"].value||kd.selectedOptions[0].textContent;$("#start").scrollIntoView();(one(nm.value)?f.elements["고민"]:f.elements["상호"]).focus({preventScroll:true})})}

// 머리 색: 무대를 벗어나면 흰 머리로
var hd=$(".hd"),hx=$(".hx");if(hd&&hx&&hd.classList.contains("on"))new IntersectionObserver(function(x){hd.classList.toggle("on",x[0].isIntersecting)},{rootMargin:"-76px 0px 0px 0px"}).observe(hx);
var mu=$(".mnu");if(mu){mu.addEventListener("click",function(e){if(e.target.closest("nav a"))mu.open=false});mu.addEventListener("toggle",function(){document.documentElement.style.overflow=mu.open?"hidden":""});document.addEventListener("keydown",function(e){if(e.key==="Escape")mu.open=false})}

// 적은 것 ↔ 나온 것: 한 구절씩 짝을 보여 준다
var tr=$("#tr2");if(tr){var at=0,tick,n=$$("li[data-p]",tr).length,mark=function(i){at=i;$$("[data-p]",tr).forEach(function(e){e.classList.toggle("on",+e.dataset.p===i)})};
  $$("[data-p]",tr).forEach(function(e){["pointerenter","click"].forEach(function(t){e.addEventListener(t,function(){clearInterval(tick);tick=-1;mark(+e.dataset.p)})})});
  if(!calm)new IntersectionObserver(function(x){if(tick===-1)return;clearInterval(tick);if(x[0].isIntersecting){var left=n*2;tick=setInterval(function(){mark((at+1)%n);if(!--left)clearInterval(tick)},1900)}},{threshold:.4}).observe(tr)}
// 전후 비교 막대
$$(".cmp input").forEach(function(r){r.addEventListener("input",function(){r.parentNode.style.setProperty("--x",r.value+"%")})});

// 한 화면에 같은 단추 하나: 휴대폰은 신청으로 가는 단추가 본문에 보이면, 피씨는 글자까지 같은 단추가 보이면 머리 단추를 쉬게 한다
var top_=$(".hd .b"),near=$$('#take,main a.b[href$="#start"],#start form button.b');
if(top_&&near.length){var seen=[],eye=new IntersectionObserver(function(x){x.forEach(function(e){var i=seen.indexOf(e.target);if(e.isIntersecting&&i<0)seen.push(e.target);if(!e.isIntersecting&&i>=0)seen.splice(i,1)});var t=top_.textContent.trim();top_.classList.toggle("off",seen.length>0);top_.classList.toggle("same",seen.some(function(e){return e.textContent.trim()===t}))},{rootMargin:"-60px 0px 0px 0px"});near.forEach(function(e){eye.observe(e)})}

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
