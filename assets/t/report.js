// 표(2차원 배열) → 보고서 한 장. 세는 것만 하고 까닭을 지어내지 않는다. 화면(/tools/report/)과 products/ops-automation-kit/report_summary.py 가 같이 쓴다.
(function(){
var 수=function(v){if(typeof v==="number")return v;var s=String(v==null?"":v).trim(),t=s.replace(/[,\s원₩%]/g,"");if(!/^[\-(]?\d+(\.\d+)?\)?$/.test(t))return NaN;return /^\(/.test(t)?-parseFloat(t.slice(1)):parseFloat(t)};
var 둘=function(n){return String(n).padStart(2,"0")},날글=function(d){return d.getUTCFullYear()+"-"+둘(d.getUTCMonth()+1)+"-"+둘(d.getUTCDate())},하루=864e5;
function 날(v,해){   // 엑셀 날짜 숫자, 2026-12-03, 2026.12.3, 12/3, 12월 3일, 20261203
  if(v instanceof Date)return isNaN(v)?null:new Date(Date.UTC(v.getFullYear(),v.getMonth(),v.getDate()));
  if(typeof v==="number")return v>40000&&v<60000?new Date(Math.round((Math.floor(v)-25569)*하루)):v>20000101&&v<20991231?날(String(v)):null;
  var s=String(v==null?"":v).trim(),m=s.match(/^(20\d\d)[.\-\/년\s]+(\d{1,2})[.\-\/월\s]+(\d{1,2})/)||s.match(/^(20\d\d)(\d\d)(\d\d)(?!\d)/);
  if(!m&&해&&(m=s.match(/^(\d{1,2})\s*(?:[.\/\-]|월)\s*(\d{1,2})\s*일?(?!\d)/)))m=[0,해,m[1],m[2]];
  if(!m)return null;var d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3]));return d.getUTCMonth()===+m[2]-1?d:null}
var 이름표={날짜:/일자|날짜|일시|주문일|판매일|결제일|거래일|출석일|작성일|시간$/,금액:/결제\s*금액|판매\s*금액|매출|판매액|합계\s*금액|총\s*금액|금액|수입|정산/,수량:/수량|개수|판매\s*수|인원/,상태:/상태|구분|출결|취소/,아님:/번호|코드|전화|연락처|주소|우편|메모|비고|단가|율|수수료/};
function 칸찾기(표,해){   // 머리 줄과 칸 쓰임을 짐작한다. 화면에서 바꿀 수 있다
  var 머=0,점=-1;표.slice(0,15).forEach(function(r,i){var t=(r||[]).filter(function(c){return typeof c==="string"&&c.trim()&&isNaN(수(c))&&!날(c,해)}).length,다=(표[i+1]||[]).filter(function(c){return c!==""&&c!=null}).length,s=t>=2&&다>=2?t+(Object.keys(이름표).slice(0,4).filter(function(k){return r.some(function(c){return 이름표[k].test(String(c))})}).length*3)-i*.1:-1;if(s>점){점=s;머=i}});
  var 칸=(표[머]||[]).map(function(c,i){return String(c==null||c===""?(i+1)+"번째 칸":c).trim()}),몸=표.slice(머+1).filter(function(r){return r&&r.some(function(c){return c!==""&&c!=null})&&!/^(합계|총계|소계|계)$/.test(String(r[0]==null?"":r[0]).trim())});
  var 율=function(i,f){var n=0,c=0;몸.slice(0,300).forEach(function(r){var v=r[i];if(v===""||v==null)return;n++;if(f(v))c++});return n?c/n:0},골=function(f){return 칸.map(function(h,i){return[f(h,i),i]}).filter(function(x){return x[0]>0}).sort(function(a,b){return b[0]-a[0]||a[1]-b[1]}).map(function(x){return x[1]})};
  var 날칸=골(function(h,i){var q=율(i,function(v){return 날(v,해)});return q>.6?q+(이름표.날짜.test(h)?1:0):0}),금칸=골(function(h,i){if(날칸[0]===i||이름표.아님.test(h))return 0;var q=율(i,function(v){return!isNaN(수(v))});return q>.7&&이름표.금액.test(h)?q+(/결제|매출|판매/.test(h)?1:0):0});
  var 나칸=골(function(h,i){if(날칸.indexOf(i)>=0||금칸.indexOf(i)>=0)return 0;var S={},n=0;몸.forEach(function(r){var v=String(r[i]==null?"":r[i]).trim();if(v){S[v]=1;n++}});var k=Object.keys(S).length;if(!n||k<2||율(i,function(v){return isNaN(수(v))})<.6)return 0;return(k<=n*.7?1:.1)+(/상품|품목|메뉴|담당|지점|매장|반|과목|이름|학생|거래처|채널|분류/.test(h)?1:0)-(이름표.아님.test(h)?.9:0)-(이름표.상태.test(h)?.5:0)});
  var 상=칸.findIndex(function(h,i){return 이름표.상태.test(h)&&몸.some(function(r){return/취소|환불|반품|결석/.test(String(r[i]))})});
  return{머:머,칸:칸,몸:몸,날짜:날칸.length?날칸[0]:-1,금액:금칸.length?금칸[0]:-1,나눔:나칸.length?나칸[0]:-1,상태:상}}
