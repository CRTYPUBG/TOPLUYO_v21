/*
Return favorite channels logined user*/
func Route_Favorite_List(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not found")
  }
  return Success(List_Favorite(user_id))
}