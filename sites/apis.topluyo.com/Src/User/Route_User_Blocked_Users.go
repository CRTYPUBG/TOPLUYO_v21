/*
Return current user blocked users
{}*/
func Route_User_Blocked_Users(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil, "user not logined")
  }
  return Success( List_User_BlockedList(user_id) )
}