function 정리(표,고름,설정){
  설정=설정||{};var 해=설정.해||new Date().getFullYear(),K=칸찾기(표,해);고름=고름||{};["날짜","금액","나눔"].forEach(function(k){if(고름[k]!=null&&고름[k]!=="")K[k]=+고름[k]});
  var 빠짐={취소:0,날짜:0,금액:0},줄=[];
  K.몸.forEach(function(r){if(K.상태>=0&&/취소|환불|반품/.test(String(r[K.상태]))){빠짐.취소++;return}
    var d=K.날짜>=0?날(r[K.날짜],해):null;if(K.날짜>=0&&!d){빠짐.날짜++;return}var v=K.금액>=0?수(r[K.금액]):1;if(isNaN(v)){빠짐.금액++;return}
    줄.push({d:d?+d:null,v:v,n:K.나눔>=0?String(r[K.나눔]==null||r[K.나눔]===""?"(빈칸)":r[K.나눔]).trim():""})});
  if(!줄.length)return{칸:K,잘못:"셀 수 있는 줄이 없습니다. 날짜 칸과 금액 칸을 골라 주세요."};
  var 합=function(L){return L.reduce(function(a,x){return a+x.v},0)},안=function(a,b){return 줄.filter(function(x){return x.d>=a&&x.d<=b})},R={칸:K,빠짐:빠짐,단위:K.금액>=0?"원":"건",줄수:줄.length};
  if(K.날짜<0){R.기간="전체";R.이번=합(줄);R.지난=null;R.요일=null;R.이=줄;R.저=[]}
  else{var 끝=Math.max.apply(null,줄.map(function(x){return x.d})),처=Math.min.apply(null,줄.map(function(x){return x.d})),e=new Date(끝),달첫=Date.UTC(e.getUTCFullYear(),e.getUTCMonth(),1),지달첫=Date.UTC(e.getUTCFullYear(),e.getUTCMonth()-1,1),지달끝=달첫-하루;
    var 단=설정.단위||(처<=지달첫+6*하루?"월":끝-처>=13*하루?"주":"전체"),a,b,c,f;
    if(단==="월"){a=달첫;b=끝;c=지달첫;f=Math.min(지달첫+(끝-달첫),지달끝);if(new Date(끝+하루).getUTCDate()===1)f=지달끝}   // 달 도중이면 지난달도 같은 날짜까지만 견준다
    else if(단==="주"){a=끝-6*하루;b=끝;c=끝-13*하루;f=끝-7*하루}
    else{a=처;b=끝;c=f=null}
    R.단위기간=단;R.이=안(a,b);R.저=c===null||c<처-6*하루?[]:안(c,f);R.기간=날글(new Date(a))+" ~ "+날글(new Date(b));R.지난기간=R.저.length?날글(new Date(c))+" ~ "+날글(new Date(f)):"";R.이번=합(R.이);R.지난=R.저.length?합(R.저):null;R.날수=Math.round((b-a)/하루)+1;
    R.요일=[0,0,0,0,0,0,0];R.이.forEach(function(x){R.요일[(new Date(x.d).getUTCDay()+6)%7]+=x.v});var 셈=[0,0,0,0,0,0,0];for(var t=a;t<=b;t+=하루)셈[(new Date(t).getUTCDay()+6)%7]++;R.요일평균=R.요일.map(function(v,i){return 셈[i]?v/셈[i]:0})}
  R.건수=R.이.length;R.증감=R.지난?(R.이번-R.지난)/Math.abs(R.지난):null;
  if(K.나눔>=0){var A={},B={};R.이.forEach(function(x){A[x.n]=(A[x.n]||0)+x.v});R.저.forEach(function(x){B[x.n]=(B[x.n]||0)+x.v});R.항목=Object.keys(Object.assign({},A,B)).map(function(k){return{이름:k,이번:A[k]||0,지난:R.저.length?(B[k]||0):null}}).sort(function(x,y){return y.이번-x.이번})}else R.항목=[];
  R.문장=문장(R);delete R.이;delete R.저;return R}
