/*
Kick member from group
{
  "group_id": 1,
  "user_id" : 
}*/
func Route_Member_Kick(r *TopluyoRequest, param *TopluyoParameters) Response {
  
  user_id := r.UserID()
  if(user_id<1){
    return Error(0,"user not found")
  }

  group_id := r.GroupID()
  if(group_id<1){
    return Error(0,"group not found")
  }

  member_id := Int(param,"user_id")
  if(member_id<1){
    return Error(0,"member not found")
  }

  power := Func_Permission_Power(group_id,user_id)
  if(power.Member==0){
    return Error(0,"permission error")
  }

  owner_id := SelectInt("SELECT `owner_id` FROM `group` WHERE `id`=?",group_id)  
  if(owner_id==member_id){
    return Error(nil,"the group founder cannot leave the group")
  }

  response := Delete("DELETE FROM `member` WHERE `user_id`=? AND `group_id`=?",member_id,group_id)
  go Signal(group_id,0,0,"-groups."+IntegerToString(group_id)+".$member."+IntegerToString(member_id))
  go Signal(0,0,member_id,"?mygroups /!api/group/list {} idfy")
  go Signal(0,0,member_id,"?groups."+IntegerToString(group_id)+".>permission /!api/permission/power {\"group_id\":"+IntegerToString(group_id)+"} setify")
  go Bot("group/kick",group_id,0,0,member_id,0,"")
  go UpdateGroupReadOnlyMemberCount(group_id)
  
  return Success( response, "user kicked" )
}