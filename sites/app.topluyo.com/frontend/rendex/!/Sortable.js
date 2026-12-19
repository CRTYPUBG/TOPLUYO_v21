function Sortable(parentSelector,itemSelector,cursorSelector,callback,enabled){
  if(enabled == null) enabled = function(){return true}; 
  let pointerdown = null;
  let pointerdownY  = 0
  let pointerScrollY = 0;
  let pointerItems = []
  let pointerTopy  = 0;
  let pointerHeight = 0;
  let pointerIndex = 0;
  let pointerEvent = null;
  function repos(items) {
    const itemRectangles = items.map(item => ({ item,rect: item.getBoundingClientRect() }));
    itemRectangles.sort((a, b) => a.rect.top - b.rect.top);
    console.log(itemRectangles.map(e=>e.rect.top))
    const parent = items[0].parentElement;
    //const parent = $(parentSelector);
    itemRectangles.forEach(({ item }) => { parent.appendChild(item); });
    return itemRectangles
  }

  documenter.on("pointerdown",cursorSelector,function(e){
    if(enabled(e)==false) return; 
    pointerEvent=e
    pointerdown = documenter.parent(this,itemSelector)
    if(!pointerdown.matches(itemSelector)) pointerdown=this
    pointerdownY = e.clientY
    pointerScrollY = $(parentSelector).scrollTop
    pointerItems = $$( itemSelector )
    
    pointerIndex = pointerItems.indexOf(pointerdown)
    pointerTopy = pointerdown.getBoundingClientRect().top
    pointerHeight = pointerdown.getBoundingClientRect().height
    pointerdown.setAttribute("selected",true)
    pointerdown.style.zIndex=10000

  })

  documenter.on("pointerup",function(e){
    if(pointerdown==null) return

    // hareket mesafesi
    let moveY = Math.abs(e.clientY - pointerdownY)

    // eğer drag sayılmayacak kadar küçükse click tetikle
    if(moveY < 5){
      pointerEvent?.target?.click()
    }

    pointerdown.removeAttribute("selected")
    let positions = repos(pointerItems).map(e=>e.item)
    pointerItems.map(e=>e.style.top=null);
    pointerItems.map(e=>{
      e.style.transform=null
      delete e.transformY
    });
    pointerdown.style.transform = null
    delete pointerdown.transformY
    pointerdown.style.zIndex = null
    pointerdown = null
    callback(positions)
  })

  documenter.on("pointermove,scroll",function(e){
    if(pointerdown==null) return
    const itemRectangles = pointerItems.map(item =>{
      item.rect = item.getBoundingClientRect()
      if(item.transformY) item.rect.top -= item.transformY
      return {item,rect:item.rect}
    });

    pointerdown.transformY = e.clientY - pointerdownY - pointerScrollY + $(parentSelector).scrollTop
    pointerdown.rect   = pointerdown.getBoundingClientRect()
    //pointerdown.rect.y -= pointerdown.transformY

    itemRectangles.sort((a, b) => a.rect.top - b.rect.top);
    window.pointerIndex = pointerIndex
    var BLOCK = 0;
    pointerItems.map((e,i)=>{
      if(e==pointerdown) return
      let top = 0
      if(e.rect.top>pointerdown.rect.top && i < pointerIndex){
        top = +pointerHeight + BLOCK
      }
      if( e.rect.top<pointerdown.rect.top && i > pointerIndex){
        top = -pointerHeight - BLOCK
      }
      e.style.transform = "translateY(" + top + "px)"
      e.transformY = top
    })
    pointerdown.style.transform = "translateY(" + (pointerdown.transformY) + "px)"
  })
}



//Sortable("[sortable]",".role","[sort-icon]",console.log)