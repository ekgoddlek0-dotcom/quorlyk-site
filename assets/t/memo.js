// 메모 → 견적 품목. 금액은 지어내지 않고 적힌 것만 읽는다. 애매하게 읽은 곳은 '확인' 에 적어 화면에 보인다. 화면(/quote/)과 products/ops-automation-kit 이 같이 쓴다.
(function(){
var 단위="개|대|장|식|평|㎡|m2|미터|m|명|인|일|박스|box|세트|셋트|set|ea|조|통|롤|포|켤레|군데|곳|회|번|시간|자|짝|문|창|주|건|본|매|kg|톤|리터|병|봉|벌|마리|쪽|구|칸|줄|층|팀|차";
var 한수={한:1,두:2,세:3,네:4,다섯:5,여섯:6,일곱:7,여덟:8,아홉:9,열:10};
var 돈="(?:\\d[\\d,]*(?:\\.\\d+)?\\s*(?:억|천만|백만|십만|만|천|백)(?:\\s*\\d[\\d,]*\\s*(?:천|백|만)?)*\\s*원?|[일이삼사오육칠팔구십백천만]+원|\\d[\\d,]*\\s*원|\\d{1,3}(?:,\\d{3})+|\\d{5,})";
function 숫자(s){   // '12만5천원' '2천5백만' '150,000원' '백이십만원' → 원
  s=String(s).replace(/[,\s원]/g,"").replace(/^(-?)/,"");var 자={일:1,이:2,삼:3,사:4,오:5,육:6,칠:7,팔:8,구:9},작={십:10,백:100,천:1000},큰={만:1e4,억:1e8},합=0,묶=0,수=null,t=s.match(/\d+(?:\.\d+)?|[가-힣]/g)||[];
  t.forEach(function(c){if(/^\d/.test(c))수=parseFloat(c);else if(자[c])수=자[c];else if(작[c]){묶+=(수===null?1:수)*작[c];수=null}else if(큰[c]){합+=((묶+(수||0))||1)*큰[c];묶=0;수=null}});
  return Math.round(합+묶+(수||0))}
function 다듬(s){return s.replace(/\s+/g," ").replace(/^[\s\-·•*:=+~.)]+|[\s\-·•*:=+~(]+$/g,"").replace(/^(?:\d{1,2}[.)]|그리고|또|및)\s+/,"").replace(/(?:은|는|을|를)$|\s+(?:해서|정도|약|총|합|까지|이고|예상)$/,"").trim().replace(/\(\s*\)/g,"").trim()}
function 읽기(글){
  var R={받는곳:"",부가세:"",품목:[],비고:[],확인:[],남은:[],적은합계:null};
  var 줄=String(글||"").replace(/\r/g,"").replace(/[－–—]/g,"-").replace(/[，、]/g,",").split("\n");
  줄.forEach(function(원){
    var s=원.replace(/\t/g," ").trim();if(!s)return;
    // 부가세
    var v=s.match(/(?:부가세|부가가치세|vat|세금)\s*(?:는|은)?\s*(별도|따로|미포함|제외|빼고|포함|들어|면세|없)/i);
    if(v){R.부가세=/별도|따로|미포함|제외|빼고/.test(v[1])?"sep":/포함|들어/.test(v[1])?"inc":"no";s=s.replace(/[(\[]?\s*(?:부가세|부가가치세|vat|세금)\s*(?:는|은)?\s*(?:별도|따로|미포함|제외|빼고|포함|들어\s*(?:있음|감|간)?|면세|없음|없이)\s*[)\]]?/gi," ").trim();if(!s)return}
    if(/^면세$/.test(s)){R.부가세="no";return}
    // 받는 곳
    var 꼬=s.match(/^(?:받는\s*(?:곳|분)|거래처|고객(?:명)?|상호|발주처|수신)\s*[:：]?\s*(.+)$/)||(!new RegExp(돈).test(s)&&s.match(/^(.{2,30}?)\s*(?:귀하|귀중|앞|님\s*댁|님)(?:\s*견적.*)?$/))||(!R.받는곳&&!new RegExp(돈).test(s)&&s.match(/^(.{2,30}?)\s*(?:견적(?:서)?|견적\s*요청|견적\s*문의)$/));
    if(꼬&&!R.받는곳){R.받는곳=다듬(꼬[1]).replace(/(?:\s*(?:귀하|귀중|댁|님))+$/,"").replace(/\s+(?:사장|대표|실장|과장|부장|팀장|소장|이사|점장|원장)$/,"");return}
    // 선금·잔금·기간·유효 기간은 품목이 아니다
    if(/^\W*(?:선금|선불|계약금|착수금|중도금|잔금|공사\s*기간|작업\s*기간|기간|납기|유효\s*기간|견적\s*유효|입금|계좌|결제|시공일|방문|일정|날짜|비고|참고|연락처|전화)/.test(s)){R.비고.push(다듬(s));return}
    // 합계 줄
    if(/^\W*(?:총\s*)?(?:합계|총합|총액|총\s*금액|전체|합쳐서|모두|다\s*해서|다\s*합쳐|도합|합)\s*[:：=]?\s*|^\W*총\s*(?=\d)/.test(s)&&new RegExp(돈).test(s)){R.적은합계=숫자(s.match(new RegExp(돈))[0]);return}
    // 날짜·전화번호는 금액으로 읽지 않는다
    var 안=s.replace(/0\d{1,2}-\d{3,4}-\d{4}/g,function(x){R.비고.push(x);return" "}).replace(/20\d\d\s*[.\-\/년]\s*\d{1,2}\s*[.\-\/월]\s*\d{1,2}\s*일?|\d{1,2}월\s*\d{1,2}일/g,function(x){return x.replace(/\d/g,function(d){return String.fromCharCode(0xE000+ +d)})});
    var 푼=function(x){return x.replace(/[\uE000-\uE009]/g,function(c){return c.charCodeAt(0)-0xE000})};
    // 쉼표로 나누되 천 단위 쉼표는 두고, 금액 없는 조각은 뒤 조각과 합친다
    var 조각=안.split(/,(?!\d{3}(?!\d))|[;]|\s\/\s|\s\+\s/),묶=[],앞="";
    조각.forEach(function(p,i){if(new RegExp(돈).test(p)){묶.push((앞?앞+", ":"")+p.trim());앞=""}else 앞=(앞?앞+", ":"")+p.trim()});
    앞=다듬(앞);if(앞){if(!묶.length){R.남은.push(푼(앞));return}R.비고.push(푼(앞))}
    묶.forEach(function(p){조각읽기(p,R,푼)})});
  // 합계 대조
  var 합=R.품목.reduce(function(a,r){return a+r.수량*r.단가},0),세=R.부가세==="sep"?합+R.품목.reduce(function(a,r){return a+Math.round(r.수량*r.단가*.1)},0):합;
  R.합계=합;if(R.적은합계!==null&&R.적은합계!==합&&R.적은합계!==세)R.확인.push("적으신 합계는 "+R.적은합계.toLocaleString("ko-KR")+"원인데 품목을 더하면 "+합.toLocaleString("ko-KR")+"원입니다. 빠진 줄이 있는지 보세요.");
  if(!R.부가세&&R.품목.length)R.확인.push("부가세가 별도인지 포함인지 메모에 없습니다. 아래 부가세 칸에서 골라 주세요.");
  return R}
function 조각읽기(p,R,푼){
  var re=new RegExp(돈,"g"),m=re.exec(p);if(!m)return;
  var 앞글=p.slice(0,m.index),값=숫자(m[0]),뒤=p.slice(m.index+m[0].length);
  // 단가 표시가 금액 뒤에 오면(짜리·씩·x 4) 뒤 글까지 한 품목이다
  var 짜=/^\s*짜리/.test(뒤),곱=뒤.match(new RegExp("^\\s*(?:씩|에)?\\s*(?:[x×*X]\\s*)?(\\d+(?:\\.\\d+)?|"+Object.keys(한수).join("|")+")\\s*(?:"+단위+")(?![가-힣])","i"))||뒤.match(/^\s*[x×*X]\s*(\d+(?:\.\d+)?)/),씩=/^\s*(?:씩|\/)/.test(뒤);
  var 품="",수=null,단=false,나머지="";
  if(짜){var q=new RegExp(돈).exec(뒤.slice(2)),끝=q?q.index+2:뒤.length;품=앞글+" "+뒤.slice(뒤.indexOf("짜리")+2,끝);나머지=뒤.slice(끝);단=true}
  else if(곱){품=앞글;수=한수[곱[1]]||parseFloat(곱[1]);단=true;나머지=뒤.slice(곱[0].length)}
  else if(씩){품=앞글;단=true;나머지=뒤.replace(/^\s*(?:씩|\/)\s*/,"")}
  else{품=앞글;나머지=뒤;if(/[x×*X]\s*$/.test(품)){단=true;품=품.replace(/\s*[x×*X]\s*$/,"")}}
  if(/^\s*할인|^\s*빼/.test(나머지)&&!/할인/.test(품)){품+=" 할인";나머지=나머지.replace(/^\s*(?:할인|빼[가-힣]*)/,"")}
  // 단가 낱말(개당·평당·일당·하루·1인·각·단가)
  var 당=품.match(new RegExp("(?:1|한)?\\s*("+단위+")\\s*당(?![가-힣])|(1인|일당|하루에?|단가|각(?=\\s*$)|각각)"));
  if(당){단=true;품=품.replace(당[0]," ")}
  // 수량
  var 량=[],qre=new RegExp("(^|[\\s(x×*X,])(\\d+(?:\\.\\d+)?|"+Object.keys(한수).join("|")+")\\s*("+단위+")(?![가-힣A-Za-z])","gi"),k;
  while((k=qre.exec(품))){량.push({수:한수[k[2]]||parseFloat(k[2]),단:k[3],글:k[0]});qre.lastIndex=k.index+k[0].length}
  var 곱표=품.match(/[x×*X]\s*(\d+)\s*$/);if(!량.length&&곱표){량.push({수:+곱표[1],단:"",글:곱표[0]});단=true}
  var 이름=품;
  if(단&&수===null){if(량.length){var 사=량.filter(function(x){return/^(명|인)$/.test(x.단)})[0],날=량.filter(function(x){return/^(일|회)$/.test(x.단)})[0],맞=당&&당[1]&&량.filter(function(x){return x.단===당[1]})[0],고=사&&날?[사,날]:[맞||량[량.length-1]];
      수=고.reduce(function(a,x){return a*x.수},1);if(고.length<2)이름=이름.replace(고[0].글," ")}
    else{수=1}}
  이름=푼(다듬(이름))||"품목";
  if(단&&!량.length&&!곱)R.확인.push("‘"+이름+"’ 줄에 수량이 없어 1로 두었습니다.");
  if(!단){if(량.length)R.확인.push("‘"+이름+"’ 줄은 "+값.toLocaleString("ko-KR")+"원을 전체 금액으로 읽었습니다. 하나 가격이면 수량과 단가를 고쳐 주세요.");수=1}
  if(/할인|에누리|네고|빼기|차감/.test(이름)||/-\s*$/.test(앞글))값=-Math.abs(값);
  // 뒤에 '= 210,000원' 처럼 곱한 값이 적혀 있으면 대조만 한다
  var 같=나머지.match(new RegExp("^\\s*(?:=|총|합|합계|해서|이면|→|:)?\\s*("+돈+")\\s*$"));
  if(단&&같){var 셈=숫자(같[1]);if(셈!==Math.round(수*값))R.확인.push("‘"+이름+"’ 줄은 "+수+" × "+값.toLocaleString("ko-KR")+"원이 "+Math.round(수*값).toLocaleString("ko-KR")+"원인데 메모에는 "+셈.toLocaleString("ko-KR")+"원으로 적혀 있습니다.");나머지=""}
  R.품목.push({이름:이름,수량:수,단가:값});
  if(new RegExp(돈).test(나머지))조각읽기(나머지,R,푼);else{나머지=다듬(나머지);if(나머지&&!/^(?:입니다|이에요|예요|임|정도|원|씩|예상|부가세|선)$/.test(나머지))R.비고.push(이름+": "+푼(나머지))}}
var M={읽기:읽기,숫자:숫자};
if(typeof module!=="undefined")module.exports=M;else window.qMemo=M;
})();
