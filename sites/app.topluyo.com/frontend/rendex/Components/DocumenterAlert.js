documenter.alert = function(text){
  let div = documenter.alert.element 
  if(!div) div = documenter.alert.element = documenter.render("<div documenter-alert flex-x gap center></div>")
  div.remove()

  div.innerHTML = text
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
  documenter.alert("<div documenter-icon='success' style='color:#2C2'></div>" + text)
}

documenter.alert.error = function(text){
  documenter.alert("<div documenter-icon='close' style='color:#C22'></div>" + text)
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