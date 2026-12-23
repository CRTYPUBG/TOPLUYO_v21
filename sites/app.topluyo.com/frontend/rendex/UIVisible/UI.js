documenter.on("ready",function(){
  if(window.innerWidth>=1024){
    document.body.classList.add("open-left-menu")
  }
  if(window.innerWidth>=1280){
    document.body.classList.add("open-right-menu")
  }
})