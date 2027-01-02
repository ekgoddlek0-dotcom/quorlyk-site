// 할인율 · 마진 · 부가세 · 손해 안 보는 최저가. 원 단위 반올림.
(function(){
var 반=function(n){return Math.round(n)};
var M={
할인가:function(정가,율){return{판매가:반(정가*(1-율/100)),깎은돈:반(정가)-반(정가*(1-율/100))}},
할인율:function(정가,판매가){return 정가>0?(정가-판매가)/정가*100:NaN},
마진:function(판매가,원가,수수료율,그밖){var 수=반(판매가*(수수료율||0)/100),남=판매가-수-원가-(그밖||0);return{수수료:수,남는돈:반(남),마진율:판매가>0?남/판매가*100:NaN}},
최저가:function(원가,수수료율,그밖,남길돈){var r=1-(수수료율||0)/100;if(r<=0)return NaN;var p=Math.ceil((원가+(그밖||0)+(남길돈||0))/r);while(M.마진(p,원가,수수료율,그밖).남는돈<(남길돈||0))p++;while(p>0&&M.마진(p-1,원가,수수료율,그밖).남는돈>=(남길돈||0))p--;return p},   // 수수료 반올림 때문에 1원 모자라면 올리고 남으면 내린다
부가세:function(금액,포함){var 공=포함?반(금액/1.1):반(금액),세=포함?반(금액)-공:반(금액*.1);return{공급가액:공,세액:세,합계:공+세}}};
if(typeof module!=="undefined")module.exports=M;else window.qPrice=M;
})();
