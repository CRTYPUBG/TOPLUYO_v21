/*
Verify 2fa code
{
  "code": "123456"
}*/
func Verify2FACode(secret string, verifyCode string) bool {
  return totp.Validate(verifyCode, secret)
}

func Route_User_2FA_Verify(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil, "user not logined")
  }
  user := Model_Private_User(user_id)

  if(len(user.DATA2fa)==0){
    return Error(nil)
  }

  code := String(param,"code")

  response := Verify2FACode(user.DATA2fa,code )

  if(response==true){
    db.Exec("UPDATE `user` SET `2fa_verify`=1 WHERE `id`=?",user_id)
    defer Signal(0,0,user_id,">user.2fa_verify 1")
    return Success( response )
  }else{
    return Error(nil)
  }
  
}