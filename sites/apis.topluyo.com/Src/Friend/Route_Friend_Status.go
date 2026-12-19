/*
Add friend or accept friend request by user_id
{
  "user_id": 1
}*/
func Route_Friend_Status(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not logined")
  }

  target_user_id := Int(param,"user_id")
  if(target_user_id<1){
    return Error(nil,"user not found")
  }

  return Success( Model_Friend_Status(user_id,target_user_id) )
}