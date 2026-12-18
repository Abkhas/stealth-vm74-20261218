// ferry-render: one painted dawn-river world, bright fog = safe, orange
// lantern cones, big outlined figures, <=5 large signs, giant counts.
export function drawWorld(ctx, g) {
  const grad = ctx.createLinearGradient(0,64,0,560);
  grad.addColorStop(0,"#ffdca8"); grad.addColorStop(.5,"#8ccdd7"); grad.addColorStop(1,"#469ebd");
  ctx.fillStyle = grad; ctx.fillRect(0,64,1024,496);
  ctx.fillStyle = "#deb274"; ctx.strokeStyle = "#785028"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(60,560); ctx.lineTo(430,210); ctx.lineTo(700,210);
  ctx.lineTo(980,560); ctx.closePath(); ctx.fill(); ctx.stroke();
  for (const b of g.crossing.buoys) drawBuoy(ctx,b);
  for (const w of g.crossing.watchers) drawCone(ctx,w);
  for (const f of g.crossing.fogBanks) drawFog(ctx,f);
  if (g.decoy) drawActor(ctx,g.decoy.x,g.decoy.y,"rgba(120,200,255,.55)",false);
  for (const w of g.crossing.watchers) drawActor(ctx,w.x,w.y,"#9640dc",true,w.name);
  drawActor(ctx,g.player.x,g.player.y,"#20d67c",false,"YOU");
  drawHud(ctx,g);
}
function drawCone(ctx,w){
  ctx.fillStyle="rgba(255,150,40,.42)"; ctx.strokeStyle="rgba(255,140,40,.9)"; ctx.lineWidth=5;
  ctx.beginPath(); ctx.moveTo(w.x,w.y);
  ctx.arc(w.x,w.y,300,w.angle-.46,w.angle+.46); ctx.closePath(); ctx.fill(); ctx.stroke();
}
function drawFog(ctx,f){
  ctx.fillStyle="rgba(255,255,255,.9)";
  for(let i=0;i<7;i++){const cx=f.x-f.r+2*f.r*i/6, cy=f.y+((i%3)-1)*18;
    ctx.beginPath(); ctx.ellipse(cx,cy,f.r*.42,f.r*.27,0,0,7); ctx.fill();}
  sign(ctx,f.x,f.y+44,"FOG = HIDE · SAFE","#086e50");
}
function drawBuoy(ctx,b){
  ctx.fillStyle="#d63031"; ctx.beginPath(); ctx.moveTo(b.x-30,b.y+26);
  ctx.lineTo(b.x+30,b.y+26); ctx.lineTo(b.x+16,b.y-14); ctx.lineTo(b.x-16,b.y-14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle="#ffc440"; ctx.beginPath(); ctx.arc(b.x,b.y-48,13,0,7); ctx.fill();
}
function drawActor(ctx,x,y,cloak,lantern,name){
  ctx.fillStyle=cloak; ctx.strokeStyle="#fff"; ctx.lineWidth=6;
  ctx.beginPath(); ctx.moveTo(x-30,y+58); ctx.lineTo(x-20,y-18); ctx.lineTo(x,y-38);
  ctx.lineTo(x+20,y-18); ctx.lineTo(x+30,y+58); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle="#ffd6aa"; ctx.beginPath(); ctx.arc(x,y-41,17,0,7); ctx.fill(); ctx.stroke();
  if(lantern){ctx.fillStyle="#ffd650";ctx.fillRect(x+30,y-8,26,34);
    ctx.strokeStyle="#18202c";ctx.lineWidth=3;ctx.strokeRect(x+30,y-8,26,34);}
  if(name) sign(ctx,x,y+78,name,"#18202c",21);
}
export function sign(ctx,x,y,s,col="#18202c",sz=25){
  ctx.font=`bold ${sz}px sans-serif`; const w=ctx.measureText(s).width;
  ctx.fillStyle="#fff8e4"; ctx.strokeStyle="#18202c"; ctx.lineWidth=3;
  ctx.beginPath(); ctx.roundRect(x-w/2-12,y-7,w+24,sz+18,10); ctx.fill(); ctx.stroke();
  ctx.fillStyle=col; ctx.textAlign="center"; ctx.fillText(s,x,y+sz-4);
}
function drawHud(ctx,g){
  ctx.fillStyle="#18202c"; ctx.fillRect(0,0,1024,64);
  ctx.fillStyle="#ffc440"; ctx.font="bold 33px serif"; ctx.textAlign="left";
  ctx.fillText("THE GLASS FERRY",22,42);
  ctx.fillStyle="#fff"; ctx.font="bold 27px sans-serif"; ctx.textAlign="right";
  ctx.fillText("BANK $260 · CARRY $520 = LOSE ALL",1002,42);
  meter(ctx,"SEEN",g.state.seen,86); meter(ctx,"ALARM",g.state.alarm,124);
  ctx.fillStyle="#18202c"; ctx.strokeStyle="#ffc440"; ctx.lineWidth=4;
  ctx.beginPath(); ctx.roundRect(686,462,320,76,14); ctx.fill(); ctx.stroke();
  ctx.fillStyle="#ffc440"; ctx.font="bold 29px sans-serif"; ctx.textAlign="center";
  ctx.fillText("288 CROSSINGS",846,496);
  ctx.fillStyle="#fff"; ctx.font="bold 17px sans-serif";
  ctx.fillText("1,152 WATCHERS · 864 MEDALS",846,526);
  ctx.fillStyle="#fff8e4"; ctx.fillRect(0,560,1024,80);
  ctx.fillStyle="#18202c"; ctx.font="bold 20px sans-serif"; ctx.textAlign="left";
  ctx.fillText("1 DECOY LANTERN -$35   2 FREEZE IN FOG   3 DASH EV -$338   4 CARRY $520",24,606);
  if(g.banner) sign(ctx,512,110,g.banner,"#d63031",28);
}
function meter(ctx,label,v,y){
  ctx.fillStyle="rgba(16,26,40,.92)"; ctx.beginPath(); ctx.roundRect(18,y-8,354,40,10); ctx.fill();
  ctx.fillStyle="#fff"; ctx.font="bold 24px sans-serif"; ctx.textAlign="left";
  ctx.fillText(label,34,y+20);
  ctx.fillStyle="#465468"; ctx.fillRect(128,y,172,24);
  ctx.fillStyle=v>60?"#d63031":"#ffc440"; ctx.fillRect(128,y,172*v/100,24);
  ctx.fillStyle="#fff"; ctx.fillText(Math.round(v)+"%",308,y+20);
}
