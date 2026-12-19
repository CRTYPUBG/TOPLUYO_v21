documenter.when("[countdown-second]",function(el){
  if(el["countdown-second"] == true) return
  el["countdown-second"] = true
  let value = parseInt(el.getAttribute("countdown-second"))
  el.innerHTML = value
  let interval = setInterval(()=>{
    if(value==0){
      if(el.getAttribute("on-countdown-second")){
        eval(el.getAttribute("on-countdown-second"))
      }
      return clearInterval(interval);
    }
    value--;
    el.innerHTML = value
  },1000)
})