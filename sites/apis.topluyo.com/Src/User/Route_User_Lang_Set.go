/*
Set user language, lang must be 
{
  "lang": "az"
}*/
func Route_User_Lang_Set(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not logined")
  }
  lang := String(param,"lang")
  go Update("UPDATE `user` SET `lang`=? WHERE `id`=?" ,lang,user_id)
  go Signal(0,0,user_id,"=user.lang " + ToJson(lang))
  return Success( 1 )
}