/*
Set user notification types.
{
  "mention": 1,
  "friendship": 1,
  "news": 1,
  "turbo": 1,
  "message": 1
}*/
func Route_User_Notification_Set(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not logined")
  }

  mention    := Int(param,"mention")
  message    := Int(param,"message")
  turbo      := Int(param,"turbo")
  friendship := Int(param,"friendship")
  news       := Int(param,"news")
  
  Update("UPDATE `user` SET enable_notification_mention = ?,enable_notification_message = ?,enable_notification_turbo = ?,enable_notification_friendship = ?,enable_notification_news = ? WHERE id=?",
    mention,message,turbo,friendship,news,user_id)

  signal := "=user.enable_notification_mention "+ToString(mention)
  signal += "\n=user.enable_notification_message "+ToString(message)
  signal += "\n=user.enable_notification_turbo "+ToString(turbo)
  signal += "\n=user.enable_notification_friendship "+ToString(friendship)
  signal += "\n=user.enable_notification_news "+ToString(news)

  go Signal(0,0,user_id,signal)
  
  return Success(1, "notification settings updated")
}