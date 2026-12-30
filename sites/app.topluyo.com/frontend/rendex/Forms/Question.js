let questionReturnFocus = null
Components.Question = function(data={},onConfirm= ()=>{},onClose=()=>{}){
  if (!data.button) data.button = Lang("confirm");
  if (!data.title) data.title = Lang("info");
  if (!data.text) data.text = Lang("info");
  if (!data.id) data.id = "topluyo-modal";
  if (data.footer===undefined) data.footer=true
  
  Components.Question.hide()
  questionReturnFocus = document.activeElement
  modal = documenter.render( $Rendex["Question"](data) )
  $(".topluyo-modal-content",modal).innerHTML = $Base.sanitizeHTML(data.text, {trustedTemplate:true})
  confirm_button = $("[topluyo-modal-confirm-button]",modal)
  if(confirm_button) confirm_button.onclick = onConfirm
  $$("[topluyo-modal-close-button]",modal).map(e=>e.onclick=onClose)
  document.body.appendChild(modal);
  let first = $("[topluyo-modal-confirm-button]",modal) || $("button",modal)
  if(first) first.focus()
  modal.addEventListener("keydown", function(e){
    if(e.key !== "Tab") return
    let items = $$("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])", modal).filter(el=>!el.disabled && el.offsetParent!==null)
    if(!items.length) return
    let ilk = items[0], son = items[items.length-1]
    if(e.shiftKey && document.activeElement === ilk){ e.preventDefault(); son.focus() }
    else if(!e.shiftKey && document.activeElement === son){ e.preventDefault(); ilk.focus() }
  })
}

Components.Question.info = function(data={},onConfirm=()=>{}){
  if (!data.button) data.button = Lang("confirm");
  if (!data.title) data.title = Lang("info");
  if (!data.text) data.text = Lang("info");
  if (!data.id) data.id = "topluyo-modal";
  Components.Question(data,onConfirm)
}
Components.Question.alert = function(data={},onConfirm=()=>{}){
  if (!data.button) data.button = Lang("confirm");
  if (!data.title) data.title = Lang("warning");
  if (!data.text) data.text = Lang("warning");
  if (!data.id) data.id = "topluyo-modal";
  if (!data.tone) data.tone = "danger";
  Components.Question(data,onConfirm)
}

Components.Question.hide = function(){
  let open = $$(".topluyo-question")
  open.map(e=>e.remove())
  if(open.length && questionReturnFocus && document.contains(questionReturnFocus)){
    questionReturnFocus.focus()
  }
  questionReturnFocus = null
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    Components.Question.hide()
  }
});
documenter.on("click","[topluyo-modal-close-button]",()=>{
  Components.Question.hide()
})



Components.Question.action = function(data){
  Components.Question(data, function(){
    if( typeof(data.data)=="function" ){
      data.data = data.data()
    }
    Button.loader(this,Route.api({'api':data.api,'data':data.data}).then(response=>{
      if(response.status=="success"){
        documenter.alert.success(Lang(response.message))
      }else{
        documenter.alert.error(Lang(response.message))
      }
      setTimeout(e=>Components.Question.hide(),500)
    }))
  })
} 

Components.Question.alert.action = function(data){
  Components.Question.alert(data, function(){
    if( typeof(data.data)=="function" ){
      data.data = data.data()
    }
    Button.loader(this,Route.api({'api':data.api,'data':data.data}).then(response=>{
      if(response.status=="success"){
        documenter.alert.success(Lang(response.message))
      }else{
        documenter.alert.error(Lang(response.message))
      }
      setTimeout(e=>Components.Question.hide(),500)
    }))
  })
}



/*
      USAGE
=================

Components.Question.alert({title:"Başlık",text:"Metin içeriği","button":"Onayla"},console.log)


Components.Question.alert({title:"Kanalı Sil",text:"Kanalı silmek istediğinizden emin misiniz?","button":"Onayla"},console.log)

 */