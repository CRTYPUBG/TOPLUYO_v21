/*
Returns messages
{
  "user_id": 1
}*/
func Route_Message_Get(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not found")
  }
  remote_id := Int(param,"user_id")
  if(remote_id<1){
    return Error(nil,"user not found")
  }
  code := Func_Message_Code(user_id,remote_id) 
  messages := List_User_Message(code)
  users    := List_Users(JoinInt([]int{user_id, remote_id}))
  response := map[string]interface{}{"messages": messages, "users": users}
  
  Update("UPDATE `message` SET `seen`=1 WHERE `target_user_id`=? AND `source_user_id`=?", user_id,remote_id)

  

  first_user2remote := First(List_Messages(user_id,remote_id))
  first_remote2user := First(List_Messages(remote_id,user_id))
  if(first_user2remote!=nil){
    defer Signal(0,0,user_id,"=$messages.u"+ToString(remote_id)+" " + ToJson( first_user2remote ) )
  }
  if(first_remote2user!=nil){
    defer Signal(0,0,remote_id,"=$messages.u"+ToString(user_id)+" " + ToJson( first_remote2user ) )
  }


  return Success( response )
}


