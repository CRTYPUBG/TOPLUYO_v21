/*
Read notificiation by id
{
  "id" : 40000
}*/
func Route_Notification_Read(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  id := Int(param,"id")
  Update("UPDATE `notification` SET readed=1 WHERE id=? AND user_id=?",id,user_id)
  defer Signal(0,0,user_id,"=$notification."+ToString(id)+ ".readed 1")
  return Success( id, "success" )
}