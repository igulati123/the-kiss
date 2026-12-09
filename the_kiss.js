"use strict";

const stageNames = ["gold", "meadow", "aura", "robe", "dress", "lovers", "vines"];
const starts = [0.45, 3.0, 5.95, 8.45, 11.45, 13.95, 16.95, 21.8];
const duration = 23.93;
const notes = [
  "lay the gold ground in flakes of light",
  "scatter flowers across the green hillside",
  "trace the gold silhouette around the lovers",
  "black and silver tiles inside the robe",
  "bright rings and rosettes on her dress",
  "her face, his curls, her copper hair",
  "golden strands slip from her feet down the cliff of flowers"
];
const lineNumbers = [102, 111, 123, 133, 148, 175, 187];
const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d", {alpha:false});
const audio = document.querySelector("audio");
const statusText = document.querySelector("#status");
const progressBars = document.querySelector("i");
const timeLabel = document.querySelector("time");
const counts = document.querySelector("#counts");
const code = document.querySelector("pre");
const fieldWidth = 288, fieldHeight = 299;
const layers = [];
let elapsed = 0, previousTime = 0, playing = true, audible = false, ready = false;
let previousListing = "";

function surface(width, height) {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  return c.getContext("2d");
}
const field = surface(fieldWidth, fieldHeight);
const paint = surface(canvas.width, canvas.height);
const alpha = field.createImageData(fieldWidth, fieldHeight);
alpha.data.fill(255);

async function picture(path) {
  const img = new Image();
  img.src = path;
  await img.decode();
  return img;
}
async function loadLayer(name, index) {
  const [pictureData, onset] = await Promise.all([
    picture("assets/layer-" + (index + 1) + ".webp"),
    picture("assets/onset-" + (index + 1) + ".png")
  ]);
  const sample = surface(fieldWidth, fieldHeight);
  sample.drawImage(onset, 0, 0, fieldWidth, fieldHeight);
  const pixels = sample.getImageData(0, 0, fieldWidth, fieldHeight).data;
  const times = new Float32Array(fieldWidth * fieldHeight);
  for (let i = 0; i < times.length; i++) {
    const x = i % fieldWidth, y = Math.floor(i / fieldWidth);
    const scatter = Math.sin(x * 91.7 + y * 17.1) * 43758.54;
    times[i] = 0.67 * pixels[4*i]/255 + 0.18 * y/fieldHeight + 0.07 * x/fieldWidth + 0.035 * (scatter - Math.floor(scatter));
  }
  return {name, image:pictureData, times};
}
function reveal(layer, fraction) {
  for (let i = 0; i < layer.times.length; i++) {
    const edge = Math.max(0, Math.min(1, (fraction - layer.times[i]) / 0.06));
    alpha.data[4*i+3] = Math.round(255 * edge * edge * (3 - 2 * edge));
  }
  field.putImageData(alpha,0,0);
  paint.globalCompositeOperation = "source-over";
  paint.clearRect(0,0,canvas.width,canvas.height);
  paint.drawImage(layer.image,0,0);
  paint.globalCompositeOperation = "destination-in";
  paint.drawImage(field.canvas,0,0,canvas.width,canvas.height);
  ctx.drawImage(paint.canvas,0,0);
}
function updateListing(index, fraction) {
  const name = stageNames[index];
  const lines = [
    "<b>function</b> <strong>"+name+"</strong>(t){",
    "  <s>// "+notes[index]+"</s>",
    "  <b>const</b> layer = layers["+index+"];",
    "  <b>const</b> start = starts["+index+"];",
    "  <b>const</b> end = starts["+(index+1)+"];",
    "  <b>const</b> p = (t - start) / (end - start);",
    "  <strong>reveal</strong>(layer, Math.min(1, p));",
    "}"
  ];
  const count = Math.min(lines.length, 1 + Math.floor(fraction * 12));
  const key = index + "/" + count;
  if (previousListing === key) return;
  previousListing = key;
  code.innerHTML = lines.slice(0,count).map((line,i)=>"<small>"+(lineNumbers[index]+i)+"</small>"+line).join("\n")+"<u>▌</u>";
}
function render(t) {
  let index = stageNames.length-1;
  while (index >= 0 && t < starts[index]) index--;
  const p = index < 0 ? 0 : Math.min(1,(t-starts[index])/(starts[index+1]-starts[index]));
  ctx.fillStyle="#0c0703";
  ctx.fillRect(0,0,canvas.width,canvas.height);
  if(index>0) ctx.drawImage(layers[index-1].image,0,0);
  if(index>=0) {
    if(p>=1) ctx.drawImage(layers[index].image,0,0);
    else reveal(layers[index],p);
    updateListing(index,p);
  } else {code.textContent=""; previousListing="";}
  shimmer(t,index,p);
  document.querySelector("#command").textContent="node the_kiss.js".slice(0,Math.floor(t*24));
  timeLabel.textContent="t "+t.toFixed(2).padStart(5,"0")+"s";
  const counter = (start,end,max) => String(Math.round(max*Math.min(1,Math.max(0,(t-start)/(end-start))))).padStart(2,"0");
  counts.textContent = t>=21.8 ? '> "the kiss", gustav klimt, 1908' :
    "blocks "+counter(8.45,11.45,31)+"/31  rings "+counter(11.45,13.95,51)+"/51  strokes "+counter(.45,6,7560).padStart(4,"0");
  counts.classList.toggle("finished",t>=21.8);
  document.querySelector("label").textContent=index<0?"":"step "+(index+1)+"/7  "+stageNames[index]+"()";
  [...progressBars.children].forEach((bar,i)=>bar.className=i===index?"current":i<index?"on":"");
}
function syncAudio() {
  if(!ready || !playing || !audible){audio.pause();return;}
  audio.currentTime=elapsed;
  audio.play().catch(()=>{audible=false;document.querySelector("#sound").textContent="Sound off";});
}
function toggle() {
  playing=!playing;
  previousTime=0;
  document.querySelector("#play").textContent=playing?"Pause":"Play";
  syncAudio();
}
function restart() {
  elapsed=0;previousTime=0;
  if(!playing) toggle(); else syncAudio();
  if(ready) render(0);
}
function tick(now) {
  if(playing){
    if(previousTime) elapsed+=(now-previousTime)/1000;
    if(elapsed>=duration){elapsed%=duration;syncAudio();}
    render(elapsed);
  }
  previousTime=now;
  requestAnimationFrame(tick);
}
document.querySelector("#play").onclick=toggle;
document.querySelector("#restart").onclick=restart;
document.querySelector("#sound").onclick=()=>{
  audible=!audible;document.querySelector("#sound").textContent=audible?"Sound on":"Sound off";syncAudio();
};
document.querySelector("main").onkeydown=e=>{
  if(e.target.tagName==="BUTTON") return;
  if(e.code==="Space"){e.preventDefault();toggle();}
  if(e.key.toLowerCase()==="r") restart();
};
for(const name of stageNames) progressBars.append(document.createElement("em"));
Promise.all([Promise.all(stageNames.map(loadLayer)),picture("assets/painting.jpg")]).then(([loaded,reference])=>{
  const sample=surface(553,553);
  sample.drawImage(reference,0,0,553,553);
  const portrait=sample.getImageData(0,0,553,553).data;
  layers.push(...loaded.map((layer,index)=>addPixelDetail(layer,index,portrait)));ready=true;statusText.hidden=true;render(0);syncAudio();requestAnimationFrame(tick);
}).catch(()=>{statusText.textContent="Artwork could not load. Serve the complete project folder and reload.";});
