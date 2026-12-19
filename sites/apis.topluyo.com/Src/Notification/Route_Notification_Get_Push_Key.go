/*
Get public vapid key for Push Notification
{}*/
func Route_Notification_Get_Push_Key(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not logined")
  }
  
  token := r.TopluyoACCESS()


  vapid_public_key := SelectString("SELECT `vapid_public_key` FROM `session` WHERE `token` =? LIMIT 1",token)
  if(vapid_public_key==""){
    public_key, private_key := VAPIDKey()
    Update("UPDATE `session` SET vapid_public_key=? , vapid_private_key=? WHERE `token`=?",public_key,private_key,token)
    return Success(public_key)
  }else{
    return Success(vapid_public_key)
  }
}