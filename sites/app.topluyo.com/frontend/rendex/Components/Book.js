Object.defineProperty(PointerEvent.prototype, "elements", {
  get: function () {
    return this.composedPath().filter(el => el instanceof HTMLElement);
  }
});



documenter.on("pointerdown","body",function(e){
  let response = e.elements.some(e=>{
    if(e.isBook) return true
    if(e.book && Components.Book.book!=e.book){
      if(Components.Book.book instanceof HTMLElement){
        //Components.Book.book.remove()
        Components.Book.book.style.display="none"
      }
      e.book.show(e,e.book)
      return true
    }
  })
  if(!response && Components.Book.book instanceof HTMLElement){
    Components.Book.hide()
  }
})

window.addEventListener('blur', () => {
  //Components.Book.hide()
});

window.addEventListener("resize",function(){
  if(Components.Book.book && Components.Book.book.button) Components.Book.show(Components.Book.book.button, Components.Book.book)
});


Components.Book = function(button,book,direction){
  if(!button || !book) return
  button.book = book
  book.show = function(_button=button,_book=book){
    Components.Book.show(_button,_book)
  }
}


Components.Book.isDisconnected = function(nodeA, nodeB) {
  const DISCONNECTED = Node.DOCUMENT_POSITION_DISCONNECTED;
  return (nodeA.compareDocumentPosition(nodeB) & DISCONNECTED) !== 0;
};


