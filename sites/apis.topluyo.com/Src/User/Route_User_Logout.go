/*
Logout current user
{}
Logout from token
{
  "token": "XXXXXXXXXXXXXXXXXXXXXXX"
}
Logout by other devices
{
  "other": "XXXXXXXXXXXXXXXXXXXXXXX"
}*/
func Route_User_Logout(r *TopluyoRequest, param *TopluyoParameters) Response {


  other := String(param,"other")
  if(other!=""){
    count := Delete("DELETE FROM `session` WHERE `token` != ? AND `user_id`=?",other,r.UserID())
    return Success(count, "logged out of other the device")
  }


  token := String(param,"token")

  if(token==""){
    token  = r.TopluyoACCESS()
    Delete("DELETE FROM `session` WHERE `token` = ? AND `user_id`=?",token,r.UserID())
    return Success(1, "logged out of the device")
  }else{
    if(len(token)<10){
      return Error(0,"user not found")
    }
    Delete("DELETE FROM `session` WHERE `token` = ?",token)
    return Success(1, "logged out of the device")
  }


}