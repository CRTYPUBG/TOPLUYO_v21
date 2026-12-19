/*
Add friend or accept friend request by user_id
{
  "user_id": 1
}*/
func Route_Friend_Add(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not logined")
  }

  remote_id := Int(param,"user_id")
  if(remote_id<1){
    return Error(nil,"user not found")
  }

  if(remote_id==user_id){
    return Success(nil,"we are happy you are friend with you")
  }

  remote_user := SelectInt("SELECT id FROM `user` WHERE id=?",remote_id)
  if(remote_user==0){
    return Error(nil,"user not found")
  }

  //! ENGELLENDI MI KONTROL ET
  blocked := SelectInt("SELECT `target_id` FROM `block` WHERE `target_id`=? AND `user_id`=?", user_id, remote_user)
  if(blocked>0){
    return Error(nil,"user has blocked you")
  }

  blocked = SelectInt("SELECT `target_id` FROM `block` WHERE `target_id`=? AND `user_id`=?", remote_user, user_id)
  if(blocked>0){
    return Error(nil,"you has blocked user")
  }

  source_id := SelectInt("SELECT `source_id` FROM `follow` WHERE (source_id=? AND target_id=?) OR (target_id=? AND source_id=?)",
    user_id,remote_id,user_id,remote_id)
  
  if(source_id==0){
    if( SelectInt("SELECT COUNT(*) as 'c' FROM `follow` WHERE source_id=? AND accept=0",user_id) > 10 ){
      return Error(nil,"maximum waiting list")
    }
    response := Insert("INSERT INTO `follow` (source_id,target_id) VALUES(?,?)",user_id,remote_id)
    defer Signal(0,0,remote_id,">friends."+IntegerToString(user_id) + " " + ToJson(Model_Friend_Status(remote_id,user_id)) )
    defer Signal(0,0,user_id,">friends."+IntegerToString(remote_id) + " " + ToJson(Model_Friend_Status(user_id,remote_id)) )
    defer Signal(0,0,remote_id,">$waiting_list." + ToString(user_id) + " " + ToJson( Last(List_User_Waiting_List(remote_id)) ) )
    defer Signal(0,0,user_id,">$waiting_list." + ToString(remote_id) + " " + ToJson( Last(List_User_Waiting_List(user_id)) ) )
    return Success( response, "friend request sended")
  }else if(source_id==remote_id){ 
    response := Update("UPDATE `follow` SET `accept`=1 WHERE `source_id`=? AND `target_id`=?",remote_id,user_id)
    defer Signal(0,0,remote_id,">friends."+IntegerToString(user_id) + " " + ToJson(Model_Friend_Status(remote_id,user_id)) )
    defer Signal(0,0,user_id,">friends."+IntegerToString(remote_id) + " " + ToJson(Model_Friend_Status(user_id,remote_id)) )
    defer Signal(0,0,user_id,"-$waiting_list." + ToString(remote_id) )
    defer Signal(0,0,remote_id,"-$waiting_list." + ToString(user_id) )
    return Success( response, "friend request accepted")
  }
  return Success( 0, "friend request already sended" )
}