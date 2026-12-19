const Button = {}


Button.loader = function(el,action){
  Button.loading(el)
  if(action){
    action.then(e=>{
      Button.success(el)
    })
  }
}

Button.loading = function(button){
  if(button._innerHTML==null) button._innerHTML = button.innerHTML
  button.classList.add("loading")
}

Button.loaded = function(button){
  if(button._innerHTML==null) button.innerHTML = button._innerHTML
  button.classList.remove("loading")
}

Button.success = function(el){
  if(!el._innerHTML) el._innerHTML = el.innerHTML;
  el.style.width = el.offsetWidth + "px";
  el.style.height = el.offsetHeight + "px";
  el._textAlign = el.style.textAlign
  el.style.textAlign = "center"
  el.innerHTML = "✔"
  el.classList.remove("loading")
  setTimeout(e=>{
    el.innerHTML = el._innerHTML
    el.style.width = null;
    el.style.height = null;
    el.style.textAlign = el._textAlign
  },1000)
}

Button.error = function(el){
  if(!el._innerHTML) el._innerHTML = el.innerHTML;
  el.style.width = el.offsetWidth + "px";
  el.style.height = el.offsetHeight + "px";
  el._textAlign = el.style.textAlign
  el.style.textAlign = "center"
  el.innerHTML = "✕"
  el.classList.remove("loading")
  setTimeout(e=>{
    el.innerHTML = el._innerHTML
    el.style.width = null;
    el.style.height = null;
    el.style.textAlign = el._textAlign
  },1000)
}