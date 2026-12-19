/*
Returns current user private info
{}
Return public user info from id
{ "id": 1 }
Return public user info from nick
{ "nick": "delibas" }*/
func Route_User_Info(r *TopluyoRequest, param *TopluyoParameters) Response {
  param_user_id := Int(param,"id",0)
  if(param_user_id !=0 ){
    user := Model_Public_User_From_ID(param_user_id)
    if(user==nil){
      return Error(nil,"user not found")
    }
    return Success( user ,"users."+IntegerToString(user.ID ))
  }
  
  param_user_nick := String(param,"nick","")
  if(param_user_nick != ""){
    user := Model_Public_User_From_Nick(param_user_nick)
    if(user==nil){
      return Error(nil,"user not found")
    }
    return Success( user, "users."+IntegerToString(user.ID ) )
  }

  user_id := r.UserID()
  if(user_id>0){
    response_user := Model_Private_User(user_id)
    response_user.DATA2fa = "" 
    return Success( response_user ,"user")
  }
  return Error(nil, "user not logined")
}