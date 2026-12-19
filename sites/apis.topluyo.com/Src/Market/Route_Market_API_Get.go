/*
Returns current app key
{
  "app_id":99
}*/
func Route_Market_API_Get(r *TopluyoRequest, param *TopluyoParameters) Response {
  
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not found")
  }

  app_id := Int(param,"app_id")
  if(app_id<1){
    return Error(nil,"app not found")
  }

  app_id = SelectInt("SELECT id FROM app WHERE id=? AND user_id=?",app_id,user_id)
  if(app_id<1){
    return Error(nil,"app not found")
  }

  app_key := SelectString("SELECT `api_token` FROM `app` WHERE `id`=?",app_id)
  if(app_key==""){
    app_key = random_hex(32)
    Update("UPDATE `app` SET `api_token`=? WHERE id=?",app_key,app_id)
  }

  return Success( app_key )

}