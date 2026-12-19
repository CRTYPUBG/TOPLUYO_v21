/*
Returns user friends by logined user
{}*/
func Route_User_Friends(r *TopluyoRequest, param *TopluyoParameters) Response {
  
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil, "user not logined")
  }

  return Success( List_User_Friends(user_id) , "friends" )
}