/*
Get last notifications
{}*/
func Route_Notification_List(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not logined")
  }
  list := List_Notification(0,user_id,0)
  for i,_ := range list{
    Fix_Notification(&list[i])
  }
  return Success(list)
}