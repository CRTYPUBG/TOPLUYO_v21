const Components={}
Components.Book = {}
;// /var/web/alfa.topluyo.com/!public/rendex/Components/Book.js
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
  if(Components.Book.book) Components.Book.book.show()
});


Components.Book = function(button,book,direction){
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
  Components.Book.book = book
  book.isBook = true

  //if( Components.Book.isDisconnected(book, document.body) )  document.body.append(book);
  document.body.append(book);
  book.style.position = "fixed";
  book.style.zIndex = 9999;
  book.style.display = null
  
  Components.Book.book.button = button

  let bound = button.getBoundingClientRect()
  let bookBound = book.getBoundingClientRect()

  if (direction == null) {
    direction = bound.y > window.innerHeight / 2 ? "up" : "down"
  }

  if (direction == "up") {
    book.style.bottom = (window.innerHeight - bound.y) + "px"
    let x = (bound.x + bound.width / 2) - bookBound.width / 2

    if (x + bookBound.width > window.innerWidth) { // saÄŸa yasla
      x = window.innerWidth - bookBound.width
    }
    if (x < 0) x = 0

    book.style.left = x + "px"
    book.style.top = null
    book.style.right = null
  }

  if (direction == "down") {
    book.style.top = (bound.y + bound.height) + "px"
    let x = (bound.x + bound.width / 2) - bookBound.width / 2

    if (x + bookBound.width > window.innerWidth) { // saÄŸa yasla
      x = window.innerWidth - bookBound.width
    }
    if (x < 0) x = 0

    book.style.left = x + "px"
    book.style.bottom = null
    book.style.right = null
  }

  if (direction == "left") {
    book.style.right = (window.innerWidth - bound.x) + "px"
    let y = (bound.y + bound.height / 2) - bookBound.height / 2

    if (y + bookBound.height > window.innerHeight) { // alta yasla
      y = window.innerHeight - bookBound.height
    }
    if (y < 0) y = 0

    book.style.top = y + "px"
    book.style.bottom = null
    book.style.left = null
  }

  if (direction == "right") {
    book.style.left = (bound.x + bound.width) + "px"
    let y = (bound.y + bound.height / 2) - bookBound.height / 2

    if (y + bookBound.height > window.innerHeight) { // alta yasla
      y = window.innerHeight - bookBound.height
    }
    if (y < 0) y = 0

    book.style.top = y + "px"
    book.style.bottom = null
    book.style.right = null
  }

}

Components.Book.hide = function(){
  if(Components.Book.book){
    //Components.Book.book.remove()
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
})