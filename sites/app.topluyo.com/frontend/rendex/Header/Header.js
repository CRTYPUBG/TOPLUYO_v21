App.Header = {}
App.Header.socialLinkStarts = {
  "instagram" : "https://instagram.com/",
  "x"         : "https://x.com/",
  "youtube"   : "https://youtube.com/@",
  "tiktok"    : "https://tiktok.com/@",
  "kick"      : "https://kick.com/",
  "twitch"    : "https://twitch.tv/",
  "steam"     : "",
  "github"    : "https://github.com/",
  "linkedin"  : "",
  "website"   : "",
}

// Mobil/tablet drawer ac/kapa; tetikleyicinin aria-expanded durumunu gunceller.
App.Header.ToggleDrawer = function(button, side){
  let cls = side=="left" ? "open-left-menu" : "open-right-menu"
  let other = side=="left" ? "open-right-menu" : "open-left-menu"
  let open = !document.body.classList.contains(cls)
  if(open && window.innerWidth<1024) document.body.classList.remove(other)
  document.body.classList.toggle(cls, open)
  if(button && button.setAttribute) button.setAttribute("aria-expanded", open ? "true" : "false")
  if(open){
    let panel = side=="left" ? $("#left-menu") : $("#right-menu")
    if(panel && panel.focus) panel.focus()
  }
}

document.addEventListener("keydown", function(e){
  if(e.key !== "Escape" || window.innerWidth >= 1024) return
  let cls = document.body.classList.contains("open-right-menu") ? "open-right-menu"
    : (document.body.classList.contains("open-left-menu") ? "open-left-menu" : null)
  if(!cls) return
  document.body.classList.remove(cls)
  let trigger = $(cls=="open-left-menu" ? "#button-menu" : "#footer-button-members") || $(cls=="open-left-menu" ? "#button-menu" : "#button-members")
  if(trigger){
    trigger.setAttribute("aria-expanded","false")
    trigger.focus()
  }
})

App.Header.update = function(){  for(let social of ["instagram","youtube","x","twitch","kick","linkedin","tiktok","steam","github"]){
    let src = App.Header.socialLinkStarts
    let el = $("[\\$data-source=\"group."+social+"\"]")
    if(el==null) continue;
    let data = $Base.get("groups."+Route.group_id+".social_"+social)
    if(data){
      el.style.display = null
      el.href = src[social] + data
    }else{
      el.style.display = "none"
    }
  }

  if($("#header-join-button")){
    $("#header-join-button").innerHTML = Lang('join') + '<svg class="em-icon em-icon--sm" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-chevron-down"/></svg>'
  }
  /*
  if($Base.get("user")==null){
    $("#header-join-button").innerHTML = "<a button href='https://auth.topluyo.com/'>"+Lang("join")+"</a>";
  }else if($Base.get("group.>permission.is_member",-1)==0){
    $("#header-join-button").innerHTML = "<div button event-data='"+$Base.get("group.id")+"' event='group/join'>"+Lang("join")+"</div>";
  }
  */
}




    
documenter.on("click","[share-link]",function(){
  function AddParameterCurrentLink(param,value){const url=new URL(window.location);url.searchParams.set(param,value);return url.toString();}
  let ref = $Data.user ? $Data.user.id : "0"
  Copier(AddParameterCurrentLink("ref",ref))
  this.parentElement.setAttribute("tooltip-bottom",Lang("copied"));
  setTimeout(e=>{
    this.parentElement.setAttribute("tooltip-bottom",Lang("invite"));
  },2500)
})