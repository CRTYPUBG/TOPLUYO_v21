/*
Block user from by user_id
{
  "user_id": 1712
}*/
func Route_User_Block(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id  := r.UserID()
  if(user_id<1){
    return Error(nil, "user not logined")
  }

  target_user_id := Int(param,"user_id")
  if(target_user_id<1){
    return Error(nil,"user not found")
  }

  if(user_id==target_user_id){
    return Error(nil,"system error")
  }

  target_user := SelectInt("SELECT `id` FROM `user` WHERE `id`=?",target_user_id)
  if(target_user==0){
    return Error(nil,"user not found")
  }

  response := Insert("INSERT INTO `block` (`user_id`,`target_id`) VALUES (?,?)",user_id,target_user_id)

  // Remove FriendShips
  Delete("DELETE FROM `follow` WHERE (source_id=? AND target_id=?) OR (target_id=? AND source_id=?)", user_id,target_user_id,user_id,target_user_id)
  defer Signal(0,0,user_id,"-friends."+IntegerToString(target_user_id))
  defer Signal(0,0,target_user_id,"-friends."+IntegerToString(user_id))

  defer Signal(0,0,user_id,"?blocked /!api/user/blocked/users {} idfy")
  return Success(response, "user blocked")
}