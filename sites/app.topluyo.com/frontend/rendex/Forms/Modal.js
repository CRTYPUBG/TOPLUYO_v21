let modalReturnFocus = null

Components.Modal = function(data={}, onConfirm = () => {}) {
  if (data.button==null) data.button = "Kapat";
  if (data.title==null) data.title = "Bilgi";
  if (data.text==null) data.text = "Bilgi";
  if (data.fullscreen==null) data.fullscreen = false;
  if (data.id==null) data.id = "";
  
  $$(".topluyo-window").map(e=>e.remove())

  const modalHTML = $Rendex["Modal"](data)
  const modal = documenter.render(modalHTML);
  modalReturnFocus = document.activeElement
  document.body.appendChild(modal)
  $(".topluyo-modal-content",modal).innerHTML = $Base.sanitizeHTML(data.text, {trustedTemplate:true})

  const container = $(".topluyo-modal-container",modal)
  const confirm = $(".topluyo-modal-confirm-button",modal)
  if(confirm) confirm.onclick = onConfirm
  const first = $("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])", container)
  if(first) first.focus()

  container.addEventListener("keydown", function(e){
    if(e.key === "Escape"){ Components.Modal.hide(); return }
    if(e.key !== "Tab") return
    let items = $$("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])", container).filter(el=>!el.disabled && el.offsetParent!==null)
    if(!items.length) return
    let ilk = items[0], son = items[items.length-1]
    if(e.shiftKey && document.activeElement === ilk){ e.preventDefault(); son.focus() }
    else if(!e.shiftKey && document.activeElement === son){ e.preventDefault(); ilk.focus() }
  })
};


Components.Modal.hide = function(){
  $$(".topluyo-window").map(e=>e.remove())
  if(modalReturnFocus && document.contains(modalReturnFocus)) modalReturnFocus.focus()
  modalReturnFocus = null
}
