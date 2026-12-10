import readline from 'node:readline/promises';
import {Writable} from 'node:stream';
import {createUser} from '../src/auth.js';
let hidden=false;
const output=new Writable({write(chunk,encoding,callback){if(!hidden)process.stdout.write(chunk);callback();}});
const input=readline.createInterface({input:process.stdin,output,terminal:true});
try {
  const email=await input.question('E-mail do administrador: ');
  process.stdout.write('Senha (mínimo 12 caracteres, entrada oculta): ');hidden=true;
  const password=await input.question('');hidden=false;process.stdout.write('\n');
  await createUser(email.trim(),password,'admin');console.log('Administrador criado. Acesse /admin.');
} catch(error) {console.error(error.message);process.exitCode=1;} finally {input.close();}
