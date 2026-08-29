/*
 * ============================================================
 * FILE: store.mjs
 * PURPOSE: Loads, validates, and persists LAN Map records in local JSON or SQLite storage.
 * ============================================================
 */

import { DatabaseSync } from "node:sqlite";
export class LanStore{constructor(path){this.db=new DatabaseSync(path);this.db.exec("CREATE TABLE IF NOT EXISTS devices (id TEXT PRIMARY KEY,ip TEXT NOT NULL,hostname TEXT,mac TEXT,vendor TEXT NOT NULL,reachability TEXT NOT NULL,latency_ms REAL,first_seen TEXT NOT NULL,last_seen TEXT NOT NULL,source TEXT NOT NULL); CREATE TABLE IF NOT EXISTS snapshots (id INTEGER PRIMARY KEY AUTOINCREMENT,created_at TEXT NOT NULL,subnet TEXT NOT NULL,device_count INTEGER NOT NULL);");}record(devices,subnet){const now=new Date().toISOString(),snapshot=this.db.prepare("INSERT INTO snapshots (created_at,subnet,device_count) VALUES (?,?,?)").run(now,subnet,devices.length),upsert=this.db.prepare("INSERT INTO devices (id,ip,hostname,mac,vendor,reachability,latency_ms,first_seen,last_seen,source) VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET ip=excluded.ip,hostname=excluded.hostname,mac=excluded.mac,vendor=excluded.vendor,reachability=excluded.reachability,latency_ms=excluded.latency_ms,last_seen=excluded.last_seen,source=excluded.source");for(const device of devices)upsert.run(device.id,device.ip,device.hostname,device.mac,device.vendor,device.reachability,device.latencyMs,now,now,device.source);return Number(snapshot.lastInsertRowid);}devices(){return this.db.prepare("SELECT * FROM devices ORDER BY ip").all();}close(){this.db.close();}}
