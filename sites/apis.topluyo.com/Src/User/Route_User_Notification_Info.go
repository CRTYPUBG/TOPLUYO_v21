/*
Get Notification Status */
func Route_User_Notification_Info(r *TopluyoRequest, param *TopluyoParameters) Response {
  //user_id := r.UserID()
  token := r.TopluyoACCESS()
  if(token==""){
    return Error(nil,"user not logined")
  }
  push_endpoint := SelectString("SELECT `push_endpoint` FROM `session` WHERE `token`=? LIMIT 1", token)
  if(push_endpoint==""){
    return Success(map[string]string{ "notification":"off" })
  }else{
    return Success(map[string]string{ "notification":"on" })
  }
}