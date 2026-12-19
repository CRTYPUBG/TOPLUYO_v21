/*
Set current user privacy settings
{
  "everyone_call": 0,
  "everyone_message": 0
}*/
func Route_User_Set_Privacy(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil, "user not logined")
  }
  everyone_call    := Int(param,"everyone_call")
  everyone_message := Int(param,"everyone_message")

  Update("UPDATE `user` SET `everyone_call`=?, `everyone_message`=? WHERE `id`=?",
    everyone_call,everyone_message,user_id)
    
  return Success( 1 )
}