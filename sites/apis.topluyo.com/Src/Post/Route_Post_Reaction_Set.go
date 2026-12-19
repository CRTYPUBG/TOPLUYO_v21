/*
Toggle a reaction on a post
{
  "post_id": 12,
  "emoji": "❤️"
}*/
func Route_Post_Reaction_Set(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not found")
  }
  post_id := Int(param,"post_id")
  emoji   := String(param,"emoji")
  if(post_id<1 || emoji==""){
    return Error(nil,"invalid parameters")
  }
  if(len([]rune(emoji))>8){
    return Error(nil,"invalid emoji")
  }
  var channel_id int
  db.QueryRow("SELECT `channel_id` FROM `post` WHERE `id`=? LIMIT 1",post_id).Scan(&channel_id)
  if(channel_id<1){
    return Error(nil,"post not found")
  }
  access := Func_Permission_Channel(channel_id,user_id)
  if(access & 1 == 0){
    return Error(nil,"permission denied")
  }
  exists := SelectInt("SELECT `id` FROM `post_reaction` WHERE `post_id`=? AND `user_id`=? AND `emoji`=? LIMIT 1",post_id,user_id,emoji)
  if(exists>0){
    Update("DELETE FROM `post_reaction` WHERE `id`=?",exists)
  }else{
    if(!Limiter("post/reaction",user_id,30,60)){
      return Error(nil,"rate limit error")
    }
    Insert("INSERT INTO `post_reaction` (`post_id`,`user_id`,`emoji`) VALUES (?,?,?)",post_id,user_id,emoji)
  }
  reactions := List_Post_Reactions(post_id)
  go Signal(0,channel_id,0,">$post."+ToString(channel_id)+"."+ToString(post_id)+".reactions "+ToJson(reactions))
  return Success(reactions)
}
