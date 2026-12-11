const form=document.querySelector('#writer');
const fields=form.elements;
const notice=document.querySelector('#notice');
const date=new Date();
fields.stamp.value=new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,10);
fields.slug.value='note-'+fields.stamp.value+'-'+crypto.randomUUID().slice(0,6);
function showURL(){
  document.querySelector('#permalink').textContent='https://endercup.github.io/'+fields.slug.value+'/';
}
fields.slug.oninput=showURL;
showURL();
const fileInput=form.querySelector('[type=file]');
fileInput.onchange=async()=>{
  const file=fileInput.files[0];
  if(!file)return;
  if(fields.body.value.trim() && !confirm('以檔案內容取代目前的內文？'))return;
  const text=(await file.text()).replace(/\r\n?/g,'\n');
  if(/^---\s*\n/.test(text)){
    notice.textContent='檔案含有前置資料，請只貼上要公開的正文。';
    return;
  }
  const heading=text.match(/^# +(.+)$/m);
  fields.headline.value=heading?heading[1]:file.name.replace(/\.[^.]+$/,'');
  fields.body.value=heading && heading.index===0 ? text.slice(heading[0].length).trimStart():text;
  notice.textContent='已載入草稿。';
};
form.onsubmit=e=>{
  e.preventDefault();
  const data=Object.fromEntries(new FormData(form));
  const tags=[...new Set(data.tags.split(/[,，、]/).map(t=>t.trim()).filter(Boolean))];
  const body=data.body.trim();
  const slug=data.slug;
  const existing=Array.from(document.querySelectorAll('#results a'),a=>a.pathname);
  if(existing.includes('/'+slug+'/') || ['404','write','map','archive','index','assets','site','garden','writer','style','mark'].includes(slug)){
    notice.textContent='這個網址已使用，請換一個代稱。';
    return;
  }
  if(!tags.length || !body || !data.headline.trim() || !data.category.trim()){
    notice.textContent='請填妥標題、分類、標籤與內文。';
    return;
  }
  if(/\{[%{]/.test(body) || /^---\s*\n/.test(body)){
    notice.textContent='請移除 Liquid 模板語法或檔頭的前置資料，再下載。';
    return;
  }
  const metadata={
    layout:'default',section:'notes',key:slug,permalink:'/'+slug+'/',
    title:data.headline.trim(),stamp:data.stamp,category:data.category.trim(),tags,
    summary:data.summary.trim() || body.replace(/[#*_`>]/g,'').replace(/\s+/g,' ').trim().slice(0,65)
  };
  const yaml=Object.entries(metadata).map(([key,value])=>key+': '+JSON.stringify(value)).join('\n');
  const file=new Blob(['---\n'+yaml+'\n---\n'+body+'\n'],{type:'text/markdown;charset=utf-8'});
  const link=document.createElement('a');
  link.href=URL.createObjectURL(file);
  link.download=slug+'.md';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  notice.textContent='已產生 '+link.download+'，提交至 GitHub 後才會公開。';
};
for(const topic of document.querySelectorAll('#results [data-text]')){
  const tags=JSON.parse(topic.dataset.topics || '[]') || [];
  for(const tag of tags) {
    const suggestions=document.querySelector('#suggestions');
    if(Array.from(suggestions.children).some(el=>el.textContent===tag))continue;
    const option=document.createElement('button');
    option.type='button';
    option.textContent=tag;
    option.onclick=()=>{
      const selected=new Set(fields.tags.value.split(/[,，、]/).map(t=>t.trim()).filter(Boolean));
      if(selected.has(tag)) selected.delete(tag);
      else selected.add(tag);
      fields.tags.value=[...selected].join('、');
      fields.tags.dispatchEvent(new Event('input'));
    };
    suggestions.append(option);
  }
}
fields.tags.oninput=()=>{
  const selected=fields.tags.value.split(/[,，、]/).map(t=>t.trim());
  for(const button of document.querySelectorAll('#suggestions button')){
    button.setAttribute('aria-pressed',selected.includes(button.textContent));
  }
};
