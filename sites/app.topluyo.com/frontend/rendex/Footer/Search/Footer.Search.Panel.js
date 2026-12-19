
documenter.on("ready",function(){
  _=documenter.render($Rendex['Footer.Search.Panel']())
  Components.Book($("#button-search"),_)
})

Components.Footer = Components.Footer || {}

Components.Footer.searchDebounce = documenter.debounce(function(){
  let search = $("[footer-search-panel-search-input]").value
  if(search.trim()==""){
    $("[footer-search-panel-hint]").innerHTML = ""
    $('[view="Footer.Search.Panel"] [documenter-icon="search"]').classList.remove("loading")
  }else{
    
    Route.api({api:"/!api/public/search",data:{text:search}},).then(e=>{
      if(e.status=="success"){
        $("[footer-search-panel-hint]").innerHTML = $Rendex['Footer.Search.Users'](e.data)
      }else{
        $("[footer-search-panel-hint]").innerHTML = "<div padding muted flex-cx>"+Lang("user not found")+"</div>"
      }
      $('[view="Footer.Search.Panel"] [documenter-icon="search"]').classList.remove("loading")
    })
  }

},1000)

documenter.on("keyup","[footer-search-panel-search-input]",function(){
  Components.Footer.searchDebounce.bind(this)()
  $('[view="Footer.Search.Panel"] [documenter-icon="search"]').classList.add("loading")
})