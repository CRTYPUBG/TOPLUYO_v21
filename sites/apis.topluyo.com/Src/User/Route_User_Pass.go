/*
Pass user with code. That code sending with email.
{
  "code":"xxxxxxxxxxxx"
}*/
func Route_User_Pass(r *TopluyoRequest, param *TopluyoParameters) Response {
  code := String(param,"code")
  user_id := SelectInt("SELECT user_id FROM `pass_user` WHERE code=? AND TIMESTAMPDIFF(HOUR, created_at, NOW()) < 24",code)
  if(user_id<1){
    return Error(nil,"code not found")
  }

  go Delete("DELETE FROM `pass_user` WHERE user_id=?",user_id)
  go Delete("DELETE FROM `pass_user` WHERE TIMESTAMPDIFF(HOUR, created_at, NOW()) > 24")

  token := login(r,user_id)
  return Success( token,"login success" )
}