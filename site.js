const dialog = document.querySelector("dialog");
const search = dialog.querySelector("input");
function openSearch() {
  dialog.showModal();
  search.focus();
}
document.querySelector(".search").onclick = openSearch;
document.querySelector("#close").onclick = () => dialog.close();
document.addEventListener("keydown", event => {
  if (event.target.matches("input,textarea,select,[contenteditable]")) return;
  if (event.key === "/" && !dialog.open && !event.ctrlKey && !event.metaKey) {
    event.preventDefault();
    openSearch();
  }
});
search.oninput = () => {
  const term = search.value.trim().toLowerCase();
  let matches = 0;
  for (const link of dialog.querySelectorAll("a")) {
    link.hidden = !(link.textContent + link.dataset.text).toLowerCase().includes(term);
    if (!link.hidden) matches++;
  }
  document.querySelector("#empty").hidden = matches > 0;
};
for (const art of document.querySelectorAll(".art")) {
  const count = art.matches(".fish") ? 9 : art.matches(".dive") ? 4 : 59;
  for (let i = 0; i < count; i++) {
    const line = document.createElement("i");
    if (art.matches(".fish")) line.style.setProperty("--y", (i-4)*7+"px");
    if (art.matches(".dive")) {
      line.style.width = [32,23,7,4][i]+"%";
      line.style.left = [43,61,72,28][i]+"%";
      line.style.top = [50,52,23,78][i]+"%";
    }
    if (art.matches(".beat")) {
      line.style.left = 17+i*1.14+"%";
      line.style.height = 3+Math.sin(i/58*Math.PI)**2*(14+54*Math.sin(i*1.47)**4)+"%";
    }
    art.append(line);
  }
}

function world(canvas) {
  const ctx = canvas.getContext("2d");
  const demo = canvas.parentElement.matches(".demo");
  const button = document.querySelector(".motion");
  const tau = Math.PI*2;
  let width, height, radius, cx, cy;
  let offsetX = 0, offsetY = 0, phase = 0;
  let running = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let visible = true, frame, previous = 0;
  canvas.removeAttribute("aria-hidden");
  canvas.setAttribute("aria-label","世界泡。可拖曳或使用方向鍵移動，雙擊復位。");
  canvas.tabIndex = 0;
  function orb(x,y,r,angle) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    const glass = ctx.createRadialGradient(0,0,0,0,0,r);
    glass.addColorStop(0,"#15183420");
    glass.addColorStop(.74,"#5e6af624");
    glass.addColorStop(.94,"#9890ff50");
    glass.addColorStop(.99,"#d5d0ff94");
    glass.addColorStop(1,"#878cff60");
    ctx.fillStyle=glass;
    ctx.beginPath();
    ctx.arc(0,0,r,0,tau);
    ctx.fill();
    ctx.clip();
    const shine=ctx.createLinearGradient(-r,-r,r,r);
    shine.addColorStop(0,"#c5f6ff");
    shine.addColorStop(.45,"#9d93ff");
    shine.addColorStop(1,"#ffb4ef");
    ctx.strokeStyle=shine;
    for(let j=0;j<42;j++) {
      const f=j/41;
      ctx.globalAlpha=.13+.25*f;
      ctx.lineWidth=.75;
      ctx.beginPath();
      for(let k=0;k<=110;k++){
        const t=k/110*tau;
        const wave=Math.sin(t*3+phase+f*5)*.07+Math.sin(t*5-phase)*.025;
        const distance=r*(.16+.76*f+wave);
        ctx.lineTo(Math.cos(t)*distance,Math.sin(t)*distance*(.45+.55*f)+r*.18*(1-f));
      }
      ctx.closePath();
      ctx.stroke();
    }
    ctx.globalAlpha=.95;
    ctx.lineWidth=2;
    ctx.beginPath();
    ctx.arc(0,0,r-1,3.45,4.7);
    ctx.stroke();
    ctx.restore();
  }
  function paint() {
    ctx.clearRect(0,0,width,height);
    const x=cx+radius*offsetX, y=cy+radius*offsetY;
    const aura=ctx.createRadialGradient(x,y,0,x,y,radius*2.2);
    aura.addColorStop(0,"#4b408c");
    aura.addColorStop(.52,"#24235491");
    aura.addColorStop(1,"#14112c00");
    ctx.fillStyle=aura;
    ctx.fillRect(0,0,width,height);
    for(let i=1;i<=380;i++){
      const u=((i*139.23)%347)/347;
      const v=((i*i*8.73)%239)/239;
      ctx.fillStyle=i%8?"#c6cfff55":"#f0dcffbb";
      const size=i%8 ? .85 : 1.6;
      ctx.fillRect(u*width,v*height,size,size);
    }
    const smallX=cx-radius*.96, smallY=cy+radius*.46;
    orb(x,y,radius,-.45);
    orb(cx+radius*1.08,cy-radius*.83,radius*.16,.1);
    const lines=ctx.createLinearGradient(0,0,width,0);
    lines.addColorStop(0,"#7969ff00");
    lines.addColorStop(demo || width<761 ? .12:.37,"#a87dff30");
    lines.addColorStop(.63,"#d5c4ff");
    lines.addColorStop(1,"#84bdff88");
    ctx.strokeStyle=lines;
    ctx.lineWidth=.8;
    for(let i=0;i<44;i++){
      ctx.globalAlpha=.22+.26*Math.sin(i*.33)**2;
      ctx.beginPath();
      for(let pos=0;pos<=width+4;pos+=4){
        const u=(pos-x)/radius;
        const f=i/43;
        const ripple=Math.sin(u*3-phase+f*2.1)*.21+Math.sin(u*1.67+phase*.5-f*4)*.16;
        ctx.lineTo(pos,y+radius*(ripple+f*.45-.045-u*.15));
      }
      ctx.stroke();
    }
    ctx.globalAlpha=1;
    orb(smallX,smallY,radius*.34,.4);
    for(let i=0;i<14;i++){
      ctx.beginPath();
      ctx.strokeStyle="rgba(146,218,255,"+(.4-i*.024)+")";
      const spread=((i+phase*1.8)%14)/14;
      ctx.ellipse(smallX,smallY,radius*(.34+spread*1.5),radius*(.34+spread*.25),-.21,0,tau);
      ctx.stroke();
    }
    for(let i=0;i<2;i++){
      ctx.beginPath();
      ctx.strokeStyle="#bbb8ff55";
      ctx.ellipse(cx,cy,radius*(1.68+i*.19),radius*.44,-.45+i*.08,0,tau);
      ctx.stroke();
    }
  }
  function tick(now) {
    if(now-previous>40){
      phase+=Math.min(70,now-previous)*.00055;
      previous=now;
      paint();
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);
    button.textContent=running?"暫停動畫":"播放動畫";
    if (running && visible && !document.hidden) frame=requestAnimationFrame(tick);
  }
  new ResizeObserver(()=>{
    width=canvas.clientWidth;
    height=canvas.clientHeight;
    const scale=Math.min(devicePixelRatio,1.6);
    canvas.width=width*scale;
    canvas.height=height*scale;
    ctx.setTransform(scale,0,0,scale,0,0);
    radius=Math.min(height*.33,width*.215);
    cx=width*(demo || width<761 ? .52:.717);
    cy=height*.49;
    paint();
  }).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
  document.addEventListener("visibilitychange",sync);
  button.onclick=()=>{running=!running;sync()};
  function move(x,y){
    offsetX=Math.max(-1,Math.min(.48,x));
    offsetY=Math.max(-.42,Math.min(.42,y));
    paint();
  }
  canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId);
  canvas.onpointermove=e=>{
    if(canvas.hasPointerCapture(e.pointerId)) move((e.offsetX-cx)/radius,(e.offsetY-cy)/radius);
  };
  canvas.ondblclick=()=>move(0,0);
  canvas.onkeydown=e=>{
    const direction={ArrowLeft:[-.1,0],ArrowRight:[.1,0],ArrowUp:[0,-.1],ArrowDown:[0,.1],Home:[-offsetX,-offsetY]}[e.key];
    if(direction){e.preventDefault();move(offsetX+direction[0],offsetY+direction[1])}
  };
  sync();
}
const canvas=document.querySelector("canvas");
if(canvas) world(canvas);

