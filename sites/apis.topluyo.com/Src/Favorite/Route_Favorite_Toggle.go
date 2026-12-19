/*
Toggle channel in my favorite list by channel_id
{
  "channel_id": 1
}*/
func Route_Favorite_Toggle(r *TopluyoRequest, param *TopluyoParameters) Response {
  
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not found")
  }

  channel_id := Int(param,"channel_id")
  if(channel_id<1){
    return Error(nil,"channel not found")
  }

  channel_id = SelectInt("SELECT `id` FROM `channel` WHERE `id`=?",channel_id)
  if(channel_id<1){
    return Error(nil,"channel not found")
  }
  
  favorite := SelectInt("SELECT `user_id` FROM `favorite` WHERE `user_id`=? AND `channel_id`=?",user_id,channel_id)
  if(favorite>0){
    response := Delete("DELETE FROM `favorite` WHERE `user_id`=? AND `channel_id`=?",user_id,channel_id)
    defer Signal(0,0,user_id,"-$favorite."+IntegerToString(channel_id))
    return Success(response,"favorite removed")
  }else{
    response := Insert("INSERT INTO `favorite` (`user_id`,`channel_id`) VALUES(?,?)",user_id,channel_id)
    defer Signal(0,0,user_id,">$favorite."+IntegerToString(channel_id) + " " + ToJson(Model_Favorite(user_id, channel_id)) )
    return Success(response,"favorite added")
  }

}