/*
Unblock user by user_id
{
  "user_id": 1
}*/
func Route_User_UnBlock(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id  := r.UserID()
  if(user_id<1){
    return Error(nil, "user not logined")
  }

  target_user_id := Int(param,"user_id")
  if(target_user_id<1){
    return Error(nil,"user not found")
  }

  response := Delete("DELETE FROM `block` WHERE `user_id`=? AND `target_id`=?",user_id,target_user_id)

  Signal(0,0,user_id,"-blocked."+IntegerToString(target_user_id))
  return Success(response, "user unblocked")
}