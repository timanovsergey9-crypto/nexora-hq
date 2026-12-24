import test from "node:test";
import assert from "node:assert/strict";
import {detectMarketStructure} from "./market-structure.js";
const row=(i,o,h,l,c)=>[i*60000,String(o),String(h),String(l),String(c),"1",i*60000+59999];
const base=[row(0,10,11,9,10),row(1,10,12,9,11),row(2,11,13,10,12),row(3,12,12,10,11),row(4,11,11,9,10),row(5,10,12,10,11),row(6,11,14,10,13),row(7,13,15,12,14),row(8,14,16,13,15)];
test("requires enough candles",()=>assert.throws(()=>detectMarketStructure(base.slice(0,4))));
test("rejects malformed rows",()=>assert.throws(()=>detectMarketStructure([row(0,10,11,9,10),[1,2]])));
test("rejects non chronological candles",()=>assert.throws(()=>detectMarketStructure([row(0,10,11,9,10),row(2,10,11,9,10),row(1,10,11,9,10),...base.slice(3)])));
test("returns only confirmed swing pivots",()=>{
 const r=detectMarketStructure(base,{left:2,right:2});
 assert.ok(r.swingsHigh.every(x=>Number.isFinite(x.confirmedAt)&&x.confirmedIndex>=2));
});
test("confirmation timestamp is later than pivot timestamp",()=>{
 const r=detectMarketStructure(base,{left:2,right:2});
 assert.ok(r.swingsHigh.every(x=>x.confirmedAt>x.pivotTime));
});
test("reports FVGs with bounded price ranges",()=>{
 const candles=[row(0,10,11,9,10),row(1,12,14,12,13),row(2,15,17,15,16),row(3,16,18,16,17),row(4,17,19,17,18),row(5,18,20,18,19)];
 const r=detectMarketStructure(candles,{left:1,right:1});
 assert.ok(r.events.some(e=>e.type==="BULLISH_FVG"&&e.high>e.low));
});
test("reports a liquidity sweep when price pierces and closes back below a confirmed high",()=>{
 const candles=[row(0,10,12,9,11),row(1,11,14,10,13),row(2,13,13,10,11),row(3,11,12,9,10),row(4,10,11,9,10),row(5,10,15,10,12),row(6,12,13,10,11)];
 const r=detectMarketStructure(candles,{left:1,right:1});
 assert.ok(r.events.some(e=>e.type==="BUY_SIDE_LIQUIDITY_SWEEP"));
});
test("reports structure break after close crosses a confirmed swing",()=>{
 const candles=[row(0,10,11,9,10),row(1,10,13,10,12),row(2,12,12,9,10),row(3,10,11,8,9),row(4,9,10,8,9),row(5,9,14,9,13.5),row(6,13.5,14,12,13.5)];
 const r=detectMarketStructure(candles,{left:1,right:1});
 assert.ok(r.events.some(e=>e.type==="STRUCTURE_BREAK_UP"||e.type==="BOS"));
});
