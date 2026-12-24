// Monta o vídeo do topo (computador e celular) e as imagens de abertura. Precisa do ffmpeg no PATH.
// Uso: node scripts/video-topo.js <pasta com os arquivos originais>. Origem e licença em docs/ASSETS.md.
import {spawn} from 'node:child_process';
import {mkdir,stat} from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
const source=process.argv[2];
if(!source){console.error('Informe a pasta com os vídeos originais.');process.exit(1);}
const LENGTH=2.7,FADE=.5,FPS=25;
// flip: espelha para a ação ficar longe do título. focus: centro do recorte vertical (0 a 1). zoom: aproxima e tira o que sobra.
const clips=[
 {file:'18780266.mp4',start:.4,flip:true,focus:.42},
 {file:'7584858.mp4',start:1,focus:.47,zoom:1.12,x:1},
 {file:'7641514.mp4',start:1.6,flip:true,focus:.5,light:.06},
 {file:'m2296.mp4',start:.5,flip:true,focus:.55,light:.04},
 {file:'7314250.mp4',start:0,flip:true,focus:.6},
 {file:'7584762.mp4',start:1,flip:true,focus:.52,light:.05}
];
const run=args=>new Promise((resolve,reject)=>{const p=spawn('ffmpeg',['-v','error','-y',...args],{stdio:['ignore','inherit','inherit']});p.on('close',code=>code?reject(new Error(`ffmpeg terminou com código ${code}`)):resolve());});
await mkdir('public/video',{recursive:true});
async function build(name,width,height,crf){
 const vertical=height>width,args=[],filters=[];
 // O primeiro trecho entra de novo no fim: o corte do loop cai no meio dele e a emenda não aparece.
 const list=[...clips,{...clips[0],length:FADE*2}];
 list.forEach((clip,i)=>{
  args.push('-ss',String(clip.start),'-t',String(clip.length||LENGTH),'-i',path.join(source,clip.file));
  const zoom=clip.zoom||1,chain=[`fps=${FPS}`];
  if(clip.flip)chain.push('hflip');
  chain.push(`scale=${Math.ceil((vertical?height*16/9:width)*zoom/2)*2}:${Math.ceil((vertical?height:width*9/16)*zoom/2)*2}:force_original_aspect_ratio=increase:flags=lanczos`);
  chain.push(`crop=${width}:${height}:${vertical?`'max(0,min(iw-ow,iw*${clip.focus}-ow/2))'`:`(iw-ow)*${clip.x??.5}`}:(ih-oh)/2`);
  chain.push(`eq=brightness=${clip.light||0}:contrast=1.04:saturation=.92`,'setsar=1','format=yuv420p','settb=AVTB','setpts=PTS-STARTPTS');
  filters.push(`[${i}:v]${chain.join(',')}[c${i}]`);
 });
 let last='c0';
 for(let i=1;i<list.length;i++){filters.push(`[${last}][c${i}]xfade=transition=fade:duration=${FADE}:offset=${(i*(LENGTH-FADE)).toFixed(3)}[x${i}]`);last=`x${i}`;}
 filters.push(`[${last}]trim=start=${FADE}:end=${FADE+clips.length*(LENGTH-FADE)},setpts=PTS-STARTPTS[v]`);
 const output=`public/video/${name}.mp4`;
 await run([...args,'-filter_complex',filters.join(';'),'-map','[v]','-an','-c:v','libx264','-preset','slow','-crf',String(crf),'-profile:v','high','-pix_fmt','yuv420p','-g','50','-movflags','+faststart',output]);
 return output;
}
const [desktop,mobile]=await Promise.all([build('topo',1600,900,29),build('topo-celular',608,1080,29)]);
await Promise.all([[desktop,'tmp-topo'],[mobile,'tmp-topo-celular']].map(([video,frame])=>run(['-i',video,'-frames:v','1',path.join(source,`${frame}.png`)])));
const frame=name=>sharp(path.join(source,`${name}.png`));
await Promise.all([
 frame('tmp-topo').webp({quality:66,effort:6}).toFile('public/images/topo-1600.webp'),
 frame('tmp-topo').resize(1280).webp({quality:66,effort:6}).toFile('public/images/topo-1280.webp'),
 frame('tmp-topo-celular').webp({quality:64,effort:6}).toFile('public/images/topo-celular.webp'),
 frame('tmp-topo').resize(1200,630,{fit:'cover'}).jpeg({quality:80}).toFile('public/images/compartilhar.jpg')
]);
for(const file of [desktop,mobile,'public/images/topo-1600.webp','public/images/topo-1280.webp','public/images/topo-celular.webp','public/images/compartilhar.jpg'])console.log(file,Math.round((await stat(file)).size/1024)+' KB');
