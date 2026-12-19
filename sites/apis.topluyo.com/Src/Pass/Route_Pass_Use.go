/*
Use "pass_code" for getting user {id,nick,name,image} properties
{
  "pass_code": "0123456789ABCDEF0123456789ABCDEF0123456789ABCDEF"
}*/
func Route_Pass_Use(r *TopluyoRequest, param *TopluyoParameters) Response {

  pass_code := String(param,"pass_code")
  if(len(pass_code)<64){
    return Error(nil,"'pass_code' parameter not found")
  }

  Delete("DELETE FROM `pass` WHERE `created_at` < NOW() - INTERVAL 1 MINUTE")
  target_id := SelectInt("SELECT user_id FROM `pass` WHERE `pass_code`=?",pass_code)
  if(target_id<1){
    return Error(0,"user not found")
  }
  
  user := Model_Public_User_From_ID(target_id)
  response := map[string]interface{}{
    "id": user.ID,
    "nick": user.Nick,
    "name": user.Name,
    "image": user.Image,
  }

  return Success(response)
}