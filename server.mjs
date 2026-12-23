import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import app from './app/index.js';

const schema = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
const databaseUrl=process.env.DATABASE_URL;
let DB;
if(databaseUrl) {
  // Render's managed PostgreSQL connection provides durable storage.
  const { Pool } = await import('pg');
  const pool = new Pool({ connectionString: databaseUrl });
  await pool.query(schema);
  DB = {prepare(sql) {
    let params=[];
    // The Worker uses D1-style placeholders. Compile these to PostgreSQL's
    // positional placeholders, with type casts in INSERT SELECT.
    let i=0; const isInsert=sql.startsWith('INSERT INTO expenses');
    const types=['text','text','text','text','integer','text','text','text','text','text','text','text'];
    const statement=sql.replace(/\?/g,()=>{let n=++i;return '$'+n+(isInsert?'::'+types[n-1]:'')});
    const prepared={bind(...args){params=args;return prepared;},
      async first(){return (await pool.query(statement,params)).rows[0]??null;},
      async all(){return {results:(await pool.query(statement,params)).rows};},
      async run(){return pool.query(statement,params);}};
    return prepared;
  }};
} else {
  // Local development only; Render's free web filesystem is ephemeral.
  if (process.env.RENDER) throw new Error('DATABASE_URL must be configured on Render.');
  const sql=new DatabaseSync(process.env.SQLITE_PATH||'expenseflow.sqlite');
  sql.exec(schema);
  DB={prepare(q){const stmt=sql.prepare(q);let args=[];const obj={bind(...a){args=a;return obj},async first(){return stmt.get(...args)??null},async all(){return {results:stmt.all(...args)}},async run(){return stmt.run(...args)}};return obj;}};
}
const port=Number(process.env.PORT||3000);
const server=createServer(async (req,res)=>{
  try {
    const parts=[];let size=0;
    for await(const chunk of req){size+=chunk.length;if(size>25000){res.writeHead(413,{'Content-Type':'application/json'});res.end(JSON.stringify({error:'Request too large.'}));return}parts.push(chunk);}
    const targetOrigin=process.env.RENDER_EXTERNAL_URL||('http://'+req.headers.host);
    const target=new URL(req.url,targetOrigin);
    const headers=new Headers();
    for(const [k,v] of Object.entries(req.headers))if(v!==undefined)headers.set(k,Array.isArray(v)?v.join(', '):v);
    const request=new Request(target,{method:req.method,headers,body:['GET','HEAD'].includes(req.method)?undefined:Buffer.concat(parts)});
    const response=await app.fetch(request,{DB});
    res.writeHead(response.status,Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  }catch(e){console.error('Request failed',e.message);if(!res.headersSent)res.writeHead(500,{'Content-Type':'application/json'});res.end(JSON.stringify({error:'Request failed.'}));}
});
server.listen(port,'0.0.0.0',()=>console.log('ExpenseFlow listening on port '+port));
