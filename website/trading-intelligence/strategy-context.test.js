import test from "node:test";
import assert from "node:assert/strict";
import {buildStrategyContext} from "./strategy-context.js";
const indicators={ema:100,rsi:60,atr:2};
const structure={events:[],swingsHigh:[{price:120}],swingsLow:[{price:80}]};
test("classifies aligned trend and momentum for scalping context",()=>{
 const r=buildStrategyContext({currentPrice:110,indicators,structure});
 assert.equal(r.scalping.state,"BULLISH MOMENTUM");
 assert.equal(r.scalping.atrPercent,2/110*100);
});
test("does not call mixed EMA and RSI context directional",()=>{
 const r=buildStrategyContext({currentPrice:90,indicators,structure});
 assert.equal(r.scalping.state,"MIXED / NEUTRAL");
});
test("classifies discount and premium halves of dealing range",()=>{
 assert.equal(buildStrategyContext({currentPrice:90,indicators,structure}).ipda.state,"DISCOUNT HALF");
 assert.equal(buildStrategyContext({currentPrice:110,indicators,structure}).ipda.state,"PREMIUM HALF");
});
test("reports midpoint as equilibrium",()=>{
 assert.equal(buildStrategyContext({currentPrice:100,indicators,structure}).ipda.state,"EQUILIBRIUM");
});
test("requires valid current price",()=>assert.throws(()=>buildStrategyContext({currentPrice:0,indicators,structure})));
test("requires both analysis inputs",()=>assert.throws(()=>buildStrategyContext({currentPrice:100,indicators})));
test("smart money confluence requires aligned break, sweep and FVG",()=>{
 const s={...structure,events:[
  {type:"BOS",direction:"BULLISH",barIndex:100},{type:"SELL_SIDE_LIQUIDITY_SWEEP",direction:"BULLISH",barIndex:104},{type:"BULLISH_FVG",direction:"BULLISH",barIndex:108}
 ]};
 assert.equal(buildStrategyContext({currentPrice:110,indicators,structure:s}).smartMoney.state,"ALIGNED OBSERVATIONS");
});
test("opposite structure events are not confluent",()=>{
 const s={...structure,events:[
  {type:"BOS",direction:"BULLISH",barIndex:100},{type:"BUY_SIDE_LIQUIDITY_SWEEP",direction:"BEARISH",barIndex:104},{type:"BULLISH_FVG",direction:"BULLISH",barIndex:108}
 ]};
 assert.equal(buildStrategyContext({currentPrice:110,indicators,structure:s}).smartMoney.state,"PARTIAL / MIXED OBSERVATIONS");
});
test("does not fabricate a dealing range when a swing side is missing",()=>{
 const s={...structure,swingsLow:[]};
 assert.equal(buildStrategyContext({currentPrice:110,indicators,structure:s}).ipda.state,"RANGE UNAVAILABLE");
});

test("rejects stale, widely separated observations as confluence",()=>{const s={...structure,events:[{type:"BOS",direction:"BULLISH",barIndex:10},{type:"SELL_SIDE_LIQUIDITY_SWEEP",direction:"BULLISH",barIndex:50},{type:"BULLISH_FVG",direction:"BULLISH",barIndex:52}]};assert.equal(buildStrategyContext({currentPrice:110,indicators,structure:s}).smartMoney.state,"PARTIAL / MIXED OBSERVATIONS");});
