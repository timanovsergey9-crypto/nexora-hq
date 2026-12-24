import {normalizeKlines,ema} from "./indicators.js";

/**
 * Long-only EMA crossover research backtest.
 * A close-confirmed crossover is executed at the NEXT candle open.
 * Fees and slippage are charged on both entry and exit.
 * No leverage, funding, borrow, spread model or partial fills are included.
 */
export function runEmaCrossoverBacktest(rows,{
  fastPeriod=20,slowPeriod=50,feeRate=0.001,slippageRate=0.0005,startingCapital=10000
}={}) {
  if(!Number.isInteger(fastPeriod)||!Number.isInteger(slowPeriod)||fastPeriod<2||slowPeriod<=fastPeriod)
    throw new Error("Periods must be integers with slowPeriod greater than fastPeriod");
  if(!Number.isFinite(feeRate)||feeRate<0||feeRate>0.02)throw new Error("Fee rate must be between 0 and 2%");
  if(!Number.isFinite(slippageRate)||slippageRate<0||slippageRate>0.02)throw new Error("Slippage rate must be between 0 and 2%");
  if(!Number.isFinite(startingCapital)||startingCapital<=0)throw new Error("Starting capital must be positive");
  const candles=normalizeKlines(rows);
  if(candles.length<slowPeriod+2)throw new Error("Not enough candles for the selected slow EMA period");
  const closes=candles.map(c=>c.close);
  const fast=closes.map((_,i)=>ema(closes.slice(0,i+1),fastPeriod));
  const slow=closes.map((_,i)=>ema(closes.slice(0,i+1),slowPeriod));
  let cash=startingCapital,units=0,position=null,peak=startingCapital,maxDrawdown=0;
  const trades=[];
  for(let i=1;i<candles.length;i++){
    const signalIndex=i-1;
    if(signalIndex>=1&&fast[signalIndex-1]!==null&&slow[signalIndex-1]!==null&&fast[signalIndex]!==null&&slow[signalIndex]!==null){
      const crossUp=fast[signalIndex-1]<=slow[signalIndex-1]&&fast[signalIndex]>slow[signalIndex];
      const crossDown=fast[signalIndex-1]>=slow[signalIndex-1]&&fast[signalIndex]<slow[signalIndex];
      if(crossUp&&units===0&&cash>0){
        const executionPrice=candles[i].open*(1+slippageRate),capitalAtEntry=cash;
        units=capitalAtEntry*(1-feeRate)/executionPrice;cash=0;
        position={entryTime:candles[i].openTime,entrySignalTime:candles[signalIndex].closeTime,entryPrice:executionPrice,capitalAtEntry};
      }else if(crossDown&&units>0&&position){
        const executionPrice=candles[i].open*(1-slippageRate);
        const proceeds=units*executionPrice*(1-feeRate);
        trades.push({entryTime:position.entryTime,entrySignalTime:position.entrySignalTime,exitTime:candles[i].openTime,exitSignalTime:candles[signalIndex].closeTime,entryPrice:position.entryPrice,exitPrice:executionPrice,returnPct:(proceeds/position.capitalAtEntry-1)*100,pnlQuote:proceeds-position.capitalAtEntry,exitReason:"EMA_CROSS_DOWN"});
        cash=proceeds;units=0;position=null;
      }
    }
    const equity=cash+units*candles[i].close;
    peak=Math.max(peak,equity);
    maxDrawdown=Math.max(maxDrawdown,(peak-equity)/peak*100);
  }
  if(units>0&&position){
    const last=candles.at(-1),executionPrice=last.close*(1-slippageRate),proceeds=units*executionPrice*(1-feeRate);
    trades.push({entryTime:position.entryTime,entrySignalTime:position.entrySignalTime,exitTime:last.closeTime,exitSignalTime:null,entryPrice:position.entryPrice,exitPrice:executionPrice,returnPct:(proceeds/position.capitalAtEntry-1)*100,pnlQuote:proceeds-position.capitalAtEntry,exitReason:"END_OF_TEST"});
    cash=proceeds;units=0;position=null;
    maxDrawdown=Math.max(maxDrawdown,(peak-cash)/peak*100);
  }
  const wins=trades.filter(t=>t.returnPct>0),losses=trades.filter(t=>t.returnPct<0);
  const grossWins=wins.reduce((sum,t)=>sum+t.pnlQuote,0),grossLosses=Math.abs(losses.reduce((sum,t)=>sum+t.pnlQuote,0));
  const first=candles[0],last=candles.at(-1);
  const buyEntry=first.open*(1+slippageRate),buyUnits=startingCapital*(1-feeRate)/buyEntry;
  const buyHold=buyUnits*last.close*(1-slippageRate)*(1-feeRate);
  return {
    fastPeriod,slowPeriod,feeRate,slippageRate,startingCapital,finalEquity:cash,
    totalReturnPct:(cash/startingCapital-1)*100,buyHoldReturnPct:(buyHold/startingCapital-1)*100,
    maxDrawdownPct:maxDrawdown,tradeCount:trades.length,winRatePct:trades.length?wins.length/trades.length*100:0,
    profitFactor:grossLosses>0?grossWins/grossLosses:null,
    candleCount:candles.length,startTime:first.openTime,endTime:last.closeTime,
    trades:trades.slice(-25).reverse()
  };
}
