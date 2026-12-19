/*
Set endpoint for Push Notification.
Format must be, [endpoint];;[keys.p256dh];;[keys.auth]
{
  "endpoint": ""
}*/
func Route_Notification_Set_Push_Endpoint(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not logined")
  }
  
  token := r.TopluyoACCESS()
  endpoint := String(param,"endpoint")

  Update("UPDATE `session` SET push_endpoint=? WHERE `token`=?",endpoint,token)

  session_id := SelectInt("SELECT `id` FROM `session` WHERE `token`=?",token)
  var push Struct_PushNotification
  push.Title = "Bildirimler Açıldı"
  push.Body  = "Artık anlık olarak arkadaşlarından bildirim alabilirsin =)"
  Send_Notification_ToSession(session_id, &push)
  return Success(1)
}