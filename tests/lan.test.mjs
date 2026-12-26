import assert from"node:assert/strict";import test from"node:test";import{inSubnet,isPrivateIpv4,manufacturerFromMac,normalizeDevice,parseLinuxNeighbors,requirePrivateSubnet}from"../src/network.mjs";import{manufacturerGroups,reportHtml,topologyGraph}from"../src/report.mjs";
test("restricts discovery to explicit private IPv4 subnets",()=>{assert.equal(requirePrivateSubnet("192.168.1.0/24").prefix,24);assert.equal(isPrivateIpv4("8.8.8.8"),false);assert.throws(()=>requirePrivateSubnet("8.8.8.0/24"),/restricted/);});
test("calculates subnet membership",()=>{const subnet=requirePrivateSubnet("10.0.0.0/24");assert.equal(inSubnet("10.0.0.20",subnet),true);assert.equal(inSubnet("10.0.1.20",subnet),false);});
test("normalizes cached devices and parses Linux neighbors",()=>{const device=normalizeDevice({ip:"192.168.1.2",mac:"AA-BB-CC-DD-EE-FF"});assert.equal(device.mac,"aa:bb:cc:dd:ee:ff");assert.equal(parseLinuxNeighbors("192.168.1.2 dev eth0 lladdr aa:bb:cc:dd:ee:ff REACHABLE").length,1);});
test("builds a topology graph with a local subnet hub",()=>{const graph=topologyGraph([normalizeDevice({ip:"192.168.1.2"})]);assert.equal(graph.nodes[0].id,"gateway");assert.equal(graph.links.length,1);});
test("invalid neighbor lines are safely ignored",()=>{assert.deepEqual(parseLinuxNeighbors("bad neighbor output"),[]);});
test("resolves known MAC prefixes offline and labels randomized addresses conservatively",()=>{assert.equal(manufacturerFromMac("00:1b:21:aa:bb:cc"),"Intel");assert.equal(manufacturerFromMac("02:00:00:00:00:01"),"Locally administered / randomized");assert.equal(manufacturerFromMac(null),"Unknown / not exposed");});
test("groups report devices by manufacturer with stable colors",()=>{const groups=manufacturerGroups([normalizeDevice({ip:"192.168.1.2",mac:"00:1b:21:aa:bb:cc"}),normalizeDevice({ip:"192.168.1.3",mac:"02:00:00:00:00:01"})]);assert.equal(groups.length,2);assert.equal(groups.every(group=>group.color.startsWith("#")),true);});
test("report includes manufacturer color legend and opt-in local-file refresh controls",()=>{const html=reportHtml({subnet:"192.168.1.0/24",devices:[normalizeDevice({ip:"192.168.1.2",mac:"00:1b:21:aa:bb:cc"})]});assert.match(html,/manufacturer-legend/);assert.match(html,/id="live-refresh"/);assert.match(html,/id="refresh-interval"/);assert.match(html,/lan-map-report\.json/);assert.match(html,/never starts collection or scanning/);});

import {reportDevices} from "../src/report.mjs";
import {buildDemoAssets,demoResponse} from "../src/render.mjs";
test("exported historical records are limited to selected subnet and mode",()=>{
  const data=[
    normalizeDevice({ip:"192.168.1.5"},"cached-neighbor"),
    normalizeDevice({ip:"192.168.2.5"},"cached-neighbor"),
    normalizeDevice({ip:"192.168.1.6"},"simulated-demo"),
    normalizeDevice({ip:"11.0.0.1"},"cached-neighbor")
  ];
  assert.deepEqual(reportDevices(data,"192.168.1.0/24",false).map(d=>d.ip),["192.168.1.5"]);
  assert.deepEqual(reportDevices(data,"192.168.1.0/24",true).map(d=>d.ip),["192.168.1.6"]);
  assert.deepEqual(reportDevices(data,"10.0.0.0/7",false),[]);
});
test("hosted demo assets are deterministic and allow only the bundled fictional report",async()=>{
  const assets=await buildDemoAssets();
  assert.deepEqual(await buildDemoAssets(),assets);
  assert.match(assets.html,/Simulated demo/);
  const data=JSON.parse(assets.json);
  assert.equal(data.devices.length,3);
  assert.ok(data.devices.every(device=>device.source==="simulated-demo"));
  assert.equal(demoResponse(assets,"GET","/").body,assets.html);
  assert.equal(demoResponse(assets,"HEAD","/lan-map-report.json").status,200);
  assert.equal(demoResponse(assets,"GET","/private.sqlite").status,404);
  assert.equal(demoResponse(assets,"GET","/nested/lan-map-report.json").status,404);
  assert.equal(demoResponse(assets,"POST","/").status,405);
});
test("untrusted synthetic detail text is serialized as data and rendered without HTML interpretation",()=>{
  const payload="<b>synthetic label</b>";
  const html=reportHtml({subnet:"192.168.1.0/24",devices:[normalizeDevice({ip:"192.168.1.2",hostname:payload})]});
  assert.ok(!html.includes(payload));
  assert.match(html,/description\.textContent=String/);
  assert.match(html,/detail\.replaceChildren\(list\)/);
  assert.doesNotMatch(html,/detail\.innerHTML/);
});
