/*
{}*/
func Route_User_Waiting_List(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not logined")
  }
  return Success( List_User_Waiting_List(user_id) )
}