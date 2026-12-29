// Render only on resize. Each bough is a tapered, branching path.
function drawGrove(ctx,W,H,branches=[],sky="#30564a"){
 let seed=1607;
 const rand=()=> (seed=seed*16807%2147483647)/2147483647;
 const {sin,cos,PI}=Math, m=Math.min(W,H), R=W/H;
 function mist(x,y,r,a,b){
   const grad=ctx.createRadialGradient(x,y,0,x,y,r);
   grad.addColorStop(0,a);grad.addColorStop(1,b);
   ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
 }
 ctx.fillStyle='#031411';ctx.fillRect(0,0,W,H);
 mist(W*.5,H*.36,Math.max(.54*W,.68*H),sky,'#04130f');
 mist(W*.49,H*.38,m*.37,'#8ba99355','#7dd0b000');
 function twig(x,y,len,angle,thick,n){
   let x0=x,y0=y,dir=angle;
   ctx.beginPath();ctx.arc(x,y,thick,0,PI*2);ctx.fill();
   const a=[],b=[];
   for(let j=0;j<=9;j++){
     let r=thick*(1-.076*j)*(.86+.24*rand());
     a.push([x+sin(dir)*r,y-cos(dir)*r]);
     b.unshift([x-sin(dir)*r,y+cos(dir)*r]);
     if(j<9){
       dir+=(rand()-.5)*.5;
       dir+=(angle-dir)*.23;
       x+=cos(dir)*len/9;y+=sin(dir)*len/9;
     }
   }
   ctx.beginPath();
   for(const [u,v] of a.concat(b))ctx.lineTo(u,v);
   ctx.fill();
   if(n>0){
     twig(x,y,len*(.61+.14*rand()),dir+(rand()-.46)*.83,thick*.49,n-1);
     for(const j of [4,7]){
       let [u,v]=a[j];
       twig(u,v,len*(.36+.32*rand()),angle+(j===4?1:-1)*(.38+.84*rand()),thick*.34,n-1);
     }
   }else{
     for(let i=0;i<12;i++){
       let t=rand(),r=m*(.002+.009*rand());
       ctx.beginPath();ctx.ellipse(x+(x0-x)*t+(rand()-.5)*m*.034,y+(y0-y)*t+(rand()-.5)*m*.032,r,r*.38,dir+rand()*3,0,2*PI);ctx.fill();
     }
   }
 }
 // Silhouettes in the distant mist
 for(let side=0;side<2;side++){
   ctx.save();
   if(side){ctx.translate(W,0);ctx.scale(-1,1)}
   for(let j=0;j<5;j++){
     ctx.fillStyle='#08231e24';
     twig(rand()*W*.34,H,H*(.38+.17*rand()),-PI*.52,.01*W,3);
   }
   ctx.restore();
 }
 // Shafts of silver light
 for(let i=0;i<12;i++){
   const x=W*(.08+rand()*.31),r=m*rand()*.073;
   const grad=ctx.createLinearGradient(x,0,x+H*.46,H*.66);
   grad.addColorStop(0,'#d5ffdb0b');grad.addColorStop(1,'#ecffdf00');
   ctx.fillStyle=grad;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+r,0);
   ctx.lineTo(x+H*.6+r*2,H*.8);ctx.lineTo(x+H*.54,H*.8);ctx.fill();
 }
 mist(W*.5,H*.75,H*.48,'#031411b0','#03141100');
 for(let side=0;side<2;side++){
   ctx.save();
   if(side){ctx.translate(W,0);ctx.scale(-1,1)}
   const ground=ctx;
   if(branches[side]){
     ctx=branches[side];
     ctx.save();
     if(side){ctx.translate(W,0);ctx.scale(-1,1)}
   }
   ctx.fillStyle='#041713';
   twig(-.09*W,.38*H,W*.28,-(side?.68:.82),.041*m,4);
   ctx.fillStyle='#020f0c';
   twig(-.1*W,.31*H,W*.255,-.57,.036*m,4);
   twig(-.04*W,.06*H,W*.31,-.23,.022*m,4);
   twig(-.065*W,(R<1?.47:.69)*H,Math.min(H*.34,W*.23),-1.38,.053*m,3);
   if(ctx!==ground){ctx.restore();ctx=ground}
   ctx.fillStyle='#02110e';
   for(let j=0;j<9;j++) twig(W*(rand()*.57-.03),H*1.09,(.05+.073*rand())*H,-1.5+rand()-.5,.006*m,3);
   ctx.restore();
 }
 mist(W*.5,H*.41,Math.max(W*.64,H*.65),'#00000000','#010b09aa');
 // Dust caught in the light
 for(let i=0;i<Math.round(W*H/4200);i++){
   ctx.fillStyle='rgba(223,244,204,'+(.08+.42*rand())+')';
   ctx.beginPath();ctx.arc(W*rand(),H*rand(),.18+.8*rand(),0,PI*2);ctx.fill();
 }
}
if(typeof module!=='undefined')module.exports=drawGrove;
