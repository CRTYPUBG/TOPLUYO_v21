/*
Set group permissions and options by group_id
{
  "group_id": 99,
  "discover_me": 1,
  "everyone_member": 1,
  "abuse_filter": 1,
  "enable_ads": 1
}*/
func Route_Group_Set_Permissions(r *TopluyoRequest, param *TopluyoParameters) Response {

  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not found")
  }

  group_id := r.GroupID()
  if(group_id<1){
    return Error(nil,"group not found")
  }
  
  power := Func_Permission_Power(group_id,user_id)
  if(power.Group==0){
    return Error(nil,"permission problem")
  }


  discover_me := Int(param,"discover_me")
  everyone_member := Int(param,"everyone_member")
  abuse_filter := Int(param,"abuse_filter")
  enable_ads := Int(param,"enable_ads")

  response := Update("UPDATE `group` SET `discover_me`=?,`everyone_member`=?,`abuse_filter`=?,`enable_ads`=? WHERE `id`=?",
    discover_me,everyone_member,abuse_filter,enable_ads,group_id)

  signal := ">groups."+IntegerToString(group_id)+".discover_me "+IntegerToString(discover_me)+"\n"
  signal += ">groups."+IntegerToString(group_id)+".everyone_member "+IntegerToString(everyone_member)+"\n"
  signal += ">groups."+IntegerToString(group_id)+".abuse_filter "+IntegerToString(abuse_filter)+"\n"
  signal += ">groups."+IntegerToString(group_id)+".enable_ads "+IntegerToString(enable_ads)+"\n"
  defer Signal(group_id,0,0,signal)

  return Success( response, "group updated" )
}