(function(){
  return
  let started = false
  let clone = null
  let user = null
  let x=null,y=null 
  documenter.on("pointerdown","[view=members] [user]",function(e){
    x = e.pageX
    y = e.pageY
    user = this
    console.log(x,y,user)
  })

  documenter.on("pointermove",function(e){
    if(e.buttons>0){
      if( user && started==false && Math.abs(e.pageX-x) + Math.abs(e.pageY-y)>10){
        started = true
        console.log("user moving")
        clone = user.cloneNode(true)
        clone.style.position="fixed"
        clone.style.zIndex=9999
        clone.style.transform="translate(-50% , -50%)"
        document.body.append(clone)
      }
      if(started){
        clone.style.left = e.pageX + "px"
        clone.style.top  = e.pageY + "px"
      }
    }
  })
})();
