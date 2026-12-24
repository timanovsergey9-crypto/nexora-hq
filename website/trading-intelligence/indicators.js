/**
 * NEXORA indicator engine — deterministic calculations over Binance kline rows.
 * Binance kline row: [openTime, open, high, low, close, volume, closeTime, ...]
 * No look-ahead: all outputs use only candles supplied to this function.
 */
export function normalizeKlines(rows) {
  if (!Array.isArray(rows) || rows.length < 2) throw new Error("At least two candles are required");
  const candles = rows.map((row, i) => {
    if (!Array.isArray(row) || row.length < 7) throw new Error("Malformed kline at index " + i);
    const [openTime, open, high, low, close, volume, closeTime] = row;
    const c = { openTime:Number(openTime), open:Number(open), high:Number(high), low:Number(low),
      close:Number(close), volume:Number(volume), closeTime:Number(closeTime) };
    if (![c.openTime,c.open,c.high,c.low,c.close,c.volume,c.closeTime].every(Number.isFinite) ||
        c.open <= 0 || c.high <= 0 || c.low <= 0 || c.close <= 0 || c.volume < 0 ||
        c.high < Math.max(c.open,c.close,c.low) || c.low > Math.min(c.open,c.close,c.high) ||
        c.closeTime < c.openTime) throw new Error("Invalid OHLCV values at index " + i);
    if (i && c.openTime <= Number(rows[i-1][0])) throw new Error("Candles must be strictly chronological");
    return c;
  });
  return candles;
}
export function ema(values, period) {
  if (!Number.isInteger(period) || period < 2) throw new Error("EMA period must be an integer >= 2");
  if (!Array.isArray(values) || values.length < period) return null;
  const nums=values.map(Number);
  if (!nums.every(Number.isFinite)) throw new Error("EMA values must be finite numbers");
  let value=nums.slice(0,period).reduce((a,b)=>a+b,0)/period;
  const alpha=2/(period+1);
  for(let i=period;i<nums.length;i++) value=nums[i]*alpha+value*(1-alpha);
  return value;
}
export function rsi(closes, period=14) {
  if (!Number.isInteger(period) || period < 2) throw new Error("RSI period must be an integer >= 2");
  if (!Array.isArray(closes) || closes.length <= period) return null;
  const nums=closes.map(Number);
  if (!nums.every(Number.isFinite)) throw new Error("RSI values must be finite numbers");
  let gains=0,losses=0;
  for(let i=1;i<=period;i++){const d=nums[i]-nums[i-1];if(d>0)gains+=d;else losses-=d;}
  let avgGain=gains/period,avgLoss=losses/period;
  for(let i=period+1;i<nums.length;i++){
    const d=nums[i]-nums[i-1],gain=Math.max(d,0),loss=Math.max(-d,0);
    avgGain=((avgGain*(period-1))+gain)/period;
    avgLoss=((avgLoss*(period-1))+loss)/period;
  }
  if(avgLoss===0) return avgGain===0?50:100;
  return 100-(100/(1+avgGain/avgLoss));
}
export function atr(candles, period=14) {
  if (!Number.isInteger(period) || period < 1) throw new Error("ATR period must be an integer >= 1");
  if (!Array.isArray(candles) || candles.length < period) return null;
  const tr=[];
  for(let i=0;i<candles.length;i++){
    const c=candles[i];
    if(i===0){tr.push(c.high-c.low);continue;}
    const prev=candles[i-1].close;
    tr.push(Math.max(c.high-c.low,Math.abs(c.high-prev),Math.abs(c.low-prev)));
  }
  let value=tr.slice(0,period).reduce((a,b)=>a+b,0)/period;
  for(let i=period;i<tr.length;i++) value=((value*(period-1))+tr[i])/period;
  return value;
}
export function calculateIndicators(rows,{emaPeriod=20,rsiPeriod=14,atrPeriod=14}={}) {
  const candles=normalizeKlines(rows),closes=candles.map(c=>c.close);
  return { candleCount:candles.length, lastClose:candles.at(-1).close,
    lastCandleCloseTime:candles.at(-1).closeTime,
    ema:ema(closes,emaPeriod),rsi:rsi(closes,rsiPeriod),atr:atr(candles,atrPeriod),
    periods:{ema:emaPeriod,rsi:rsiPeriod,atr:atrPeriod} };
}
export function isFresh(timestamp,now=Date.now(),maxAgeMs=180000) {
  const t=Number(timestamp);
  return Number.isFinite(t) && t>0 && now>=t && now-t<=maxAgeMs;
}
