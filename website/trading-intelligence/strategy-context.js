/**
 * Transparent strategy-context comparison.
 * These are rule-based condition summaries, never order instructions.
 */
export function buildStrategyContext({currentPrice,indicators,structure}) {
  const price=Number(currentPrice);
  if(!Number.isFinite(price)||price<=0)throw new Error("A positive current price is required");
  if(!indicators||!structure)throw new Error("Indicator and structure results are required");
  const ema=indicators.ema===null?null:Number(indicators.ema),rsi=indicators.rsi===null?null:Number(indicators.rsi),atr=indicators.atr===null?null:Number(indicators.atr);
  const aboveEma=ema===null?null:price>ema;
  const momentum=rsi===null||!Number.isFinite(rsi)?"UNAVAILABLE":rsi>=55?"BULLISH":rsi<=45?"BEARISH":"NEUTRAL";
  const scalpingState=aboveEma===null||!Number.isFinite(ema)||momentum==="UNAVAILABLE"?"INSUFFICIENT DATA":aboveEma&&momentum==="BULLISH"?"BULLISH MOMENTUM":!aboveEma&&momentum==="BEARISH"?"BEARISH MOMENTUM":"MIXED / NEUTRAL";
  const events=Array.isArray(structure.events)?structure.events:[];
  const breakEvent=events.find(e=>["BOS","CHoCH","STRUCTURE_BREAK_UP","STRUCTURE_BREAK_DOWN"].includes(e.type));
  const sweep=events.find(e=>e.type==="BUY_SIDE_LIQUIDITY_SWEEP"||e.type==="SELL_SIDE_LIQUIDITY_SWEEP");
  const fvg=events.find(e=>e.type==="BULLISH_FVG"||e.type==="BEARISH_FVG");
  const eventBars=[breakEvent?.barIndex,sweep?.barIndex,fvg?.barIndex].map(Number);
  const sameWindow=eventBars.every(Number.isFinite)&&Math.max(...eventBars)-Math.min(...eventBars)<=12;
  const aligned=!!(breakEvent&&sweep&&fvg&&sameWindow&&breakEvent.direction===sweep.direction&&sweep.direction===fvg.direction);
  const smartMoneyState=aligned?"ALIGNED OBSERVATIONS":breakEvent||sweep||fvg?"PARTIAL / MIXED OBSERVATIONS":"NO RECENT CONFLUENCE";
  const highs=Array.isArray(structure.swingsHigh)?structure.swingsHigh:[],lows=Array.isArray(structure.swingsLow)?structure.swingsLow:[];
  const high=highs.length?Number(highs.at(-1).price):null,low=lows.length?Number(lows.at(-1).price):null;
  let ipdaState="RANGE UNAVAILABLE",position=null,midpoint=null;
  if(Number.isFinite(high)&&Number.isFinite(low)&&high>low){
    midpoint=(high+low)/2;position=((price-low)/(high-low))*100;
    ipdaState=price<midpoint?"DISCOUNT HALF":price>midpoint?"PREMIUM HALF":"EQUILIBRIUM";
  }
  return {
    scalping:{state:scalpingState,priceVsEma:aboveEma===null?"EMA UNAVAILABLE":aboveEma?"ABOVE EMA20":"BELOW EMA20",momentum,atrPercent:atr===null?null:atr/price*100},
    smartMoney:{state:smartMoneyState,breakType:breakEvent?.type||"NONE",sweepType:sweep?.type||"NONE",fvgType:fvg?.type||"NONE",alignedDirection:aligned?breakEvent.direction:"NONE"},
    ipda:{state:ipdaState,rangeHigh:Number.isFinite(high)?high:null,rangeLow:Number.isFinite(low)?low:null,midpoint,positionPercent:position}
  };
}
