/*
Add a bumote by post_id
{
  "post_id": 7654,
  "code":"",
}*/
func Route_Post_Bumote(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id    := r.UserID()
  if(user_id<1){
    return Error(nil,"user not found")
  }

  post_id := Int(param,"post_id")
  if(post_id<1){
    return Error(nil,"post not found")
  }
  channel_id := SelectInt("SELECT `channel_id` FROM `post` WHERE `id`=? LIMIT 1",post_id)
  
  if(channel_id<1){
    return Error(nil,"channel not found")
  }
  group_id   := SelectInt("SELECT `group_id` FROM `channel` WHERE `id`=? LIMIT 1",channel_id)

  code       := String(param,"code")
  if(code==""){
    return Error(nil,"code can not be empty")
  }
  
  access     := Func_Permission_Channel(channel_id,user_id)
  if(access & 1 == 0){
    return Error(nil, "permission denied")
  }

  bot_id     := SelectInt("SELECT `user_id`    FROM `post` WHERE `id`=? LIMIT 1",post_id)
  
  go Bot("post/bumote",group_id,channel_id,post_id,user_id,bot_id,code)

  return Success(1)
}