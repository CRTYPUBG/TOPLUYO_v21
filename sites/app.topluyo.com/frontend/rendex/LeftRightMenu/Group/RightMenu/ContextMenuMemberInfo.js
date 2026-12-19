documenter.on("click","[context-menu-member-info-roles] [context-menu-member-info-role]",function(){
  if($Base.get("groups."+Route.group_id+".>permission.member",0)==0) return
  this.classList.toggle("selected")
  $("[context-menu-member-info-roles]").next.style.display=null
})

documenter.on("ready",function(){
  ContextMenuMemberInfo.SetRole = function(el){
    Button.loader(el,Route.api({api:'/!api/member/role/set',data:{
      group_id:Route.group_id,
      user_id:$Base.get('#member.id'),
      role_ids:$$('[context-menu-member-info-roles] [context-menu-member-info-role].selected').map(e=>e.attr('context-menu-member-info-role')).join(',')
    }}).then(e=>{
      setTimeout(e=>{
        this.style.display="none"
      },500)
      if(e.status=="error") documenter.alert.error(Lang(e.message))
      if(e.status=="success") documenter.alert.success(Lang(e.message))
    }))
  }
})