/*
Leave group by group_id
{
  "group_id": 1
}*/
func Route_Group_Leave(r *TopluyoRequest, param *TopluyoParameters) Response {
  group_id := r.GroupID()
  if(group_id<1){
    return Error(nil,"group not found")
  }
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not found")
  }

  var owner_id int
  db.QueryRow("SELECT `owner_id` FROM `group` WHERE `id`=? LIMIT 1",group_id).Scan(&owner_id)

  if(owner_id==0){
    return Error(nil,"group not found")
  }

  if(owner_id==user_id){
    return Error(nil,"the group founder cannot leave the group")
  }

  power := Func_Permission_Power(group_id,user_id)
  if(power.Block==0){
    res, err := db.Exec("DELETE FROM `member` WHERE `user_id`=? AND `group_id`=?",user_id,group_id)
    if(err!=nil){
      return Error(nil,"a problem occurred")
    }
    _rows,err := res.RowsAffected()
    if(err!=nil){ _rows=0 }

    defer Signal(group_id,0,0,"-groups."+IntegerToString(group_id)+".$member."+IntegerToString(user_id))
    defer Signal(0,0,user_id,"?mygroups /!api/group/list {} idfy")
    defer Signal(0,0,user_id,"?groups."+IntegerToString(group_id)+".>permission /!api/permission/power {\"group_id\":"+IntegerToString(group_id)+"} setify")
    go Bot("group/leave",group_id,0,0,user_id,0,"")
    go UpdateGroupReadOnlyMemberCount(group_id)
    return Success(_rows,"you left the group")
  }else{
    return Error(nil,"permission denied")
  }
  return Success( 1 )
}