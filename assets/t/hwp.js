// 한글 파일(.hwp 5.0, .hwpx) → 글과 표. 파일은 이 컴퓨터 안에서만 읽는다(보내는 곳 없음). 그림·수식·정확한 쪽 모양은 못 살린다. 암호·배포용 문서는 풀지 않고 안 된다고 알린다.
(function(){
var 못=function(m){var e=new Error(m);e.말=m;return e},u16=function(b,i){return b[i]|b[i+1]<<8},u32=function(b,i){return(b[i]|b[i+1]<<8|b[i+2]<<16|b[i+3]<<24)>>>0};
async function 풀기(b){
  try{var s=new Blob([b]).stream().pipeThrough(new DecompressionStream("deflate-raw")),r=s.getReader(),L=[],n=0,x;
    while(true){try{x=await r.read()}catch(e){if(!n)throw e;break}if(x.done)break;L.push(x.value);n+=x.value.length;if(n>2e8)throw 못("파일이 너무 커서 이 화면에서 열 수 없습니다.")}   // 한글은 끝에 남는 바이트를 붙여 둘 때가 있어 그 앞까지 읽은 것은 쓴다
    var o=new Uint8Array(n),p=0;L.forEach(function(v){o.set(v,p);p+=v.length});return o}
  catch(e){throw e.말?e:못("파일 속을 풀지 못했습니다. 한글에서 다시 저장한 뒤 넣어 보세요.")}}
// ── 묶음 파일(OLE) 읽기: hwp 5.0 의 껍데기 ──
function 묶음(b){
  var S=1<<u16(b,30),m=1<<u16(b,32),칸=function(n){return(n+1)*S},F=[],D=[],i,n;
  for(i=0;i<109;i++){n=u32(b,76+i*4);if(n<0xFFFFFFFA)D.push(n)}
  for(n=u32(b,68),i=0;n<0xFFFFFFFA&&i<2000;i++){for(var k=0;k<S/4-1;k++){var q=u32(b,칸(n)+k*4);if(q<0xFFFFFFFA)D.push(q)}n=u32(b,칸(n)+S-4)}
  D.forEach(function(s){for(var k=0;k<S/4;k++)F.push(칸(s)+k*4+4<=b.length?u32(b,칸(s)+k*4):0xFFFFFFFE)});
  var 잇=function(s,표,크,바,끝){var L=[],돈=0;while(s<0xFFFFFFFA&&돈++<1e6){L.push(바.subarray(끝?s*크:칸(s),끝?s*크+크:칸(s)+크));s=표[s]}var o=new Uint8Array(L.reduce(function(a,x){return a+x.length},0)),p=0;L.forEach(function(x){o.set(x,p);p+=x.length});return o};
  var 목=잇(u32(b,48),F,S,b),작표=잇(u32(b,60),F,S,b),M=[];for(i=0;i+4<=작표.length;i+=4)M.push(u32(작표,i));
  var E=[];for(i=0;i+128<=목.length;i+=128){var 길=u16(목,i+64),이름="";for(k=0;k<길/2-1;k++)이름+=String.fromCharCode(u16(목,i+k*2));E.push({이름:이름,종:목[i+66],왼:u32(목,i+68),오:u32(목,i+72),아래:u32(목,i+76),처음:u32(목,i+116),크기:u32(목,i+120)})}
  var 작은=E[0]?잇(E[0].처음,F,S,b):new Uint8Array(0),R={};
  (function 돌(i,앞,깊){if(i>=E.length||깊>400)return;var e=E[i];돌(e.왼,앞,깊+1);if(e.종===1)돌(e.아래,앞+e.이름+"/",깊+1);if(e.종===2)R[앞+e.이름]=(e.크기<4096?잇(e.처음,M,m,작은,1):잇(e.처음,F,S,b)).subarray(0,e.크기);돌(e.오,앞,깊+1)})(E[0]?E[0].아래:1e9,"",0);
  return R}
function 조각(b){var L=[],i=0;while(i+4<=b.length){var h=u32(b,i),n=h>>>20;i+=4;if(n===0xFFF){n=u32(b,i);i+=4}L.push({t:h&0x3FF,l:h>>>10&0x3FF,b:b.subarray(i,i+n)});i+=n}return L}
function 글자(b){var s="";for(var i=0;i+1<b.length;i+=2){var c=u16(b,i);if(c>31)s+=c>=0xE000&&c<=0xF8FF?"•":String.fromCharCode(c);else{if(c===9)s+="\t";else if(c===10)s+="\n";else if(c===24)s+="-";else if(c===30||c===31)s+=" ";if(c!==0&&c!==10&&c!==13&&(c<24))i+=14}}return s}
function 문단들(R,i,끝,lv){var B=[];
  while(i<끝){var r=R[i],j=i+1;while(j<끝&&R[j].l>r.l)j++;
    if(r.t===66&&r.l===lv){var 뒤=[],t="";
      for(var k=i+1;k<j;){var c=R[k],e=k+1;while(e<j&&R[e].l>c.l)e++;
        if(c.t===67)t+=글자(c.b);
        else if(c.t===71){var id=String.fromCharCode(c.b[3],c.b[2],c.b[1],c.b[0]);
          if(id==="tbl "){var 칸=[],행=0,열=0;for(var q=k+1;q<e;q++)if(R[q].l===c.l+1){if(R[q].t===77){행=u16(R[q].b,4);열=u16(R[q].b,6)}else if(R[q].t===72&&행){var z=q+1;while(z<e&&!(R[z].l===c.l+1&&R[z].t===72))z++;var b=R[q].b;칸.push({c:u16(b,8),r:u16(b,10),cs:u16(b,12)||1,rs:u16(b,14)||1,속:문단들(R,q+1,z,c.l+1)});q=z-1}}if(칸.length)뒤.push({표:{행:행,열:열,칸:칸}})}
          else if(id==="gso ")for(q=k+1;q<e;q++)if(R[q].t===66){var w=R[q].l,y=q;while(y<e&&R[y].l>=w)y++;뒤=뒤.concat(문단들(R,q,y,w));q=y-1}}
        k=e}
      if(t.trim()||!뒤.length)B.push({글:t.replace(/\s+$/,"")});B=B.concat(뒤)}
    i=j}
  return B}
async function 옛한글(b){var F=묶음(b),h=F.FileHeader;if(!h)throw 못("한글 파일이 아니거나 파일이 깨졌습니다.");var f=u32(h,36);
  if(f&2)throw 못("암호가 걸린 문서입니다. 한글에서 암호를 푼 뒤 다시 저장해 넣어 주세요.");if(f&4)throw 못("배포용 문서라 내용을 꺼낼 수 없습니다. 보내신 분께 일반 문서로 다시 받아 주세요.");
  var B=[];for(var n=0;F["BodyText/Section"+n];n++){var s=F["BodyText/Section"+n],R=조각(f&1?await 풀기(s):s);B=B.concat(문단들(R,0,R.length,0))}
  if(!n)throw 못("본문을 찾지 못했습니다.");return B}
// ── hwpx: 압축 안의 XML ──
async function 압축(b){var i=b.length-22;while(i>=0&&u32(b,i)!==0x06054b50)i--;if(i<0)throw 못("파일이 깨졌습니다. 다시 받아서 넣어 보세요.");var n=u16(b,i+10),p=u32(b,i+16),R={};
  for(;n--;){if(u32(b,p)!==0x02014b50)break;var 길=u16(b,p+28),이름=new TextDecoder().decode(b.subarray(p+46,p+46+길));R[이름]={법:u16(b,p+10),크:u32(b,p+20),곳:u32(b,p+42)};p+=46+길+u16(b,p+30)+u16(b,p+32)}
  return{목록:Object.keys(R),읽:async function(k){var e=R[k];if(!e)return"";var s=e.곳+30+u16(b,e.곳+26)+u16(b,e.곳+28),d=b.subarray(s,s+e.크);return new TextDecoder().decode(e.법===8?await 풀기(d):d)}}}
var 되=function(s){return s.replace(/&#x([0-9a-f]+);/gi,function(_,x){return String.fromCodePoint(parseInt(x,16))}).replace(/&#(\d+);/g,function(_,x){return String.fromCodePoint(+x)}).replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,"&")};
function 엑스(x){var 뿌=[],더미=[{B:뿌}],re=/<(\/?)([\w]+:)?([\w]+)([^>]*?)(\/?)>|([^<]+)/g,m,글중=0,속=function(a,k){var q=a.match(new RegExp("\\b"+k+'="([^"]*)"'));return q?q[1]:""},위=function(){return 더미[더미.length-1]};
  var 문=null,문더미=[];
  while((m=re.exec(x))){if(m[6]!=null){if(글중&&문)문.t+=되(m[6]).replace(/[\uE000-\uF8FF]/g,"•");continue}var 닫=m[1],k=m[3],a=m[4],홀=m[5];
    if(k==="t"){if(!홀)글중+=닫?-1:1}else if(글중&&문&&k==="lineBreak")문.t+="\n";else if(문&&k==="tab"&&글중)문.t+="\t";
    else if(k==="p"){if(닫){if(문){if(문.t.trim()||!문.뒤.length)위().B.push({글:문.t.replace(/\s+$/,"")});문.뒤.forEach(function(y){위().B.push(y)})}문=문더미.pop()||null}else if(!홀){문더미.push(문);문={t:"",뒤:[]}}}
    else if(k==="tbl"){if(닫){var T=더미.pop();if(문)문.뒤.push({표:T.표});}else if(!홀)더미.push({표:{행:+속(a,"rowCnt"),열:+속(a,"colCnt"),칸:[]},B:[]})}
    else if(k==="tc"){if(닫){var c=더미.pop();위().표.칸.push({r:c.r,c:c.c,rs:c.rs||1,cs:c.cs||1,속:c.B})}else 더미.push({B:[],r:0,c:0})}
    else if(k==="cellAddr"){위().c=+속(a,"colAddr");위().r=+속(a,"rowAddr")}else if(k==="cellSpan"){위().cs=+속(a,"colSpan");위().rs=+속(a,"rowSpan")}}
  return 뿌}
async function 새한글(b){var Z=await 압축(b);if(/encryption-data/.test(await Z.읽("META-INF/manifest.xml")))throw 못("암호가 걸린 문서입니다. 한글에서 암호를 푼 뒤 다시 저장해 넣어 주세요.");
  var L=Z.목록.filter(function(k){return/^Contents\/section\d+\.xml$/i.test(k)}).sort(function(a,c){return parseInt(a.match(/\d+/))-parseInt(c.match(/\d+/))});if(!L.length)throw 못("한글 파일이 아닙니다. 워드나 엑셀 파일이면 그 프로그램에서 열어 주세요.");
  var B=[];for(var i=0;i<L.length;i++)B=B.concat(엑스(await Z.읽(L[i])));return B}
async function 읽기(b){b=b instanceof Uint8Array?b:new Uint8Array(b);if(b.length<64)throw 못("빈 파일입니다.");
  if(u32(b,0)===0xE011CFD0)return 옛한글(b);if(u32(b,0)===0x04034b50)return 새한글(b);
  var 첫=new TextDecoder("latin1").decode(b.subarray(0,30));if(/HWP Document File V3/.test(첫))throw 못("아주 오래된 한글 97 파일입니다. 한글에서 열어 새로 저장한 뒤 넣어 주세요.");
  throw 못("한글 파일이 아닙니다. 끝이 hwp 나 hwpx 인 파일을 넣어 주세요.")}
function 칸글(c){return 글로(c.속).replace(/\n{2,}/g,"\n").trim()}
function 행렬(T){var A=[];for(var r=0;r<T.행;r++)A.push(new Array(T.열).fill(""));T.칸.forEach(function(c){if(A[c.r])A[c.r][c.c]=칸글(c)});return A}
function 글로(B){return B.map(function(x){return x.표?행렬(x.표).map(function(r){return r.map(function(c){return c.replace(/\s*\n\s*/g," ")}).join("\t")}).join("\n"):x.글}).join("\n").replace(/\n{3,}/g,"\n\n").trim()}
function 표들(B){var L=[];B.forEach(function(x){if(x.표){L.push({칸:행렬(x.표),합침:x.표.칸.filter(function(c){return c.rs>1||c.cs>1}).map(function(c){return[c.r,c.c,c.rs,c.cs]})});x.표.칸.forEach(function(c){L=L.concat(표들(c.속))})}});return L}
var M={읽기:읽기,글로:글로,표들:표들,행렬:행렬};
if(typeof module!=="undefined")module.exports=M;else window.qHwp=M;
})();
