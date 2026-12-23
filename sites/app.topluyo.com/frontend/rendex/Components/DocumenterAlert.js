documenter.alert = function(text, options){
  options = options || {}
  let div = documenter.alert.element
  if(!div) div = documenter.alert.element = documenter.render("<div documenter-alert flex-x gap center role='status'></div>")
  div.remove()

  div.textContent = ""
  if(options.icon){
    let svg = document.createElementNS("http://www.w3.org/2000/svg","svg")
    svg.setAttribute("class","em-icon " + (options.iconClass || ""))
    svg.setAttribute("aria-hidden","true")
    let use = document.createElementNS("http://www.w3.org/2000/svg","use")
    use.setAttribute("href","/icons/ui/sprite.svg#i-" + options.icon)
    svg.appendChild(use)
    div.appendChild(svg)
  }
  let span = document.createElement("span")
  span.textContent = String(text == null ? "" : text)
  div.appendChild(span)

  div.style.opacity = 1
  if(documenter.alert.timeout){ clearTimeout(documenter.alert.timeout) }
  documenter.alert.timeout = setTimeout(e=>{
    documenter.alert.timeout = setTimeout(e=>div.remove(),1000)
    div.style.opacity = "0";
  },6000)
  document.body.appendChild(div)
  return div;
}

documenter.alert.success = function(text){
  documenter.alert(text, {icon:"circle-check", iconClass:"em-icon--success"})
}

documenter.alert.error = function(text){
  documenter.alert(text, {icon:"circle-x", iconClass:"em-icon--danger"})
}

documenter.alert.status = function(data){
  if(data.status=="success"){
    let message = data.message ? Lang(data.message) : Lang('success')
    documenter.alert.success(message)
  }else{
    let message = data.message ? Lang(data.message) : Lang('error')
    documenter.alert.error(message)
  }
}
