const ContextMenu = {}
ContextMenu["#Refresh"] = function(){
  Object.keys($Rendex).filter(e=>e.startsWith("ContextMenu")).map(e=>{
    let key = e.replace("ContextMenu","")
    ContextMenu[key] = document.createElement("div")
    ContextMenu[key].innerHTML = $Rendex[e]()
    window[e] = ContextMenu[key]
    ContextMenu[key].style.display="none"
    document.body.appendChild(ContextMenu[key])
  })
}
documenter.on("ready",function(){
  ContextMenu["#Refresh"]()
})