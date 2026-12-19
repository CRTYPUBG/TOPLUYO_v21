/*
function socialify(text) {
  // Replace YouTube links with iframe
  
  
  text = text.replace(
    /<a href="(https:\/\/(?:www\.youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]+))(?:[?&][^"]*)?">.*<\/a>/g,
    '<iframe youtube-iframe height="180" width="270" frameborder="0" allowfullscreen src="https://www.youtube.com/embed/$2"></iframe>'
  );

  text = text.replace(
    /<a href="(https:\/\/(?:www\.youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]+))(?:[?&][^"]*)?">.*<\/a>/g,
    '<iframe youtube-iframe height="180" width="270" frameborder="0" allowfullscreen src="https://www.youtube.com/embed/$2"></iframe>'
  );

  text = text.replace(
    /<a href="(https:\/\/player.kick.com\/([a-zA-Z0-9_-]+))">\1<\/a>/g,
    '<iframe kick-iframe src="https://player.kick.com/$2" height="180" width="270" frameborder="0" scrolling="no" allowfullscreen="true"></iframe>'
  )

  text = text.replace(
    /<a href="(https?:\/\/[^\s]+?\.(gif|jpg|jpeg|png|webp))">\1<\/a>/g,
    '<img image-iframe src="$1">'
  )

  text = text.replace(
    /<a href="(https?:\/\/[^\s]+?\.(mp4|webm))">\1<\/a>/g,
    '<video controls kick-iframe src="$1"></video>'
  )

  return text;
}

documenter._markdown = documenter.markdown
documenter.markdown = function(code){
  code = documenter._markdown(code)
  code = socialify(code)
  code = code.split(">\n").join(">")

  code = code.replace(
    /\s(@[^\s]+)/g,
    ' <a href="/$1" in-content>$1</a>'
  )
  code = code.replace(
    /^(@[^\s]+)/g,
    '<a href="/$1" in-content>$1</a>'
  )

  return code
}

Components.markdown = function(el){
  el.innerHTML = documenter.markdown(el.innerHTML)
  $$("a",el).map(e=>{
    if(!(new URL(e.href)).origin.endsWith("topluyo.com")) 
      e.setAttribute("target","_blank")
  })
  $$("code", el).map(e=> hljs.highlightElement(e))
}
*/

documenter.when("[markdown]",function(el){
  if(el.marked == true) return
  el.marked = true
  let marked =  mark(el.innerText)
  el.innerHTML = marked
})