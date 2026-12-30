// node film/build.js            full film -> story.mp4, bumps ?v= in index.html
// node film/build.js --sheet    quick contact sheet of the newest chapter only (film/.work/sheet.jpg)
// options: --chapters file.js   use another chapters file (for tests)   --out file.mp4   --stage fly|out|door
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),{execFileSync,spawn}=require('child_process');
const F=__dirname,ROOT=path.dirname(F),W=path.join(F,'.work'),arg=n=>{const i=process.argv.indexOf(n);return i<0?null:process.argv[i+1]};
const sheet=process.argv.includes('--sheet'),FPS=30,chf=arg('--chapters'),outf=arg('--out')||path.join(ROOT,'story.mp4'),stage=arg('--stage')||JSON.parse(fs.readFileSync(path.join(ROOT,'status.json'))).stage;
const BLACK=65.1,TITLE=72.27,END=77; // black moments in base.mp4: before the night flight, before "To be continued"
const ff=a=>execFileSync('ffmpeg',['-v','error','-y',...a],{stdio:['ignore','inherit','inherit']});
(async()=>{fs.mkdirSync(W,{recursive:true});
 const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.woff2':'font/woff2'};
 const srv=http.createServer((q,r)=>{let p=path.join(ROOT,path.normalize(decodeURIComponent(q.url.split('?')[0])));if(chf&&p.endsWith(path.join('film','chapters.js')))p=path.resolve(chf);if(!fs.existsSync(p)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[path.extname(p)]||'application/octet-stream'});r.end(fs.readFileSync(p))}).listen(0,'127.0.0.1');
 await new Promise(r=>srv.on('listening',r));const url=`http://127.0.0.1:${srv.address().port}/film/film.html`,b=await chromium.launch();
 const open=async()=>{const p=await b.newPage({viewport:{width:900,height:900}});p.on('pageerror',e=>{console.error('PAGE ERROR',e.message);process.exit(1)});await p.goto(url);await p.evaluate(()=>window.ready);return p};
 const p0=await open(),info=await p0.evaluate(()=>CHAPTERS.map((c,i)=>({len:length(c),cues:cues(i),last:c.scenes.at(-1).type})));
 console.log('chapters:',info.map(i=>i.len.toFixed(1)+'s').join(', ')||'none','| stage:',stage);
 if(stage=='door'&&!['doorstep','bye'].includes(info.at(-1)?.last))throw Error('stage is "door": the last chapter must end with a doorstep or bye scene');
 if(stage!='door'&&info.some(i=>['doorstep','bye'].includes(i.last)))throw Error('doorstep and bye scenes are only for stage "door"');
 if(sheet){const i=info.length-1,n=+arg('--n')||24;fs.rmSync(path.join(W,'s'),{recursive:true,force:true});fs.mkdirSync(path.join(W,'s'));for(let k=0;k<n;k++){await p0.evaluate(([i,t])=>draw(i,t),[i,(k+.5)/n*info[i].len]);await p0.screenshot({path:path.join(W,'s',`${String(k).padStart(2,'0')}.jpg`),type:'jpeg',quality:88})}
  ff(['-framerate','1','-i',path.join(W,'s','%02d.jpg'),'-vf',`scale=450:-1,tile=4x${Math.ceil(n/4)}`,'-frames:v','1',path.join(W,'sheet.jpg')]);await b.close();srv.close();return console.log('sheet: film/.work/sheet.jpg')}
 const parts=[];
 for(let i=0;i<info.length;i++){const v=path.join(W,`c${i}.mp4`),a=path.join(W,`c${i}.wav`),frames=Math.round(info[i].len*FPS);
  const enc=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',FPS,'-c:v','mjpeg','-i','-','-c:v','libx264','-crf','12','-preset','fast','-pix_fmt','yuv420p',v],{stdio:['pipe','inherit','inherit']}),done=new Promise((r,j)=>enc.on('close',c=>c?j(Error('ffmpeg '+c)):r()));
  const pages=[p0,...await Promise.all([1,2,3].map(open))];for(let f=0;f<frames;f+=4){const s=await Promise.all(pages.map(async(p,k)=>{if(f+k>=frames)return null;await p.evaluate(([i,t])=>draw(i,t),[i,(f+k)/FPS]);return p.screenshot({type:'jpeg',quality:97})}));for(const x of s)if(x&&!enc.stdin.write(x))await new Promise(r=>enc.stdin.once('drain',r))}
  enc.stdin.end();await done;await Promise.all(pages.slice(1).map(p=>p.close()));
  execFileSync('python3',[path.join(F,'audio.py'),a,String(frames/FPS),JSON.stringify(info[i].cues),String(i+7),...(['doorstep','bye'].includes(info[i].last)?['finale']:[])],{stdio:'inherit'});parts.push([v,a,frames/FPS]);console.log('chapter',i+1,'done')}
 await b.close();srv.close();
 // original up to the black moment + chapters + the ending that fits the stage
 const tail=stage=='door'?null:stage=='out'?TITLE:BLACK,inp=['-i',path.join(F,'base.mp4')],g=[],seg=[];let n=1;
 const cut=(a,z,k)=>{g.push(`[0:v]trim=${a}:${z},setpts=PTS-STARTPTS,fps=${FPS},format=yuv420p,setsar=1[v${k}]`,`[0:a]atrim=${a}:${z},asetpts=PTS-STARTPTS${a?',afade=t=in:d=0.25':''}${z<END?`,afade=t=out:st=${z-a-.4}:d=0.4`:''},aformat=sample_rates=44100:channel_layouts=stereo[a${k}]`);seg.push(`[v${k}][a${k}]`)};
 if(!parts.length){fs.copyFileSync(path.join(F,'base.mp4'),outf);console.log('no chapters: film is the original');return}
 cut(0,BLACK,'h');parts.forEach(([v,a])=>{inp.push('-i',v,'-i',a);g.push(`[${n}:v]fps=${FPS},format=yuv420p,setsar=1[v${n}]`,`[${n+1}:a]aformat=sample_rates=44100:channel_layouts=stereo[a${n}]`);seg.push(`[v${n}][a${n}]`);n+=2});if(tail!=null)cut(tail,END,'t');
 g.push(`${seg.join('')}concat=n=${seg.length}:v=1:a=1[v][mix];[mix]alimiter=limit=0.8:level=false[a]`);
 ff([...inp,'-filter_complex',g.join(';'),'-map','[v]','-map','[a]','-c:v','libx264','-b:v','1300k','-maxrate','3500k','-bufsize','7000k','-preset','slow','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart','-map_metadata','-1',outf]);
 const want=BLACK+parts.reduce((s,p)=>s+p[2],0)+(tail!=null?END-tail:0),got=+execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',outf]);
 if(Math.abs(want-got)>.3)throw Error(`length is ${got}, expected ${want}`);
 if(!arg('--out')){const ix=path.join(ROOT,'index.html'),h=fs.readFileSync(ix,'utf8'),m=/story\.mp4\?v=(\d+)/.exec(h);if(!m)throw Error('story.mp4?v= not found in index.html');fs.writeFileSync(ix,h.replace(m[0],`story.mp4?v=${+m[1]+1}`))}
 console.log(`film: ${got.toFixed(1)}s, ${(fs.statSync(outf).size/1e6).toFixed(1)} MB`)})().catch(e=>{console.error('FAILED:',e.message);process.exit(1)});