var 콤=function(n){return Math.round(n).toLocaleString("ko-KR")};
function 문장(R){var u=R.단위,S=[],때={월:"지난달 같은 기간",주:"그 전 7일"}[R.단위기간]||"그 전";
  S.push((u==="원"?"합계 ":"모두 ")+콤(R.이번)+u+(u==="원"?", "+콤(R.건수)+"건":"")+"입니다.");
  if(R.지난!=null){var d=R.이번-R.지난;S.push(d===0?때+"과 같습니다.":때+"보다 "+콤(Math.abs(d))+u+(R.증감!=null?"("+Math.abs(R.증감*100).toFixed(1)+"%)":"")+" "+(d>0?"늘었습니다.":"줄었습니다."))}
  if(R.항목.length){var 위=R.항목[0];S.push("가장 큰 항목은 ‘"+위.이름+"’ "+콤(위.이번)+u+(R.이번>0?"이고 전체의 "+Math.round(위.이번/R.이번*100)+"%입니다.":"입니다."));
    if(R.지난!=null){var 준=R.항목.slice().sort(function(a,b){return(a.이번-a.지난)-(b.이번-b.지난)})[0],는=R.항목.slice().sort(function(a,b){return(b.이번-b.지난)-(a.이번-a.지난)})[0];if(는&&는.이번>는.지난)S.push("가장 많이 늘어난 것은 ‘"+는.이름+"’ "+콤(는.이번-는.지난)+u+"입니다.");if(준&&준.이번<준.지난)S.push("가장 많이 줄어든 것은 ‘"+준.이름+"’ "+콤(준.지난-준.이번)+u+"입니다. 이유는 숫자만으로 알 수 없으니 확인해 보세요.")}}
  if(R.요일평균&&R.날수>=7){var i=R.요일평균.indexOf(Math.max.apply(null,R.요일평균));S.push("하루 평균이 가장 높은 요일은 "+"월화수목금토일"[i]+"요일, "+콤(R.요일평균[i])+u+"입니다.")}
  return S}
function 글(R,제목){return[제목||"보고서",R.기간,""].concat(R.문장,[""],R.항목.slice(0,5).map(function(x,i){return(i+1)+". "+x.이름+" "+콤(x.이번)+R.단위+(x.지난!=null?" (지난 기간 "+콤(x.지난)+R.단위+")":"")})).join("\n").trim()}
var M={정리:정리,글:글,칸찾기:칸찾기,수:수,날:function(v,h){var d=날(v,h);return d?날글(d):null}};
if(typeof module!=="undefined")module.exports=M;else window.qReport=M;
})();
