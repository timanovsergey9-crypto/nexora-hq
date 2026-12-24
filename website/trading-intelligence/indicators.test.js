import test from "node:test";
import assert from "node:assert/strict";
import {normalizeKlines,ema,rsi,atr,calculateIndicators,isFresh} from "./indicators.js";

const rows=[
 [0,"10","12","9","11","1",59999],
 [60000,"11","13","10","12","1",119999],
 [120000,"12","14","11","13","1",179999],
 [180000,"13","15","12","14","1",239999]
];

test("EMA uses SMA seed and standard smoothing",()=>assert.equal(ema([1,2,3,4,5],3),4));
test("EMA returns null before enough observations",()=>assert.equal(ema([1,2],3),null));
test("EMA rejects invalid periods",()=>assert.throws(()=>ema([1,2],1)));
test("RSI is 100 for uninterrupted gains",()=>assert.equal(rsi([1,2,3,4,5],2),100));
test("RSI is 0 for uninterrupted losses",()=>assert.equal(rsi([5,4,3,2,1],2),0));
test("RSI is 50 for a flat series",()=>assert.equal(rsi([5,5,5,5],2),50));
test("ATR computes true range and Wilder smoothing",()=>assert.equal(atr(normalizeKlines(rows),2),3));
test("normalizes valid Binance OHLCV rows",()=>assert.equal(normalizeKlines(rows).length,4));
test("rejects out-of-order candles",()=>assert.throws(()=>normalizeKlines([rows[1],rows[0]])));
test("rejects impossible OHLC relationships",()=>assert.throws(()=>normalizeKlines([[0,"10","9","8","11","1",10],[20,"10","12","9","11","1",30]])));
test("rejects malformed rows",()=>assert.throws(()=>normalizeKlines([[0,1,2]])));
test("calculateIndicators returns last closed candle metadata",()=>{
 const result=calculateIndicators(rows,{emaPeriod:2,rsiPeriod:2,atrPeriod:2});
 assert.equal(result.candleCount,4);assert.equal(result.lastClose,14);assert.equal(result.lastCandleCloseTime,239999);
});
test("freshness guard rejects stale and future timestamps",()=>{
 assert.equal(isFresh(1000,400000,1000),false);assert.equal(isFresh(5000,4000,1000),false);
});
test("freshness guard accepts recent timestamp",()=>assert.equal(isFresh(399500,400000,1000),true));

test("ATR seeds with the first candle high-low range",()=>{
 const sample=[
  [0,"10","12","8","10","1",59999],
  [60000,"10","13","10","12","1",119999],
  [120000,"12","12","10","11","1",179999]
 ];
 assert.equal(atr(normalizeKlines(sample),2),2.75);
});
test("ATR is available with exactly one full period of true ranges",()=>{
 const sample=[
  [0,"10","12","8","10","1",59999],
  [60000,"10","13","10","12","1",119999]
 ];
 assert.equal(atr(normalizeKlines(sample),2),3.5);
});
