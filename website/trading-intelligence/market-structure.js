/**
 * NEXORA market-structure context.
 * Swing points are emitted only when their right-hand confirmation candles exist.
 * Event time is the confirmation candle, never the earlier pivot candle.
 * These are descriptive rule-based observations, not trade recommendations.
 */
export function detectMarketStructure(rows,{left=3,right=3,maxEvents=12}={}) {
  if(!Array.isArray(rows)||rows.length<left+right+3) throw new Error("Not enough closed candles for structure analysis");
  if(!Number.isInteger(left)||left<1||!Number.isInteger(right)||right<1) throw new Error("Pivot windows must be positive integers");
  const candles=rows.map((r,i)=>{
    if(!Array.isArray(r)||r.length<7)throw new Error("Malformed candle at index "+i);
    const c={openTime:Number(r[0]),open:Number(r[1]),high:Number(r[2]),low:Number(r[3]),close:Number(r[4]),closeTime:Number(r[6])};
    if(!Object.values(c).every(Number.isFinite)||c.low<=0||c.high<c.low||c.open<=0||c.close<=0||c.closeTime<c.openTime)throw new Error("Invalid candle at index "+i);
    if(i&&c.openTime<=Number(rows[i-1][0]))throw new Error("Candles must be chronological");
    return c;
  });
  const swingsHigh=[],swingsLow=[],events=[];
  let trend="RANGE",lastBrokenHigh=null,lastBrokenLow=null;
  for(let i=0;i<candles.length;i++){
    const pivotIndex=i-right;
    if(pivotIndex>=left){
      const p=candles[pivotIndex];
      const window=candles.slice(pivotIndex-left,pivotIndex+right+1);
      const isHigh=window.every((c,j)=>j===left||p.high>c.high);
      const isLow=window.every((c,j)=>j===left||p.low<c.low);
      if(isHigh)swingsHigh.push({price:p.high,pivotTime:p.openTime,confirmedAt:candles[i].closeTime,confirmedIndex:i});
      if(isLow)swingsLow.push({price:p.low,pivotTime:p.openTime,confirmedAt:candles[i].closeTime,confirmedIndex:i});
    }
    const c=candles[i],priorHigh=swingsHigh.filter(x=>x.confirmedIndex<i&&!x.broken).at(-1),priorLow=swingsLow.filter(x=>x.confirmedIndex<i&&!x.broken).at(-1);
    if(priorHigh&&c.close>priorHigh.price&&lastBrokenHigh!==priorHigh){
      const kind=trend==="BEARISH"?"CHoCH":trend==="BULLISH"?"BOS":"STRUCTURE_BREAK_UP";
      events.push({type:kind,direction:"BULLISH",level:priorHigh.price,time:c.closeTime,barIndex:i});
      priorHigh.broken=true;lastBrokenHigh=priorHigh;trend="BULLISH";
    } else if(priorLow&&c.close<priorLow.price&&lastBrokenLow!==priorLow){
      const kind=trend==="BULLISH"?"CHoCH":trend==="BEARISH"?"BOS":"STRUCTURE_BREAK_DOWN";
      events.push({type:kind,direction:"BEARISH",level:priorLow.price,time:c.closeTime,barIndex:i});
      priorLow.broken=true;lastBrokenLow=priorLow;trend="BEARISH";
    }
    if(priorHigh&&c.high>priorHigh.price&&c.close<priorHigh.price)
      events.push({type:"BUY_SIDE_LIQUIDITY_SWEEP",direction:"BEARISH",level:priorHigh.price,time:c.closeTime,barIndex:i});
    if(priorLow&&c.low<priorLow.price&&c.close>priorLow.price)
      events.push({type:"SELL_SIDE_LIQUIDITY_SWEEP",direction:"BULLISH",level:priorLow.price,time:c.closeTime,barIndex:i});
    if(i>=2){
      const twoBack=candles[i-2];
      if(c.low>twoBack.high)events.push({type:"BULLISH_FVG",direction:"BULLISH",low:twoBack.high,high:c.low,time:c.closeTime,barIndex:i});
      if(c.high<twoBack.low)events.push({type:"BEARISH_FVG",direction:"BEARISH",low:c.high,high:twoBack.low,time:c.closeTime,barIndex:i});
    }
  }
  const compact=events.slice(-maxEvents).reverse();
  return {trend,swingsHigh:swingsHigh.slice(-5),swingsLow:swingsLow.slice(-5),events:compact,candleCount:candles.length,lastCandleCloseTime:candles.at(-1).closeTime};
}
