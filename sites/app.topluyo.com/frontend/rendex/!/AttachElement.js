function AttachElement(element,parent) {
  if(!parent){
    parent = $(element.attr("attach-target")) || element.attachTarget;
  }
  if(!parent) return
  element.attachTarget = parent

  element.attachTarget.ontransitionend = (event) => { 
    AttachElement.update();
  }

  
  const parentRect = parent.getBoundingClientRect();
  element.style.transition = "all .2s"
  element.style.position = "fixed";
  element.style.left = `${parentRect.left}px`;
  element.style.top = `${parentRect.top}px`;
  element.style.width = `${parentRect.width}px`;
  element.style.height = `${parentRect.height}px`;
  element.style.zIndex = 1;
  element.style.opacity = getComputedStyle(element.attachTarget).opacity

  AttachElement.list.add(element)
}
AttachElement.list = new Set();

AttachElement.update = function(){
  AttachElement.list.forEach(e=>{
    if(e.parent==null){
      AttachElement.list.delete(e)
    }else{
      AttachElement(e)
    }
  })
}

window.addEventListener("resize",function(){
  AttachElement.update()
})



AttachElement.AddApp = function(el){
  if(el.moved) return
  el.moved = true;
  if(el.attr("page")=="meet"){
    if( $$("[page=meet]").filter(e=>e.attr("channel-id")==el.attr("channel-id")).length == 2){
      el.remove()
      el = $$("[page=meet]").find(e=>e.attr("channel-id")==el.attr("channel-id"))
      document.body.classList.remove("mobile-attach")
      return AttachElement(el,$(".content"))
    } 
    $$("[page=meet]").map(e=>{ 
      if(e!=el) e.remove()
    })
    el.attachTarget = $(".content")
    document.body.append(el)
    document.body.classList.remove("mobile-attach")
    AttachElement(el)
  }else if($("[page=meet]")){
    let meet = $("[page=meet]")
    AttachElement(meet,$(".top-area"))
    document.body.classList.add("mobile-attach")
  }
}


documenter.when("[page]",function(el){
  if(el.attr("page")=="meet") return;
  AttachElement.AddApp(el)
})

