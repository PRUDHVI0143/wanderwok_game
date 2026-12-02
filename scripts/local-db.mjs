// Small D1-compatible adapter for local play and tests with Node's built-in SQLite.
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
export function openDatabase(file){
 const sqlite=new DatabaseSync(file);
 sqlite.exec('PRAGMA foreign_keys=ON; CREATE TABLE IF NOT EXISTS local_migrations (name TEXT PRIMARY KEY NOT NULL)');
 const folder=new URL('../drizzle/',import.meta.url);
 for(const name of readdirSync(folder).filter(n=>n.endsWith('.sql')).sort()){
  if(sqlite.prepare('SELECT 1 FROM local_migrations WHERE name=?').get(name))continue;
  sqlite.exec('BEGIN');
  try{sqlite.exec(readFileSync(new URL(name,folder),'utf8'));sqlite.prepare('INSERT INTO local_migrations(name) VALUES(?)').run(name);sqlite.exec('COMMIT');}
  catch(e){sqlite.exec('ROLLBACK');throw e;}
 }
 const db={
  prepare(sql){return {bind(...parameters){
   const stmt=sqlite.prepare(sql),values=parameters.map(v=>v instanceof ArrayBuffer?new Uint8Array(v):v);
   return {first:async()=>stmt.get(...values)||null,execute(){
    if(stmt.columns().length)return {results:stmt.all(...values),meta:{changes:0}};
    return {results:[],meta:{changes:stmt.run(...values).changes}};
   }};
  }};},
  async batch(statements){sqlite.exec('BEGIN');try{const result=statements.map(s=>s.execute());sqlite.exec('COMMIT');return result;}catch(e){sqlite.exec('ROLLBACK');throw e;}}
 };
 return db;
}
