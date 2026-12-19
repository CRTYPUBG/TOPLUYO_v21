/*
[TEST] Remove application from library. 
{
  "app_id": 20
}*/
func Route_Market_Library_Del(r *TopluyoRequest, param *TopluyoParameters) Response {

  return Error(nil,"api error")

  user_id := r.UserID()
  if(user_id<1){
    return Error(nil, "user not found")
  }
  app_id := Int(param,"app_id")
  if(app_id<1){
    return Error(nil, "app not found")
  }

  Delete("DELETE FROM `app_library` WHERE user_id=? AND app_id=?",user_id,app_id)

  defer Signal(0,0,user_id,"-$app_library."+ToString(app_id))
  return Success( nil, "application removed from library" )
}