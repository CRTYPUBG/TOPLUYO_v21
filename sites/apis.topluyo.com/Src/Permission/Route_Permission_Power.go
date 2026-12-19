/*
Returns users power on group
{ "group_id":1, "user_id":1 }*/
func Route_Permission_Power(r *TopluyoRequest, param *TopluyoParameters) Response {
  group_id := r.GroupID()
  user_id  := Int(param,"user_id",r.UserID())
  return Success( Func_Permission_Power(group_id,user_id) )
}