// 견적서·거래명세서·발주서 만들기 — 화면 안에서만 계산한다(보내는 곳 없음). 서류를 받으면 다음 할 일을 보여 주고, 적어 둔 상호만 시안 신청 칸에 옮긴다(보내기는 손님이 누를 때만)
(function(){
var R=document.querySelector(".dt"),T=R.dataset.doc,$=function(s){return document.querySelector(s)},won=function(n){return Math.round(n).toLocaleString("ko-KR")},num=function(v){return parseFloat(String(v).replace(/[^\d.\-]/g,""))||0};
var D={quote:["견적서","아래와 같이 견적합니다","공급자","견적 금액"],statement:["거래명세서","아래와 같이 거래하였음을 확인합니다","공급자","합계 금액"],order:["발주서","아래와 같이 발주합니다","발주자","발주 금액"]}[T];
var I=[["예: 로고 디자인",1,300000],["예: 명함 200매",2,25000]],S={};try{S=JSON.parse(localStorage.getItem("q-doc")||"{}")}catch(_){}
function kor(n){if(!n)return"영";var u=["","만","억","조"],d="영일이삼사오육칠팔구",p=["","십","백","천"],o="",i=0;n=Math.round(n);while(n>0){var q=n%10000,s="";for(var k=0;k<4&&q>0;k++){var x=q%10;if(x)s=(x===1&&k>0?"":d[x])+p[k]+s;q=Math.floor(q/10)}if(s)o=s+u[i]+o;n=Math.floor(n/10000);i++}return o}
window.__kor=kor;
var MK="quorlyk.com 무료 "+D[0]+"로 만들었습니다";
var tag=function(t,x,c){var e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e};
function val(k){var e=$('[data-k="'+k+'"]');return e?e.value.trim():""}
function calc(){var v=val("vat"),L=I.filter(function(r){return r[0]&&!/^예: /.test(r[0])||r.touched}),src=L.length?L:I,t=0,tx=0,rows=src.map(function(r){var a=r[1]*r[2],s=v==="inc"?Math.round(a/1.1):a,x=v==="sep"?Math.round(a*.1):v==="inc"?a-s:0;t+=s;tx+=x;return{이름:r[0].replace(/^예: /,""),수량:r[1],단가:r[2],공급가:s,세액:x}});return{rows:rows,공급:t,세:tx,합:t+tx}}
window.__calc=calc;
function draw(){var c=calc(),P=$("#pp"),d=val("date").split("-");P.innerHTML="";P.append(tag("h3",D[0]));
  var h=tag("div",null,"hd1"),l=tag("div"),p1=tag("p"),b=tag("b",val("to")||" ".repeat(10));p1.append(b,T==="order"?" 앞":" 귀하");l.append(tag("p",d.length===3?d[0]+"년 "+ +d[1]+"월 "+ +d[2]+"일":""),p1,tag("p",D[1]+"."));
  var t=tag("table"),row=function(a){var r=t.insertRow();a.forEach(function(x,i){var e=i%2?r.insertCell():r.appendChild(document.createElement("th"));e.textContent=x})};row(["상호",val("me"),"대표",val("ceo")]);row(["등록번호",val("biz"),"전화",val("tel")]);var r=t.insertRow(),th=r.appendChild(document.createElement("th"));th.textContent="주소";var td=r.insertCell();td.colSpan=3;td.textContent=val("addr");h.append(l,t);P.append(h);
  var s=tag("div",null,"sum");s.append(tag("span",D[3]+"  일금 "+kor(c.합)+"원정"),tag("span","₩"+won(c.합)+(val("vat")==="no"?"":" (부가세 포함)")));P.append(s);
  var g=tag("table"),hr=g.insertRow();["품목","수량","단가","공급가액","세액"].forEach(function(x){hr.appendChild(tag("th",x))});c.rows.forEach(function(x){var r=g.insertRow();r.insertCell().textContent=x.이름;[x.수량,x.단가,x.공급가,x.세액].forEach(function(n){var e=r.insertCell();e.className="n";e.textContent=n?won(n):""})});
  for(var i=c.rows.length;i<8;i++){var e=g.insertRow();e.className="no";for(var k=0;k<5;k++)e.insertCell().textContent="."}
  var f=g.insertRow();var ft=f.appendChild(document.createElement("th"));ft.colSpan=3;ft.textContent="합계";[c.공급,c.세].forEach(function(n){var e=f.insertCell();e.className="n";e.textContent=won(n)});P.append(g);if(val("memo"))P.append(tag("p","비고: "+val("memo")));if($("#mk").checked)P.append(tag("p",MK,"mk"))}
function items(){var B=$("#items");B.innerHTML="";I.forEach(function(r,i){var w=tag("div");[["품목",0,"text"],["수량",1,"numeric"],["단가",2,"numeric"]].forEach(function(f){var e=tag("input");e.setAttribute("aria-label",f[0]);e.inputMode=f[2];if(/^예: /.test(r[0])&&!r.touched){e.placeholder=f[1]?won(r[f[1]]):r[0]}else e.value=f[1]?(r[f[1]]?won(r[f[1]]):""):r[0];e.addEventListener("input",function(){if(!r.touched){r.touched=1;if(/^예: /.test(r[0])){r[0]="";r[1]=1;r[2]=0}}r[f[1]]=f[1]?num(e.value):e.value;draw()});w.append(e)});var x=tag("button","×");x.type="button";x.setAttribute("aria-label",(i+1)+"번째 줄 지우기");x.addEventListener("click",function(){I.splice(i,1);if(!I.length)I=[["",1,0]];items();draw()});w.append(x);B.append(w)})}
document.querySelectorAll(".dt [data-k]").forEach(function(e){if(e.dataset.s!=null&&S[e.dataset.k])e.value=S[e.dataset.k];e.addEventListener("input",function(){if(e.dataset.s!=null){S[e.dataset.k]=e.value;try{localStorage.setItem("q-doc",JSON.stringify(S))}catch(_){}}draw()})});
var n=new Date();$('[data-k="date"]').value=n.getFullYear()+"-"+String(n.getMonth()+1).padStart(2,"0")+"-"+String(n.getDate()).padStart(2,"0");
// 2027-01-02 메모에서 나눈 품목을 채운다(quote 화면의 메모 칸이 부른다)
window.__fill=function(rows,to,vat,memo){if(!rows.length)return;I=rows.map(function(r){var x=[r[0],r[1]||1,r[2]||0];x.touched=1;return x});[["to",to],["vat",vat],["memo",memo]].forEach(function(k){if(k[1])$('[data-k="'+k[0]+'"]').value=k[1]});items();draw()};
$("#mk").addEventListener("change",draw);
$("#add").addEventListener("click",function(){var r=["",1,0];r.touched=1;I.push(r);items();draw();var L=document.querySelectorAll("#items div");L[L.length-1].firstChild.focus()});
$("#pdf").addEventListener("click",function(){var t=document.title;document.title=D[0]+(val("to")?"_"+val("to"):"")+"_"+val("date");print();document.title=t;next()});
$("#xls").addEventListener("click",function(){var c=calc(),a=[[D[0]],[],["날짜",val("date"),"",D[2],val("me")],[T==="order"?"받는 곳":"받는 분",val("to"),"","등록번호",val("biz")],["","","","대표",val("ceo")],["","","","전화",val("tel")],["","","","주소",val("addr")],[],["품목","수량","단가","공급가액","세액"]],n0=a.length+1;
  c.rows.forEach(function(x){a.push([x.이름,x.수량,x.단가,x.공급가,x.세액])});var n1=a.length;a.push(["합계","","",c.공급,c.세],[D[3],"","","",c.합],["비고",val("memo")]);if($("#mk").checked)a.push([],[MK]);var w=XLSX.utils.aoa_to_sheet(a),v=val("vat");
  for(var i=n0;i<=n1;i++){var A="B"+i+"*C"+i;w["D"+i].f=v==="inc"?"ROUND("+A+"/1.1,0)":A;w["E"+i].f=v==="sep"?"ROUND(D"+i+"*0.1,0)":v==="inc"?A+"-D"+i:"0"}
  w["D"+(n1+1)].f="SUM(D"+n0+":D"+n1+")";w["E"+(n1+1)].f="SUM(E"+n0+":E"+n1+")";w["E"+(n1+2)].f="D"+(n1+1)+"+E"+(n1+1);["C","D","E"].forEach(function(k){for(var i=n0;i<=n1+2;i++)if(w[k+i])w[k+i].z="#,##0"});
  w["!cols"]=[{wch:28},{wch:14},{wch:13},{wch:15},{wch:18}];w["!merges"]=[{s:{r:0,c:0},e:{r:0,c:4}}];var b=XLSX.utils.book_new();XLSX.utils.book_append_sheet(b,w,D[0]);XLSX.writeFile(b,D[0]+(val("to")?"_"+val("to"):"")+".xlsx");next()});
function fill(){var f=$("#f-lead");if(f&&!f.elements["상호"].value)f.elements["상호"].value=val("me").slice(0,30)}
function next(){fill();$("#nx").hidden=false}
document.querySelectorAll('a[href="#start"]').forEach(function(a){a.addEventListener("click",fill)});
items();draw();
})();
