import test from "node:test";
import assert from "node:assert/strict";
import {runEmaCrossoverBacktest} from "./backtest.js";
const rows=(closes)=>closes.map((c,i)=>[i*60000,String(c),String(c+1),String(Math.max(.01,c-1)),String(c),"10",i*60000+59999]);
test("rejects invalid EMA periods",()=>assert.throws(()=>runEmaCrossoverBacktest(rows(Array(80).fill(10)),{fastPeriod:50,slowPeriod:20})));
test("rejects invalid costs",()=>assert.throws(()=>runEmaCrossoverBacktest(rows(Array(80).fill(10)),{feeRate:-.1})));
test("requires enough historical candles",()=>assert.throws(()=>runEmaCrossoverBacktest(rows(Array(30).fill(10)))));
test("returns deterministic metrics for flat prices",()=>{
 const r=runEmaCrossoverBacktest(rows(Array(80).fill(100)));
 assert.equal(r.tradeCount,0);assert.equal(r.totalReturnPct,0);assert.equal(r.maxDrawdownPct,0);
});
test("includes costs in buy and hold benchmark",()=>{
 const r=runEmaCrossoverBacktest(rows(Array.from({length:80},(_,i)=>100+i)),{fastPeriod:5,slowPeriod:10,feeRate:.001,slippageRate:.001});
 assert.ok(r.buyHoldReturnPct<79);
});
test("crossover execution is delayed until the next candle open",()=>{
 const prices=[100,102,104,106,108,110,108,106,104,102,100,98,96,94,92,90,88,86,84,82,80,82,84,86,88,90,92,94,96,98,100,102,104,106,108,110,112,114,116,118,120,122,124,126,128,130,132,134,136,138];
 const r=runEmaCrossoverBacktest(rows(prices),{fastPeriod:3,slowPeriod:8,feeRate:0,slippageRate:0});
 assert.ok(r.trades.length>0);assert.ok(r.trades[0].entryTime>r.trades[0].entrySignalTime);
});
test("reports the selected costs and period in the result",()=>{
 const r=runEmaCrossoverBacktest(rows(Array.from({length:80},(_,i)=>100+i)),{fastPeriod:5,slowPeriod:10,feeRate:.002,slippageRate:.001});
 assert.equal(r.feeRate,.002);assert.equal(r.slippageRate,.001);assert.equal(r.fastPeriod,5);assert.equal(r.slowPeriod,10);
});
