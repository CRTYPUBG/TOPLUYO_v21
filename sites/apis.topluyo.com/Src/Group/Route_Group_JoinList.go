/*
Returns group joinlist by group_id
{
  "group_id": 3
}*/
func Route_Group_JoinList(r *TopluyoRequest, param *TopluyoParameters) Response {
  group_id := r.GroupID()
  if(group_id<1){
    return Error(nil,"group not found")
  }
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not found")
  }
  power := Func_Permission_Power(group_id,user_id)
  if(power.Member==0){
    return Error(nil,"permission denied")
  }
  return Success( List_Group_JoinList(group_id) )
}