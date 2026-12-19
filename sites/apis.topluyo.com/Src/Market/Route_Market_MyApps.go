/*
Returns current user apps
{}*/
func Route_Market_MyApps(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not found")
  }

  list := List_Market(-1,0,"",user_id,-1,"",50)
  return Success(list)
}