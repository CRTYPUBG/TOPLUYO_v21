documenter.on("click","[tab-menu]",function(){
  $$("[tab-menu]", this.parent.parent).map(e=>{
    if(this.index==e.index) e.classList.add("active"); else e.classList.remove("active");
  })
  $$("[tab-area]", this.parent.parent).map(e=>{
    e.style.display = this.index==e.index ? "block" : "none";
  })
  this.parent.parent.setAttribute("tab-panel-position","right")
  $("[tab-title]",this.parent.parent).innerHTML = "<button type='button' class='em-icon-btn' aria-label='Geri' tab-back><svg class='em-icon' aria-hidden='true'><use href='/icons/ui/sprite.svg#i-arrow-left'/></svg></button> " + this.innerHTML
})
documenter.on("click","[tab-title] [tab-back]",function(){
  this.parent.parent.setAttribute("tab-panel-position","left")
})

documenter.when("[tab-panel]",function(el){
  $("[tab-area]",el).style.display="block"
})