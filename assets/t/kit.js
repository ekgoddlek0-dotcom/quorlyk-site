// 도구 화면이 함께 쓰는 것: 복사, 엑셀, 글 파일, 파일 넣기, 안전하게 글 넣기. 적은 내용을 보내는 코드는 여기에 두지 않는다.
(function(){
var K=window.K={$:function(s,e){return(e||document).querySelector(s)},$$:function(s,e){return[].slice.call((e||document).querySelectorAll(s))},
  e:function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return"&#"+c.charCodeAt(0)+";"})},
  won:function(n){return Math.round(n).toLocaleString("ko-KR")},
  ev:function(n){try{window.gtag&&gtag("event",n)}catch(_){}},
  말:function(b,t){var 전=b.dataset.t||(b.dataset.t=b.textContent);b.textContent=t;clearTimeout(b.tm);b.tm=setTimeout(function(){b.textContent=전},1800)},
  복사:function(t,b){var 됨=function(){K.말(b,"복사했습니다")},옛=function(){var a=document.createElement("textarea");a.value=t;a.style.cssText="position:fixed;top:0;opacity:0";document.body.appendChild(a);a.select();var ok=false;try{ok=document.execCommand("copy")}catch(_){}a.remove();ok?됨():K.말(b,"글을 길게 눌러 복사해 주세요")};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(됨,옛);else 옛()},
  엑셀도구:function(){return K.x||(K.x=new Promise(function(ok,no){if(window.XLSX)return ok(window.XLSX);var s=document.createElement("script");s.src="https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js";s.onload=function(){ok(window.XLSX)};s.onerror=function(){K.x=null;no(new Error("엑셀 도구를 불러오지 못했습니다"))};document.head.appendChild(s)}))},
  엑셀:function(장,이름,b,너비){return K.엑셀도구().then(function(X){var w=X.utils.book_new();Object.keys(장).forEach(function(k){var s=X.utils.aoa_to_sheet((장[k].칸||장[k]).map(function(r){return r.map(function(c){return typeof c==="string"&&/^[=+\-@]/.test(c)?{t:"s",v:c}:c})}));s["!cols"]=(너비||[]).map(function(n){return{wch:n}});if(장[k].합침)s["!merges"]=장[k].합침.map(function(m){return{s:{r:m[0],c:m[1]},e:{r:m[0]+m[2]-1,c:m[1]+m[3]-1}}});X.utils.book_append_sheet(w,s,k.replace(/[\\\/?*\[\]:]/g," ").slice(0,31))});X.writeFile(w,이름+".xlsx")}).catch(function(){b&&K.말(b,"인터넷 연결을 확인해 주세요")})},
  글파일:function(t,이름){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+t],{type:"text/plain;charset=utf-8"}));a.download=이름+".txt";a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},2000)},
  파일:function(d,f){var i=K.$("input",d);i.addEventListener("change",function(){if(i.files[0])f(i.files[0]);i.value=""});["dragenter","dragover"].forEach(function(n){d.addEventListener(n,function(e){e.preventDefault();d.classList.add("on")})});["dragleave","drop"].forEach(function(n){d.addEventListener(n,function(e){e.preventDefault();d.classList.remove("on")})});d.addEventListener("drop",function(e){var x=e.dataTransfer.files[0];if(x)f(x)})},
  오늘:function(){var d=new Date();return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}};
})();
