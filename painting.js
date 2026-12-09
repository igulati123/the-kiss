// All dimensions are in the original 576-pixel drawing space.
function noise(x,y) {
  const s = Math.sin(x*127.1 + y*311.7)*43758.5453;
  return s-Math.floor(s);
}

function addPixelDetail(layer, stage, portrait) {
  const sheet=surface(canvas.width,canvas.height);
  sheet.drawImage(layer.image,0,0);
  const w=canvas.width, h=canvas.height;
  const colors=sheet.getImageData(0,0,w,h).data;
  // Each 3-by-3 tile can carry a lit pixel and a neighboring shadow.
  // Read the coarse glyph colors first so the new marks stay registered to them.
  for(let y=1;y<h-2;y+=3){
    for(let x=1;x<w-2;x+=3){
      const i=4*(y*w+x);
      const r=colors[i],g=colors[i+1],b=colors[i+2];
      const n=noise(x,y);
      const flower=y>375 && (g>r*1.08 || b>r*1.05);
      const fabric=stage>=2 && x>=153 && x<456 && y<488 &&
        ((r>100 && g>74 && b<g*.82) || (stage>=4 && b>70));
      if(!flower && !fabric && n>.28) continue;
      if(r+g+b<45) continue;
      const boost=flower?1.48:fabric?1.32:1.18;
      sheet.fillStyle='rgb('+[r,g,b].map(ch=>Math.min(255,Math.round(ch*boost+12))).join(',')+')';
      sheet.fillRect(x+(n>.52?1:0),y,1,flower && n>.75?2:1);
      sheet.fillStyle='rgba(31,15,4,'+(fabric?'.28':'.18')+')';
      sheet.fillRect(x,y+1,1,1);
    }
  }
  if(stage>=5) drawPortraitTiles(sheet,portrait);
  return {...layer,image:sheet.canvas};
}

function drawPortraitTiles(sheet,portrait) {
  // Register the two heads and the lower hand to the clip's figure positions.
  // Discrete three-pixel stitches leave gaps for the larger terminal characters.
  const patches=[
    {source:[251,4,92,69], target:[257,0,99,68], softness:.18},
    {source:[285,49,76,90],target:[291,49,89,96], softness:.14},
    {source:[256,137,44,79],target:[266,146,38,80], softness:.22}
  ];
  for(const {source:[sx,sy,sw,sh],target:[dx,dy,dw,dh],softness} of patches){
    for(let y=0;y<dh;y+=3){
      for(let x=0;x<dw;x+=3){
        const u=(x+.5)/dw,v=(y+.5)/dh;
        const radius=(2*u-1)**2+(2*v-1)**2;
        if(radius>=1) continue;
        const fade=Math.min(1,(1-radius)/softness);
        const i=4*(Math.floor(sy+v*sh)*553+Math.floor(sx+u*sw));
        const ink=[0,1,2].map(c=>Math.min(255,Math.max(0,Math.round((portrait[i+c]-55)*1.12/16)*16+44)));
        sheet.fillStyle='rgba('+ink.join(',')+','+(.91*fade)+')';
        sheet.fillRect(dx+x,dy+y,2,2);
        if(noise(x,y)>.63) sheet.fillRect(dx+x+2,dy+y+1,1,1);
      }
    }
  }
}

function shimmer(t,stage,p){
  if(stage<0)return;
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  // Glints have different periods and phases, so the finished frame stays alive.
  for(let i=0;i<110;i++){
    const x=Math.floor(noise(i,2)*canvas.width),y=Math.floor(noise(i,3)*canvas.height);
    const phase=t*(.65+noise(i,4)*1.25)+noise(i,5)*12;
    const pulse=Math.max(0,Math.sin(phase))**12;
    const a=pulse*(stage===0?p:1)*.52;
    if(a<.025)continue;
    ctx.fillStyle='rgba(255,225,145,'+a+')';
    ctx.fillRect(x,y,2,2);
    if(pulse>.83){ctx.fillRect(x-2,y,6,1);ctx.fillRect(x,y-2,1,6);}
  }
  ctx.restore();
}
