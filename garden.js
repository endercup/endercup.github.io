const one = selector => document.querySelector(selector);
function remember(key, value) {
  try { localStorage.setItem(key, value); } catch {}
}
function recall(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function theme(name) {
  document.documentElement.dataset.theme = name;
  one('#theme').textContent = name === 'light' ? '☾' : '☼';
  one('meta[name="theme-color"]').content = name === 'light' ? '#f6f6fc' : '#090a17';
}
theme(recall('theme') || 'dark');
one('#theme').onclick = () => {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  theme(next);
  remember('theme', next);
};

function reading(article) {
  const key = 'position:' + location.pathname;
  const previous = Number(recall(key));
  let size = Number(recall('size')) || 18;
  let spacious = recall('spacing') === 'yes';
  function apply() {
    article.style.fontSize = size / 16 + 'rem';
    article.style.lineHeight = spacious ? '2.45' : '2';
    one('#spacing').textContent = spacious ? '標準行距' : '加大行距';
    one('#smaller').disabled = size <= 14;
    one('#larger').disabled = size >= 28;
    remember('size',size);
    remember('spacing',spacious ? 'yes' : 'no');
  }
  one('#smaller').onclick = () => { size -= 2; apply(); };
  one('#larger').onclick = () => { size += 2; apply(); };
  one('#spacing').onclick = () => { spacious = !spacious; apply(); };
  apply();
  const length = article.textContent.replace(/\s/g,'').length;
  one('#minutes').textContent = '約 ' + Math.max(1,Math.ceil(length/350)) + ' 分鐘';
  const end = () => Math.max(1,article.getBoundingClientRect().top + scrollY + article.offsetHeight - innerHeight + 64);
  const resume = one('#resume');
  resume.hidden = !(previous > .04 && previous < .99);
  resume.onclick = () => {
    scrollTo(0,previous*end());
    resume.hidden = true;
  };
  function update() {
    const fraction = Math.max(0,Math.min(1,scrollY/end()));
    one('#progress').style.width = (fraction*100)+'%';
    if (scrollY>0) resume.hidden = true;
  }
  addEventListener('scroll',update,{passive:true});
  addEventListener('resize',update);
  addEventListener('pagehide',()=> {
    if(resume.hidden) remember(key,Math.min(1,scrollY/end()));
  });
  update();
}
if(one('.prose')) reading(one('.prose'));

const articles = Array.from(document.querySelectorAll('[data-tags]'));
const labels = new Map();
for(const article of articles){
  for(const tag of JSON.parse(article.dataset.tags) || []) {
    if(!labels.has(tag)) labels.set(tag,[]);
    labels.get(tag).push(article);
  }
}
function archive(filters) {
  const options = new Map();
  function select(tag) {
    if(!labels.has(tag)) tag=null;
    for(const [key,button] of options) button.setAttribute('aria-pressed',key===tag);
    for(const article of articles) article.hidden = !!tag && !labels.get(tag).includes(article);
  }
  for(const tag of [null,...labels.keys()]){
    const button = document.createElement('button');
    button.textContent = tag || '全部';
    options.set(tag,button);
    button.onclick = () => {
      const url = new URL(location.href);
      if(tag) url.searchParams.set('tag',tag);
      else url.searchParams.delete('tag');
      history.pushState(null,'',url);
      select(tag);
    };
    filters.append(button);
  }
  const restore = () => select(new URLSearchParams(location.search).get('tag'));
  addEventListener('popstate', restore);
  restore();
}
if(one('.filters')) archive(one('.filters'));

function network(view){
  const space = one('.space');
  const svg = space.querySelector('svg');
  const points = new Map();
  const edges = [];
  const topics = [];
  for(const [tag,links] of labels){
    const node = document.createElement('a');
    node.className = 'topic';
    node.href = '/archive/?tag=' + encodeURIComponent(tag);
    node.textContent = tag;
    space.append(node);
    topics.push(node);
    for(const link of links){
      const line=document.createElementNS('http://www.w3.org/2000/svg','line');
      svg.append(line);
      edges.push({line,node,link});
    }
  }
  function highlight(node) {
    const neighbors = new Set([node]);
    for(const edge of edges) {
      const connected = edge.node===node || edge.link===node;
      edge.line.classList.toggle('connected',connected);
      if(connected){
        neighbors.add(edge.node);
        neighbors.add(edge.link);
      }
    }
    space.classList.toggle('highlight',!!node);
    for(const point of points.keys()) point.classList.toggle('neighbor',neighbors.has(point));
  }
  for(const node of [...topics,...articles]) {
    node.onpointerenter=()=>highlight(node);
    node.onpointerleave=()=>highlight(null);
    node.onfocus=()=>highlight(node);
    node.onblur=()=>highlight(null);
  }
  let scale, x, y;
  function render(){
    space.style.transform = 'translate('+x+'px,'+y+'px) scale('+scale+')';
    for(const [node,p] of points){
      node.style.left = p.x+'px';
      node.style.top = p.y+'px';
    }
    for(const {line,node,link} of edges){
      const a=points.get(node), b=points.get(link);
      for(const [key,value] of Object.entries({x1:a.x,y1:a.y,x2:b.x,y2:b.y})) line.setAttribute(key,value);
    }
  }
  function reset(){
    const mobile = view.clientWidth < 650;
    const width = mobile ? 410 : 940;
    const height = mobile ? 670 : 510;
    scale = Math.min(1,view.clientWidth/width,view.clientHeight/height);
    x = view.clientWidth/2;
    y = view.clientHeight/2;
    const ring = (items,rx,ry,rotation) => items.forEach((el,i)=>{
      const a = i*2*Math.PI/items.length+rotation;
      points.set(el,{x:rx*Math.cos(a),y:ry*Math.sin(a)});
    });
    const factor = Math.max(1,articles.length/7,topics.length/7);
    if(mobile){
      articles.forEach((el,i)=>points.set(el,{x:0,y:(i-(articles.length-1)/2)*105}));
      topics.forEach((el,i)=>points.set(el,{x:i%2?108:-108,y:(i-(topics.length-1)/2)*105+51}));
    } else {
      ring(articles,335*factor,224*factor,-Math.PI/2);
      // Put topics near the articles that mention them.
      function angle(node) {
        const group=labels.get(node.textContent);
        const sum=group.reduce((total,item)=>{
          const p=points.get(item);
          return [total[0]+p.x/335,total[1]+p.y/224];
        },[0,0]);
        return Math.atan2(sum[1],sum[0]);
      }
      const sorted=[...topics].sort((a,b)=>angle(a)-angle(b));
      const step=2*Math.PI/sorted.length;
      const offsets=sorted.map((node,i)=>angle(node)-i*step);
      const rotation=Math.atan2(offsets.reduce((s,a)=>s+Math.sin(a),0),offsets.reduce((s,a)=>s+Math.cos(a),0));
      ring(sorted,158*factor,101*factor,rotation);
    }
    render();
  }
  const [minus,plus,home] = document.querySelectorAll('.zoom button');
  function zoom(multiplier){
    const next=Math.max(.35,Math.min(2.2,scale*multiplier));
    x=view.clientWidth/2+(x-view.clientWidth/2)*next/scale;
    y=view.clientHeight/2+(y-view.clientHeight/2)*next/scale;
    scale=next;
    render();
  }
  minus.onclick=()=>zoom(.8);
  plus.onclick=()=>zoom(1.25);
  home.onclick=()=>{highlight(null);reset()};
  let drag, moved=false;
  view.ondragstart=()=>false;
  view.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0)return;
    const node=e.target.closest('a');
    const p=points.get(node) || {x,y};
    drag={node,px:e.clientX,py:e.clientY,x:p.x,y:p.y};
    moved=false;
  };
  view.onpointermove=e=>{
    if(!drag || !e.isPrimary)return;
    const dx=e.clientX-drag.px, dy=e.clientY-drag.py;
    if(!moved && Math.hypot(dx,dy)<5)return;
    moved=true;
    view.setPointerCapture(e.pointerId);
    if(drag.node) points.set(drag.node,{x:drag.x+dx/scale,y:drag.y+dy/scale});
    else { x=drag.x+dx; y=drag.y+dy; }
    render();
  };
  view.onpointerup=view.onpointercancel=()=>{drag=null;if(moved)highlight(null)};
  view.addEventListener('click',e=>{if(moved && e.detail) e.preventDefault()},true);
  view.addEventListener('focusin',e=>{
    if(!points.has(e.target) || drag)return;
    const point=points.get(e.target);
    const px=x+point.x*scale,py=y+point.y*scale;
    if(px<100 || px>view.clientWidth-100 || py<30 || py>view.clientHeight-30){
      x=view.clientWidth/2-point.x*scale;
      y=view.clientHeight/2-point.y*scale;
      render();
    }
  });
  new ResizeObserver(reset).observe(view);
  reset();
}
if(one('.viewport'))network(one('.viewport'));
