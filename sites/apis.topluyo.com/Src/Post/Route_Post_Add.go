/*
Add a post by channel_id
{
  "channel_id": 7654,
  "code":"",
  "text": "Selam millet =)"
}
Add a post in channel
{
  "group_nick": "Destek",
  "channel_nick": "chat",
  "code: "",
  "text": "Selam Millet!"
}*/
func Route_Post_Add(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id    := r.UserID()
  if(user_id<1){
    return Error(nil,"user not found")
  }
  channel_id := Int(param,"channel_id")
  if(channel_id<1){
    group_nick   := String(param,"group_nick")
    channel_nick := String(param,"channel_nick")
    channel_id    = SelectInt("SELECT `channel`.id FROM `channel` LEFT JOIN `group` ON `group`.id=`channel`.group_id WHERE `group`.nick=? AND `channel`.nick=?",group_nick,channel_nick)
  }

  text       := String(param,"text")
  if(text==""){
    return Error(nil,"text can not be empty")
  }
  code := String(param,"code")
  reply_to := Int(param,"reply_to")

  access     := Func_Permission_Channel(channel_id,user_id)
  if(access & 2 == 0){
    return Error(nil, "permission denied")
  }

  

  id := Add_Post(code,text,user_id,channel_id,0)
  if(id!=0){
    if(reply_to>0){
      replied := SelectInt("SELECT `id` FROM `post` WHERE `id`=? AND `channel_id`=? LIMIT 1", reply_to, channel_id)
      if(replied>0){
        Update("UPDATE `post` SET `reply_to`=? WHERE `id`=?", reply_to, id)
      }
    }
    var group_id int
    var group_nick string
    db.QueryRow("SELECT `group`.`id`,`group`.`nick` FROM `channel` LEFT JOIN `group` ON `group`.id=`channel`.group_id WHERE `channel`.`id`=? ", channel_id).Scan(&group_id,&group_nick)
    go Signal(0,channel_id,0,">$post."+ToString(channel_id)+"."+ToString(id) + " " + ToJson(Model_Post(id)) )
    go Mention(user_id,group_id,group_nick,channel_id,id,text)

    if(strings.HasPrefix(text,"!")){
      go Bot("post/add",group_id,channel_id,id,user_id,0,text)
    }

  }



  return Success(id)
}