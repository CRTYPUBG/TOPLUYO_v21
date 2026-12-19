/*
Send message 
{
  "user_id" : 5,
  "message" : "Hello !"
}*/
func Route_Message_Send(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not logined")
  }

  if(!Limiter("message/send/",user_id,10,10)){
    return Error(nil,"rate limit error")
  }

  message := String(param,"message")
  if(message==""){
    return Error(nil,"message can not be empty")
  }

  remote_id := Int(param,"user_id")
  if(remote_id>0){
    
    // Kullanıcı Var Mı?
    target_user := Model_Private_User(remote_id)
    if(target_user==nil){return Error(nil,"user not found")}
    
    if(user_id!=11){ // @mod
      // Kullanıcı Seni Engelledi Mi?
      is_blocked := SelectInt("SELECT `id` FROM `block` WHERE `target_id`=? AND `user_id`=?", user_id, remote_id)
      if(is_blocked>0){ return Error(nil,"user blocked you") }

      is_bot         := strings.HasPrefix(target_user.Nick,"bot") || strings.HasSuffix(target_user.Nick,"bot")
      accept_message := target_user.EveryoneMessage
      is_friend := Func_Is_Friend(user_id,remote_id)
      ///! BURASI GEÇİCİ OLARAK ATLANIYOR
      is_friend = 1
      first_message_from_remote := SelectInt("SELECT `id` FROM `message` WHERE `target_user_id`=? AND `source_user_id`=? LIMIT 1", user_id, remote_id )
      if(is_bot==false && accept_message==0 && is_friend==0 && first_message_from_remote==0){ 
        return Error(nil,"user accept message only friends")
      }
    }

    //+ Burada Mesaj Gönderiyoruz
    code := Func_Message_Code(remote_id,user_id)
    id := Add_Message(user_id,remote_id,code,message,"")
    
    if(strings.HasPrefix(target_user.Nick,"bot") || strings.HasSuffix(target_user.Nick,"bot")){
      go Bot("message/send",0,remote_id,0,user_id,0,message)
    }

    //! Signal Gönderme
    message_json := ToJson(Model_User_Message(id))
    go Signal(0,0,remote_id,"+messages.u"+ToString(user_id)+".messages "+message_json)
    go Signal(0,0,user_id,"+messages.u"+ToString(remote_id)+".messages "+message_json)

    
    
    go Signal(0,0,user_id,"=$messages.u"+ToString(remote_id)+" " + ToJson( List_Messages(user_id,remote_id)[0] ) )
    go Signal(0,0,remote_id,"=$messages.u"+ToString(user_id)+" " + ToJson( List_Messages(remote_id,user_id)[0] ) )


    go func(){
      enable_notification_message := SelectInt("SELECT `enable_notification_message` FROM `user` WHERE id=? LIMIT 1",remote_id)
      if(enable_notification_message==1){
        var push Struct_PushNotification
        push.Body = message
        me_user := Model_Private_User(user_id)
        push.Title = me_user.Name + ":"
        push.Icon = me_user.Image
        //! BURADAYA LINK GELECEK
        Send_Notification_ToUser(remote_id,&push)
      }
    }()

    
    Fix_Message()
    return Success(id)
  }

  return Error(nil)
}


func substring(str string, start int, end int) string {
	if end > len(str) {
		end = len(str)
	}
	return str[start:end]
}