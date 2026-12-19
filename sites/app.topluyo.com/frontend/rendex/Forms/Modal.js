Components.Modal = function(data={}, onConfirm = () => {}) {
  if (data.button==null) data.button = "Kapat";
  if (data.title==null) data.title = "Bilgi";
  if (data.text==null) data.text = "Bilgi";
  if (data.fullscreen==null) data.fullscreen = false;
  if (data.id==null) data.id = "";
  
  $$(".topluyo-window").map(e=>e.remove())

  const modalHTML = $Rendex["Modal"](data)
  const modal = documenter.render(modalHTML);
  document.body.appendChild(modal)
  $(".topluyo-modal-content",modal).innerHTML = data.text
};


Components.Modal.hide = function(){
  $$(".topluyo-window").map(e=>e.remove()) 
}