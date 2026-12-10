import {mkdtemp} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
process.env.NODE_ENV='test';delete process.env.VERCEL;delete process.env.DATABASE_URL;
process.env.DATA_DIR=await mkdtemp(path.join(os.tmpdir(),'mota-browser-'));
const {createUser}=await import('../src/auth.js');
await createUser('browser@example.test','Test-only-browser-1234','admin');
const {default:app}=await import('../src/server.js');
app.listen(3001,'127.0.0.1');
