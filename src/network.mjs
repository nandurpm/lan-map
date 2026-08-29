/*
 * ============================================================
 * FILE: network.mjs
 * PURPOSE: Validates network observations and derives LAN Map's device, manufacturer, and topology summaries.
 * ============================================================
 */

import { createHash } from "node:crypto";
const OUI_MANUFACTURERS=new Map([["00:1b:21","Intel"],["00:1c:b3","Apple"],["18:65:90","Apple"],["ac:bc:32","Apple"],["28:cf:da","Apple"],["f4:f5:e8","Google"],["3c:5a:b4","Google"],["00:17:88","Philips"],["b8:27:eb","Raspberry Pi"],["dc:a6:32","Raspberry Pi"],["00:1a:11","Cisco"],["00:1e:bd","Cisco"]]);
export function manufacturerFromMac(mac){const normalized=String(mac??"").toLowerCase().replace(/-/g,":");if(!/^(?:[0-9a-f]{2}:){5}[0-9a-f]{2}$/.test(normalized))return"Unknown / not exposed";const firstOctet=Number.parseInt(normalized.slice(0,2),16);if((firstOctet&2)===2)return"Locally administered / randomized";return OUI_MANUFACTURERS.get(normalized.slice(0,8))??"Unknown manufacturer";}
export function ipToNumber(ip){const parts=String(ip).split(".").map(Number);if(parts.length!==4||parts.some(part=>!Number.isInteger(part)||part<0||part>255))return null;return parts.reduce((value,part)=>(value<<8)+part,0)>>>0;}
export function parseSubnet(cidr){const [ip,prefixText]=String(cidr).split("/"),prefix=Number(prefixText),address=ipToNumber(ip);if(address===null||!Number.isInteger(prefix)||prefix<0||prefix>32)throw new Error("Provide a valid IPv4 CIDR, such as 192.168.1.0/24.");const mask=prefix===0?0:(0xffffffff<<(32-prefix))>>>0;return{cidr,address,prefix,network:(address&mask)>>>0,mask};}
export function isPrivateIpv4(ip){const number=ipToNumber(ip);if(number===null)return false;return (number>=ipToNumber("10.0.0.0")&&number<=ipToNumber("10.255.255.255"))||(number>=ipToNumber("172.16.0.0")&&number<=ipToNumber("172.31.255.255"))||(number>=ipToNumber("192.168.0.0")&&number<=ipToNumber("192.168.255.255"));}
export function requirePrivateSubnet(cidr){const subnet=parseSubnet(cidr);const first=[subnet.network>>>24,(subnet.network>>>16)&255,(subnet.network>>>8)&255,subnet.network&255].join(".");if(!isPrivateIpv4(first))throw new Error("Discovery is restricted to an explicitly selected RFC1918 private IPv4 subnet.");return subnet;}
export function inSubnet(ip,subnet){const number=ipToNumber(ip);return number!==null&&(number&subnet.mask)===subnet.network;}
export function normalizeDevice(raw,source="cached-neighbor"){const ip=String(raw.ip??"");if(ipToNumber(ip)===null)throw new Error("Device record requires an IPv4 address.");const mac=raw.mac?String(raw.mac).toLowerCase().replace(/-/g,":"):null;const id=createHash("sha256").update(`${ip}|${mac??"unknown"}`).digest("hex").slice(0,16);return{id,ip,hostname:raw.hostname??null,mac,vendor:raw.vendor??"Unknown",reachability:raw.reachability??"cached",latencyMs:raw.latencyMs??null,source};}
export function parseLinuxNeighbors(text){return String(text).split(/\r?\n/).map(line=>{const match=line.match(/^(\d+\.\d+\.\d+\.\d+).*?lladdr\s+([0-9a-f:.-]{11,})\s+(\w+)/i);return match?normalizeDevice({ip:match[1],mac:match[2],reachability:match[3].toLowerCase()}):null;}).filter(Boolean);}
