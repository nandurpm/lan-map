/*
 * ============================================================
 * FILE: adapters.mjs
 * PURPOSE: Collects supported platform observations for LAN Map and provides explicit safe fallbacks where collection is unavailable.
 * ============================================================
 */

import { execFile } from "node:child_process";import { readFile } from "node:fs/promises";import { promisify } from "node:util";import { inSubnet,normalizeDevice,parseLinuxNeighbors,requirePrivateSubnet } from "./network.mjs";
const run=promisify(execFile);
export async function collectCachedNeighbors(subnetText,platform=process.platform){const subnet=requirePrivateSubnet(subnetText);try{let devices=[];if(platform==="linux"){const{stdout}=await run("ip",["neigh","show"]);devices=parseLinuxNeighbors(stdout);}else if(platform==="win32"){const{stdout}=await run("arp",["-a"]);devices=stdout.split(/\r?\n/).map(line=>{const match=line.match(/(\d+\.\d+\.\d+\.\d+)\s+([0-9a-f-]{11,})/i);return match?normalizeDevice({ip:match[1],mac:match[2],reachability:"cached"},"windows-arp-cache"):null;}).filter(Boolean);}else{return{devices:[],warning:`Cached-neighbor adapter is not implemented for ${platform}. Use --demo to explore the safe workflow.`};}return{devices:devices.filter(device=>inSubnet(device.ip,subnet)),warning:null};}catch(error){return{devices:[],warning:error instanceof Error?error.message:"Cached neighbor inspection failed."};}}
export async function demoDevices(){return JSON.parse(await readFile(new URL("../fixtures/demo-network.json",import.meta.url),"utf8")).map(item=>normalizeDevice(item,"simulated-demo"));}
