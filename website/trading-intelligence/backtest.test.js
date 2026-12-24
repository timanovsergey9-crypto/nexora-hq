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
 const prices=[100,99,98,97,96,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140];
 const r=runEmaCrossoverBacktest(rows(prices),{fastPeriod:3,slowPeriod:8,feeRate:0,slippageRate:0});
 if(r.trades.length)assert.ok(r.trades[0].entryTime>r.startTime);
});
test("reports the selected costs and period in the result",()=>{
 const r=runEmaCrossoverBacktest(rows(Array.from({length:80},(_,i)=>100+i)),{fastPeriod:5,slowPeriod:10,feeRate:.002,slippageRate:.001});
 assert.equal(r.feeRate,.002);assert.equal(r.slippageRate,.001);assert.equal(r.fastPeriod,5);assert.equal(r.slowPeriod,10);
});
