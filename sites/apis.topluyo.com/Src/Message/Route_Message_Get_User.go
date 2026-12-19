/*
Get messages from user
{
  "user_id": 1
}*/
func Route_Message_Get_User(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not found")
  }
  remote_id := Int(param,"user_id")
  if(remote_id<1){
    return Error(nil,"user not found")
  }
  code := Func_Message_Code(user_id,remote_id) 
  return Success( List_User_Message(code) )
}


func Func_Message_Code(user1 int,user2 int) string{
  if(user1<user2){
    return "u"+ToString(user1)+"-"+ToString(user2)
  }else{
    return "u"+ToString(user2)+"-"+ToString(user1)
  }
}