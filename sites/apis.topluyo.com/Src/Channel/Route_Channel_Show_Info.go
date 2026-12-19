/*
Show channel by group_nick and channel_nick
{
  "group_nick": "TFF",
  "channel_nick": "topluyo-super-ligi"
}
Show channel by channel_id
{
  "channel_id": 17
}*/
func Route_Channel_Show_Info(r *TopluyoRequest, param *TopluyoParameters) Response {
  
  user_id := r.UserID()

  channel_id := Int(param,"channel_id",0)
  if(channel_id==0){
    group_id := r.GroupID()
    if(group_id<1){
      return Error(nil,"group not found")
    }

    channel_nick := String(param,"channel_nick")
    channel_id = SelectInt("SELECT id FROM `channel` WHERE `group_id`=? AND `nick`=?",group_id,channel_nick)
    if(channel_id<1){
      return Error(nil,"channel not found")
    }
  }


  channel := Get_Channel(channel_id)
  if(channel==nil){
    return Error(nil,"channel not found")
  }


  power := Func_Permission_Channel(channel_id,user_id)
  if(power==0){
    return Error(nil,"you have not permission enter this room")
  }


  //@ Market Uygulaması
  if(channel.Type==-20){
    link := SelectString("SELECT `link` FROM `app` WHERE `id`=?",channel.Data)
    if(link!=""){
      search := ""
      search += "topluyo_group_nick=" + SelectString("SELECT `nick` FROM `group` WHERE `id`=?",channel.GroupID)
      if(user_id>0){
        search += "&topluyo_user_nick=" + SelectString("SELECT `nick` FROM `user` WHERE `id`=?",user_id)
        search += "&topluyo_user_image=" + SelectString("SELECT `image` FROM `user` WHERE `id`=?",user_id)
        search += "&topluyo_user_badges=" + SelectString("SELECT `badges` FROM `user` WHERE `id`=?",user_id)
      }else{
        search += "&topluyo_user_nick=guest"
      }
      search += "&topluyo_control_power=" + ToString( Func_Permission_Channel(channel_id,user_id) )
      search += "&topluyo_channel_code=" + md5_hash( "ChannelHash!" + ToString(channel_id) + "Group" + ToString(channel.GroupID) )
      search += "&topluyo_channel_id=" + ToString(channel_id)
      
      link += "#" + search
      return Success(map[string]interface{}{
        "channel": channel,
        "link": link,
        "power": power,
      })
    }
  }

  
  //@ WebUygulaması
  if(channel.Type==10 || channel.Type==20){
    link := channel.Data
    if(link!=""){
      search := ""
      search += "topluyo_group_nick=" + SelectString("SELECT `nick` FROM `group` WHERE `id`=?",channel.GroupID)
      if(user_id>0){
        search += "&topluyo_user_nick=" + SelectString("SELECT `nick` FROM `user` WHERE `id`=?",user_id)
        search += "&topluyo_user_image=" + SelectString("SELECT `image` FROM `user` WHERE `id`=?",user_id)
        search += "&topluyo_user_badges=" + SelectString("SELECT `badges` FROM `user` WHERE `id`=?",user_id)
      }else{
        search += "&topluyo_user_nick=guest"
      }
      search += "&topluyo_control_power=" + ToString( Func_Permission_Channel(channel_id,user_id) )
      search += "&topluyo_channel_code=" + md5_hash( "ChannelHash!" + ToString(channel_id) + "Group" + ToString(channel.GroupID) )
      search += "&topluyo_channel_id=" + ToString(channel_id)
      
      link += "#" + search
      return Success(map[string]interface{}{
        "channel": channel,
        "link": link,
        "power": power,
      })
    }
  }



  
  //@ Metin Kanalları
  if(channel.Type==0 || channel.Type==1){
    posts := List_Post(channel.ID,0,999999999)
    return Success(map[string]interface{}{
      "channel": channel,
      "posts": posts,
      "power": power,
    })
  
  }

  


  //@ Ses Kanalları
  if(channel.Type==2){
    link := ""

    search := ""
    search += "topluyo_group_nick=" + SelectString("SELECT `nick` FROM `group` WHERE `id`=?",channel.GroupID)
    if(user_id>0){
      search += "&topluyo_user_nick=" + SelectString("SELECT `nick` FROM `user` WHERE `id`=?",user_id)
      search += "&topluyo_user_image=" + SelectString("SELECT `image` FROM `user` WHERE `id`=?",user_id)
      search += "&topluyo_user_badges=" + SelectString("SELECT `badges` FROM `user` WHERE `id`=?",user_id)
    }else{
      search += "&topluyo_user_nick=guest"
    }
    search += "&topluyo_control_power=" + ToString( Func_Permission_Channel(channel_id,user_id) )
    search += "&topluyo_channel_code=" + md5_hash( "ChannelHash!" + ToString(channel_id) + "Group" + ToString(channel.GroupID) )
    search += "&topluyo_channel_id=" + ToString(channel_id)
    link = "#" + search

    return Success(map[string]interface{}{
      "channel": channel,
      "link": link,
      "power": power,
    })
  }



  return Error(nil,"channel has not link")  
}