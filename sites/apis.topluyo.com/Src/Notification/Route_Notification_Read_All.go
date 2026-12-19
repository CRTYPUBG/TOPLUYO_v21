/*
Read All Notification
{
  "type":0
}*/
func Route_Notification_Read_All(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not logined")
  }

  Update("UPDATE `notification` SET readed=1 WHERE user_id=?",user_id)
  defer Signal(0,0,user_id,"=all_notification_readed 1")
  return Success( 1 )
}