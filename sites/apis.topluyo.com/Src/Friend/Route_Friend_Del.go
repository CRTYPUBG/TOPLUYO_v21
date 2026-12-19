/*
Remove friend by user_id
{
  "user_id": 1
}*/
func Route_Friend_Del(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not logined")
  }

  remote_id := Int(param,"user_id")
  if(remote_id<1){
    return Error(nil,"user not found")
  }

  response := Delete("DELETE FROM `follow` WHERE (source_id=? AND target_id=?) OR (target_id=? AND source_id=?)",
    user_id,remote_id,user_id,remote_id)


  defer Signal(0,0,user_id,"-friends."+IntegerToString(remote_id))
  defer Signal(0,0,remote_id,"-friends."+IntegerToString(user_id))
  defer Signal(0,0,remote_id,"-$waiting_list." + ToString(user_id) )
  defer Signal(0,0,user_id,"-$waiting_list." + ToString(remote_id) )
  return Success(response)
}