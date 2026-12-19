const Decoder = {}


Decoder.HTML = function(val){
  let textarea = document.createElement("textarea")
  textarea.innerHTML = val
  return textarea.textContent
}