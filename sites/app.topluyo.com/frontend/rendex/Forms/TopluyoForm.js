documenter.when("[checkbox-group]",function(el){
  var random = (Math.random() * 100000).toString(16)
  $("label",el).setAttribute("for","checkbox-"+random)
  $("input",el).setAttribute("id","checkbox-"+random)
})

documenter.when("select[value]",function(){
  this.value=this.getAttribute("value")
})


documenter.when("[topluyo-form-color]",function(){
  $$("[value]",this).map(el=>{
    if(el.attr("value").toLowerCase()==this.attr("value").toLowerCase()){
      el.classList.add("topluyo-form-color-active")
    }else{
      el.classList.remove("topluyo-form-color-active")
    }
  })
  if($("[value].topluyo-form-color-active",this)==null){
    $("[value='#000000']",this).classList.add("topluyo-form-color-active")
  }
  $("input[name=color]",this.parent).value = this.attr("value")
})


documenter.when("input[type=checkbox][value='1']",function(){
  this.checked=1
})


documenter.on("click","[topluyo-form-color] [value]",function(){
  $$("[value]",this.parent).map(e=>{e.classList.remove("topluyo-form-color-active")})
  this.classList.add("topluyo-form-color-active")
  $("input[name=color]",this.parent.parent).value = this.attr("value")
})


const TopluyoForm = function(element){
  return Object.fromEntries( $$("input[name], textarea[name], select[name]",element).map(e=>{
    if(e.attr("type")=="checkbox")
      return [e.name,e.checked?1:0]
    if(e.attr("type")=="number")
      return [e.name,parseFloat(e.value)]
    return [e.name,e.value]
  }))
}


/*
<topluyo-form api="/!api/turbo/transfer">

</topluyo-form>
*/

documenter.on("click",".topluyo-modal [topluyo-modal-confirm-button], [topluyo-form-confirm-button]",function(e){  
  e.preventDefault();

  let topluyo_modal = documenter.parent(this,".topluyo-modal")
  let topluyo_form  = documenter.parent(this,"topluyo-form")
  if(topluyo_form instanceof HTMLHtmlElement) topluyo_form = documenter.parent(this,"[topluyo-form]")
  if(topluyo_form instanceof HTMLHtmlElement) topluyo_form = $("topluyo-form",topluyo_modal)
  
  if(topluyo_form instanceof HTMLHtmlElement) documenter.alert.error("UI ERROR : Form Not Found")
  if(topluyo_form==null) return

  // api tanimli degilse istek atma (orn. baska bir modal'in onay butonu)
  let topluyo_form_api = topluyo_form.attr("api")
  if(!topluyo_form_api) return

  Button.loader( this, Route.api({'api':topluyo_form_api,'data':TopluyoForm(topluyo_form)}).then(e=>{
    //Route.api({'api':'/!api/role/list','data':{}})
    
    if(e.status=="error"){
      documenter.alert("<div documenter-icon='close' style='color:#D22;'></div>"+Lang(e.message))
    }else{
      let message = Lang(e.message)
      if(!message) message = topluyo_form.attr("success-message")
      if(!message) message = Lang('success')
      documenter.alert.success(message)
      setTimeout(e=>{
        Components.Question.hide()
      },500)
    }

    let response = e;
    const ondone = topluyo_form.getAttribute("ondone")
    if(ondone){
      try{
        new Function("response", "topluyo_form", ondone).call(this, response, topluyo_form)
      }catch(error){
        console.error("Failed to execute topluyo-form ondone handler:", error)
      }
    }
  }))
})





documenter.on("input","[slugify]",function(){    
  var input = this
  let value = input.value;
  let target = $(this.attr('slugify'), this.closest("topluyo-form,form") ) 
  value = value.replace(/\s+/g, '-');
  value = value.replace(/\//g, '-');
  value = slugify(value)
  target.value = value;
})

function slugify(str) {
  const charMap = {
    // Turkish
    'İ': 'I', 'ı': 'i', 'Ş': 'S', 'ş': 's', 'Ç': 'C', 'ç': 'c',
    'Ö': 'O', 'ö': 'o', 'Ü': 'U', 'ü': 'u', 'Ğ': 'G', 'ğ': 'g',
    // extras
    'ß': 'ss', 'Æ': 'AE', 'æ': 'ae', 'Œ': 'OE', 'œ': 'oe',
    'Þ': 'th', 'þ': 'th', 'Ł': 'L', 'ł': 'l'
  };

  // build safe regex to replace only mapped chars
  const chars = Object.keys(charMap).map(c => c.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')).join('');
  const reMap = new RegExp('[' + chars + ']', 'g');

  // 1) apply explicit mapping (fixes 'ı' etc.)
  let s = str.replace(reMap, ch => charMap[ch]);

  // 2) decompose accents (NFD) and strip diacritics
  s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  // 3) lowercase, replace non-alnum with '-', trim
  s = s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

  return s;
}