Components.Book.show = function(button,book,direction){
  // Ayni tiklamada "kapat + yeniden ac" olmasin: az once kapanan menunun
  // butonuna gelen tiklama yoksayilir
  if(button && Components.Book.lastHide
     && Components.Book.lastHide.button === button
     && Date.now() - Components.Book.lastHide.time < 300){
    Components.Book.lastHide = null
    return
  }
  Components.Book.book = book
  book.isBook = true
  try {
    document.querySelectorAll('.msg-row[data-actions-open="1"]').forEach(function(n){ n.removeAttribute('data-actions-open'); });
    var _msgRow = button && button.closest ? button.closest('.msg-row') : null;
    if(_msgRow){ _msgRow.setAttribute('data-actions-open','1'); Components.Book._activeMsgRow = _msgRow; }
    else { Components.Book._activeMsgRow = null; }
  } catch(e){}

  // aria-expanded destegi
  if(button && button.setAttribute && button.hasAttribute("aria-haspopup")){
    button.setAttribute("aria-expanded","true")
  }

  //if( Components.Book.isDisconnected(book, document.body) )  document.body.append(book);
  if(book.parent!=document.body) document.body.append(book);
  book.style.setProperty('position','fixed','important')
  book.style.setProperty('z-index','9999','important')
  book.style.setProperty('transform','none','important')
  book.style.setProperty('margin','0','important')
  book.style.display = 'block'
  
  Components.Book.book.button = button

  const MARGIN = 8
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value))

  let bound = button.getBoundingClientRect()
  if(!bound || [bound.top,bound.left,bound.width,bound.height,bound.bottom,bound.right].some(v=>typeof v!=='number' || Number.isNaN(v))){
    book.style.display = "none"
    return
  }

  // Yatay boyut sınırı: dar ekranlarda menü taşmasın
  book.style.maxWidth = "min(" + (window.innerWidth - 2 * MARGIN) + "px, calc(100vw - 24px))"
  let bookBound = book.getBoundingClientRect()

  if (direction == null) {
    direction = bound.y > window.innerHeight / 2 ? "up" : "down"
  }

  let spaceUp    = bound.top - MARGIN
  let spaceDown  = window.innerHeight - bound.bottom - MARGIN
  let spaceLeft  = bound.left - MARGIN
  let spaceRight = window.innerWidth - bound.right - MARGIN

  // Seçilen yönde yer yoksa daha geniş tarafa çevir
  if (direction == "up"    && bookBound.height > spaceUp    && spaceDown  > spaceUp)    direction = "down"
  if (direction == "down"  && bookBound.height > spaceDown  && spaceUp    > spaceDown)  direction = "up"
  if (direction == "left"  && bookBound.width  > spaceLeft  && spaceRight > spaceLeft)  direction = "right"
  if (direction == "right" && bookBound.width  > spaceRight && spaceLeft  > spaceRight) direction = "left"

  // Dikey alan sınırı: taşan menü içeride kaydırılır
  let availableY = window.innerHeight - 2 * MARGIN
  if (direction == "up")   availableY = Math.min(availableY, Math.max(96, spaceUp))
  if (direction == "down") availableY = Math.min(availableY, Math.max(96, spaceDown))
  book.style.maxHeight = availableY + "px"
  book.style.overflowY = "auto"
  bookBound = book.getBoundingClientRect()

  if (direction == "up") {
    const topPos = Math.max(MARGIN, bound.top - bookBound.height)
    let x = (bound.left + bound.width / 2) - bookBound.width / 2
    x = clamp(x, MARGIN, Math.max(MARGIN, window.innerWidth - bookBound.width - MARGIN))
    book.style.setProperty('top', topPos + 'px', 'important')
    book.style.setProperty('left', x + 'px', 'important')
    book.style.setProperty('bottom', 'auto', 'important')
    book.style.setProperty('right', 'auto', 'important')
  }

  if (direction == "down") {
    const topPos = Math.min(window.innerHeight - bookBound.height - MARGIN, bound.bottom)
    let x = (bound.left + bound.width / 2) - bookBound.width / 2
    x = clamp(x, MARGIN, Math.max(MARGIN, window.innerWidth - bookBound.width - MARGIN))
    book.style.setProperty('top', topPos + 'px', 'important')
    book.style.setProperty('left', x + 'px', 'important')
    book.style.setProperty('bottom', 'auto', 'important')
    book.style.setProperty('right', 'auto', 'important')
  }

  if (direction == "left") {
    const leftPos = Math.max(MARGIN, bound.left - bookBound.width)
    let y = (bound.top + bound.height / 2) - bookBound.height / 2
    y = clamp(y, MARGIN, Math.max(MARGIN, window.innerHeight - bookBound.height - MARGIN))
    book.style.setProperty('top', y + 'px', 'important')
    book.style.setProperty('left', leftPos + 'px', 'important')
    book.style.setProperty('bottom', 'auto', 'important')
    book.style.setProperty('right', 'auto', 'important')
  }

  if (direction == "right") {
    const leftPos = Math.min(window.innerWidth - bookBound.width - MARGIN, bound.right)
    let y = (bound.top + bound.height / 2) - bookBound.height / 2
    y = clamp(y, MARGIN, Math.max(MARGIN, window.innerHeight - bookBound.height - MARGIN))
    book.style.setProperty('top', y + 'px', 'important')
    book.style.setProperty('left', leftPos + 'px', 'important')
    book.style.setProperty('bottom', 'auto', 'important')
    book.style.setProperty('right', 'auto', 'important')
  }

}

Components.Book._onRelayout = function(){
  if(Components.Book.book && Components.Book.book.style && Components.Book.book.style.display !== "none"){
    Components.Book.hide()
  }
}
window.addEventListener('resize', ()=>Components.Book._onRelayout())
window.addEventListener('scroll', ()=>Components.Book._onRelayout(), true)
document.addEventListener('keydown', (e)=>{ if(e.key==='Escape') Components.Book.hide() })

Components.Book.hide = function(){
  if(Components.Book.book){
    //Components.Book.book.remove()
    let button = Components.Book.book.button
    Components.Book.lastHide = { button: button, time: Date.now() }
    if(button && button.setAttribute && button.hasAttribute("aria-haspopup")){
      button.setAttribute("aria-expanded","false")
    }
    Components.Book.book.style.display="none"
    Components.Book.book = null
  }
}



documenter.when("[book-target]",function(el){
  if(el.__is_when_called) return
  el.__is_when_called = true
  
  let target = $(el.attr("book-target"))
  Components.Book(el,target)
  //target.remove()
  target.style.display="none"

  try {
    document.querySelectorAll('.msg-row[data-actions-open="1"]').forEach(function(n){ n.removeAttribute('data-actions-open'); });
    Components.Book._activeMsgRow = null;
  } catch(e){}
}
)