function metronome(play){
  const lights=[...document.querySelectorAll(".lights i")];
  const choices=document.querySelectorAll(".tempos button");
  let audio, timer, bpm=174, beat=0, playing=false, next=0;
  function stop(){
    playing=false;
    clearTimeout(timer);
    play.textContent="播放節拍";
    lights.forEach(light=>light.classList.remove("on"));
  }
  function pulse(){
    if(!playing)return;
    const time=audio.currentTime;
    const tone=audio.createOscillator();
    const gain=audio.createGain();
    tone.frequency.value=beat?660:990;
    gain.gain.setValueAtTime(.1,time);
    gain.gain.exponentialRampToValueAtTime(.0001,time+.055);
    tone.connect(gain).connect(audio.destination);
    tone.start(time);
    tone.stop(time+.06);
    lights.forEach((light,i)=>light.classList.toggle("on",i===beat));
    beat=(beat+1)%4;
    next+=60000/bpm;
    if(next<performance.now())next=performance.now()+60000/bpm;
    timer=setTimeout(pulse,next-performance.now());
  }
  function restart(){
    clearTimeout(timer);
    beat=0;
    next=performance.now();
    pulse();
  }
  for(const choice of choices)choice.onclick=()=>{
    bpm=Number(choice.textContent);
    choices.forEach(el=>el.setAttribute("aria-pressed",el===choice));
    document.querySelector("output").textContent="每拍 "+(60000/bpm).toFixed(1)+" 毫秒";
    if(playing)restart();
  };
  play.onclick=async()=>{
    if(playing)return stop();
    playing=true;
    try{
      audio??=new AudioContext();
      await audio.resume();
      if(!playing)return;
      play.textContent="停止播放";
      restart();
    }catch{
      stop();
      play.textContent="重試播放";
    }
  };
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()});
  window.addEventListener("pagehide",stop);
}
const play=document.querySelector("#play");
if(play)metronome(play);