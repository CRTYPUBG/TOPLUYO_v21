/*
Login or register user
{
  "email" : "test@example.com",
  "pass"  : "12345678"
}*/
func Route_User_Auth(r *TopluyoRequest, param *TopluyoParameters) Response {
  email := NormalizeEmail( String(param,"email") )
  email_is_used := SelectInt("SELECT COUNT(*) FROM `user` WHERE `email`=?",email)
  if(email_is_used>0){
    return Route_User_Login(r,param)
  }else{
    return Route_User_Register(r,param)
  }
}