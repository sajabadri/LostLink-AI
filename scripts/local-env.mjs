import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
export function localEnv(){
 const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync('drizzle/0000_reports.sql','utf8').replaceAll('--> statement-breakpoint',''));
 const bucket=new Map();
 return {DB:{prepare(sql){let args=[];return {bind(...v){args=v;return this},async all(){return {results:db.prepare(sql).all(...args)}},async first(){return db.prepare(sql).get(...args)||null},async run(){return db.prepare(sql).run(...args)}}}},BUCKET:{async put(k,b){bucket.set(k,Uint8Array.from(b))},async get(k){return bucket.has(k)?{body:bucket.get(k)}:null},async delete(k){bucket.delete(k)}}}
}
