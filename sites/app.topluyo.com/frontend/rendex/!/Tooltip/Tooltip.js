function Tooltip(text,element){
  const t=document.createElement('div');
  t.setAttribute("tooltip-ui-up","tooltip-ui-up");
  t.textContent=text;
  
  const r=element.getBoundingClientRect();
  t.style.left=`${r.left+(r.width-t.offsetWidth)/2}px`;
  t.style.transform="translate(-50%)";
  t.style.top=`${r.bottom+window.scrollY+5}px`;
  document.body.appendChild(t);
  setTimeout(()=>{t.remove();},2000);

}