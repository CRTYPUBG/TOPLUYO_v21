function ToggleNext(el){
  el.parent.classList.toggle("toggle-next");
  el.setAttribute("aria-expanded", el.parent.classList.contains("toggle-next") ? "true" : "false");
}
documenter.on("click","[toggle-next-button]",function(){
  ToggleNext(this)
})
documenter.on("keydown","[toggle-next-button]",function(e){
  if(e.key === "Enter" || e.key === " "){
    e.preventDefault();
    ToggleNext(this)
  }
})
documenter.when("[toggle-next-button]",function(){
  this.setAttribute("role","button");
  if(!this.hasAttribute("tabindex")) this.setAttribute("tabindex","0");
  this.setAttribute("aria-expanded", this.parent.classList.contains("toggle-next") ? "true" : "false");
})
