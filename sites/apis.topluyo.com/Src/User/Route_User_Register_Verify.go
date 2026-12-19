/*
Verify registered user
{
  "code": "verifyXXXXXXXXXXXXX"
}*/
func Route_User_Register_Verify(r *TopluyoRequest, param *TopluyoParameters) Response {
  
  code := String(param,"code")
  if(code==""){
    return Error(nil,"verify code is not working")
  }
  if(len(code)<16){
    return Error(nil,"verify code is not working")
  }

  user_id := SelectInt("SELECT `id` FROM `user` WHERE `email_verify_code`=?",code)
  if(user_id==0){
    return Error(nil,"verify code is not working")
  }

  Update("UPDATE `user` SET `email_verify_code`='', `email_verify`=1 WHERE `email_verify_code`=?",code)

  token := login(r,user_id)

  return Success(token,"success")
}