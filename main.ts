import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const[V,D,R,NM,NA,NU,CI]=['#VALUE!','#DIV/0!','#REF!','#NAME?','#N/A','#NUM!','#CIRC!'].map(c=>({e:c}));
const ie=v=>v?.e;
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
let RF;
function parse(src){
const ts=[];let m;TOK.lastIndex=0;
while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))ts.push(m);
let i=0;const op=v=>ts[i]?.[5]===v;
const bin=(n,o)=>()=>{let a=n();while(o.includes(ts[i]?.[5]))a=['b',ts[i++][5],a,n()];return a};
const prim=()=>{const t=ts[i++];
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const s=t[3].replaceAll('$','').split(':'),a=at(s[0]),b=at(s[1]||s[0]),n=s[1]?['g',Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])]:['r',a[0],a[1]];RF.push(n);return n}
if(t[4]){const w=t[4].toUpperCase();if(op('(')){i++;const A=[];for(;!op(')');op(',')&&i++)A.push(cmp());i++;return['f',w,A]}return w==='TRUE'?['l',true]:w==='FALSE'?['l',false]:['w',w]}
const e=cmp();return i++,e};
const un=()=>{let a=op('-')||op('+')?['s',ts[i++][5],un()]:prim();for(;op('%');i++)a=['p',a];return a};
const cmp=bin(bin(bin(bin(bin(un,'^'),'*/'),'+-'),'&'),'<><=>=>=');
return cmp()}
function workbook(text){
const cells={},order=[];
for(const l of text.split('\n')){if(!l)continue;const[f,s]=l.split('\t'),[c,r]=at(f),x={c,r};
if(s[0]==='='){RF=[];x.a=parse(s.slice(1));x.g=RF;order.push([f,c,r])}else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cells[r*32+c]=x}
const Q=Object.values(cells).filter(x=>x.a);
for(const f of Q){const o=[];for(const n of f.g){if(n[0]==='r'){const g=cells[n[2]*32+n[1]];if(g&&g.a)o.push(g)}else for(const g of Q)if(g.c>=n[1]&&g.c<=n[3]&&g.r>=n[2]&&g.r<=n[4])o.push(g)}f.d=o}
const circ=new Set();
for(const f of Q){const s=new Set([f]),t=[f];while(t.length){const v=t.pop();for(const w of v.d){if(w===f){circ.add(f);t.length=0;break}if(!s.has(w)){s.add(w);t.push(w)}}}}
const fi=x=>Number.isFinite(x)?x:NU;
const get=(c,r)=>{const x=cells[r*32+c];return x?x.a?circ.has(x)?CI:x.v??(x.v=ev(x.a)??0):x.v:null};
const NR=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;let m;
const N=v=>typeof v=='number'?v:v==null?0:ie(v)?v:typeof v=='boolean'?v?1:0:(m=NR.exec(v))?m[2]?+m[1]/100:+m[1]:V;
const T=v=>typeof v=='string'?v:v==null?'':ie(v)?v:typeof v=='boolean'?v?'TRUE':'FALSE':String(+v.toPrecision(15));
const B=v=>typeof v=='boolean'?v:ie(v)?v:v==null?false:typeof v=='number'?v!==0:{TRUE:true,FALSE:false}[v.toUpperCase()]??V;
const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const ord=(a,b)=>{a=a??(typeof b=='number'?0:typeof b=='string'?'':false);b=b??(typeof a=='number'?0:typeof a=='string'?'':false);const r=rk(a)-rk(b);if(r)return r<0?-1:1;if(rk(a)===1)a=a.toLowerCase(),b=b.toLowerCase();return a<b?-1:a>b?1:0};
const rect=n=>n[0]==='g'?n:n[0]==='r'?['g',n[1],n[2],n[1],n[2]]:null;
const cof=q=>{const o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)o.push(get(c,r));return o};
const nums=a=>{const o=[];for(const x of a){const q=rect(x);for(const v of q?cof(q):[N(ev(x))]){if(ie(v))return v;typeof v=='number'&&o.push(v)}}return o};
const look=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x==null||ie(x)||rk(x)!==rk(v))continue;const o=ord(x,v);if(t===0){if(o===0)return k}else if(t>0?o<=0:o>=0)f=k;else break}return f};
const wh=v=>ie(v)?v:Math.trunc(v),cn=(a,l,h)=>a.length>=l&&a.length<=h,gi=(a,i)=>wh(N(ev(a[i])));
const ag=(a,f)=>{const x=nums(a);return ie(x)?x:f(x)};
const F=Object.create(null);
F.SUM=a=>ag(a,x=>fi(x.reduce((s,v)=>s+v,0)));
F.AVERAGE=a=>ag(a,x=>x.length?fi(x.reduce((s,v)=>s+v,0)/x.length):D);
F.MIN=a=>ag(a,x=>x.length?Math.min(...x):0);
F.MAX=a=>ag(a,x=>x.length?Math.max(...x):0);
F.COUNT=a=>{let n=0;for(const x of a){const q=rect(x);if(q){for(const v of cof(q))if(typeof v=='number')n++;continue}const v=ev(x);if(typeof v=='number')n++;else if(typeof v=='boolean'||typeof v=='string'&&!ie(N(v)))n++}return n};
F.IF=a=>cn(a,2,3)?(c=>ie(c)?c:c?ev(a[1]):a.length===3?ev(a[2]):false)(B(ev(a[0]))):V;
F.VLOOKUP=a=>cn(a,3,4)?(()=>{const v=ev(a[0]);if(ie(v))return v;if(v==null)return NA;const q=rect(a[1]);if(!q)return V;const c=gi(a,2);if(ie(c))return c;const p=a.length===4?B(ev(a[3])):true;if(ie(p))return p;if(c<1)return V;if(c>q[3]-q[1]+1)return R;const k=look(v,cof(['g',q[1],q[2],q[1],q[4]]),p?1:0);return k<0?NA:get(q[1]+c-1,q[2]+k)})():V;
F.INDEX=a=>cn(a,2,3)?(()=>{const q=rect(a[0]);if(!q)return V;let r=gi(a,1);if(ie(r))return r;let c=1;if(a.length===3){c=gi(a,2);if(ie(c))return c}else if(q[2]===q[4]&&q[3]>q[1]){c=r;r=1}if(r<1||c<1)return V;if(r>q[4]-q[2]+1||c>q[3]-q[1]+1)return R;return get(q[1]+c-1,q[2]+r-1)})():V;
F.MATCH=a=>cn(a,2,3)?(()=>{const v=ev(a[0]);if(ie(v))return v;if(v==null)return NA;const q=rect(a[1]);if(!q)return V;let t=1;if(a.length===3){t=gi(a,2);if(ie(t))return t;t=Math.sign(t)}if(q[2]!==q[4]&&q[1]!==q[3])return NA;const k=look(v,cof(q),t);return k<0?NA:k+1})():V;
F.CONCAT=a=>{let s='';for(const x of a){const q=rect(x);for(const v of q?cof(q):[ev(x)]){const t=T(v);if(ie(t))return t;s+=t}}return s};
F.LEFT=a=>side(a,1);F.RIGHT=a=>side(a,0);
F.LEN=a=>cn(a,1,1)?(t=>ie(t)?t:t.length)(T(ev(a[0]))):V;
F.DATE=a=>cn(a,3,3)?(()=>{const p=[gi(a,0),gi(a,1),gi(a,2)];for(const v of p)if(ie(v))return v;const[y,mo,d]=p;if(y<1900||y>9999)return NU;const s=Date.UTC(y,mo-1,1)/864e5+25569+d-1;return Number.isNaN(s)||s<61||s>2958465?NU:s})():V;
F.YEAR=a=>part(a,0);F.MONTH=a=>part(a,1);F.DAY=a=>part(a,2);
function side(a,l){return cn(a,1,2)?(()=>{const t=T(ev(a[0]));if(ie(t))return t;const n=a.length===2?gi(a,1):1;if(ie(n))return n;if(n<0)return V;return l?t.slice(0,n):t.slice(-n)||''})():V}
function part(a,k){return cn(a,1,1)?(()=>{let n=N(ev(a[0]));if(ie(n))return n;n|=0;if(n<61||n>2958465)return NU;return+new Date((n-25569)*864e5).toISOString().slice(0,10).split('-')[k]})():V}
function ev(n){switch(n[0]){
case'l':return n[1];
case'r':return get(n[1],n[2]);
case'g':return V;
case'w':return NM;
case's':return((v)=>n[1]==='+'?v:(x=>ie(x)?x:-x)(N(v)))(ev(n[2]));
case'p':return(x=>ie(x)?x:x/100)(N(ev(n[1])));
case'f':return(F[n[1]]||(()=>NM))(n[2]);
case'b':return bn(n[1],n[2],n[3])}}
function bn(op,a,b){
if(op==='&'){const s=T(ev(a));if(ie(s))return s;const t=T(ev(b));return ie(t)?t:s+t}
if('<><=>=>='.includes(op)){const x=ev(a);if(ie(x))return x;const y=ev(b);if(ie(y))return y;const o=ord(x,y);return op==='='?o===0:op==='<>'?o!==0:op==='<'?o<0:op==='>'?o>0:op==='<='?o<=0:o>=0}
const x=N(ev(a));if(ie(x))return x;const y=N(ev(b));if(ie(y))return y;
return op==='+'?fi(x+y):op==='-'?fi(x-y):op==='*'?fi(x*y):op==='/'?y===0?D:fi(x/y):x===0&&y===0?NU:x===0&&y<0?D:fi(x**y)}
const fmt=v=>v?.e||(typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):String(v));
return order.map(([f,c,r])=>f+'\t'+fmt(get(c,r))+'\n').join('')}
for(const id of readdirSync(I)){mkdirSync(O+'/'+id,{recursive:true});writeFileSync(O+'/'+id+'/values.txt',workbook(readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
