import { readFileSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const html=readFileSync(new URL("./index.html",import.meta.url),"utf8");
const scripts=[...html.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script>/gi)]
 .filter(match=>! /\\bsrc\\s*=/.test(match[1]))
 .map(match=>({module:/\\btype\\s*=\\s*["']module["']/i.test(match[1]),code:match[2]}))
 .filter(item=>item.code.trim());
if(scripts.length<2)throw new Error("Expected both application scripts in index.html");
const dir=mkdtempSync(join(tmpdir(),"nexora-dashboard-"));
try{
 scripts.forEach((script,index)=>{
  const path=join(dir,script.module?index+".mjs":index+".cjs");
  writeFileSync(path,script.code);
  const check=spawnSync(process.execPath,["--check",path],{encoding:"utf8"});
  if(check.status!==0)throw new Error("Inline script "+index+" failed syntax check: "+(check.stderr||check.stdout));
 });
 console.log("Dashboard inline scripts: "+scripts.length+" syntax checks passed.");
}finally{rmSync(dir,{recursive:true,force:true});}
