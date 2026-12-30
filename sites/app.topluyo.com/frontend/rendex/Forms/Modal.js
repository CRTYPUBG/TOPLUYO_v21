Components.Modal = function(data={}, onConfirm = () => {}) {
  if (data.button==null) data.button = "Kapat";
  if (data.title==null) data.title = "Bilgi";
  if (data.text==null) data.text = "Bilgi";
  if (data.fullscreen==null) data.fullscreen = false;
  if (data.id==null) data.id = "";

  // onceki odagi sakla
  Components.Modal._lastFocus = document.activeElement;

  $$(".topluyo-window").map(e=>e.remove())

  const modalHTML = $Rendex["Modal"](data)
  const modal = documenter.render(modalHTML);
  document.body.appendChild(modal)
  $(".topluyo-modal-content",modal).innerHTML = data.text

  // focus trap + esc
  const getFocusables = () => Array.from(modal.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  )).filter(el => !el.disabled && el.offsetParent !== null);

  const focusFirst = () => {
    const items = getFocusables();
    (items[0] || modal).focus && (items[0] || modal).focus();
  };

  modal._keyHandler = function(e){
    if(e.key === 'Escape' || e.key === 'Esc'){
      e.preventDefault();
      Components.Modal.hide();
      return;
    }
    if(e.key === 'Tab'){
      const items = getFocusables();
      if(items.length === 0){ e.preventDefault(); return; }
      const first = items[0];
      const last = items[items.length - 1];
      if(e.shiftKey){
        if(document.activeElement === first || document.activeElement === modal){ e.preventDefault(); last.focus(); }
      } else {
        if(document.activeElement === last){ e.preventDefault(); first.focus(); }
      }
    }
    // Enter/Space on role=button divs
    if((e.key === 'Enter' || e.key === ' ') && e.target && e.target.getAttribute && e.target.getAttribute('role') === 'button'){
      if(e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A'){
        e.preventDefault();
        e.target.click();
      }
    }
  };
  modal.addEventListener('keydown', modal._keyHandler);
  // backdrop click closes? keep existing behavior (none) - do not add.
  setTimeout(focusFirst, 0);
};


Components.Modal.hide = function(){
  const modals = $$(".topluyo-window");
  modals.map(e=>{
    if(e._keyHandler) e.removeEventListener('keydown', e._keyHandler);
    e.remove();
  });
  const last = Components.Modal._lastFocus;
  Components.Modal._lastFocus = null;
  if(last && last.focus && document.contains(last)){
    try{ last.focus(); }catch(_){ }
  }
}
