/*
*/
func Push_Notification(notification_id int){
  notifications := List_Notification(notification_id,0,0)
  if(len(notifications)==0){
    return
  }
  var notification Struct_List_Notification = notifications[0]
  Fix_Notification(&notification)
  Signal(0,0,notification.UserID,"=$notification."+ToString(notification_id)+ " " + ToJson(notification))
  var push Struct_PushNotification
  push.Title = notification.Text
  push.Body  = notification.Text
  push.Icon  = notification.Image
  push.Url   = notification.Link

  user := Model_Private_User(notification.UserID)
  var send_notify bool = false
  if(notification.Type=="mention" && user.EnableNotificationMention==1){
    send_notify = true
    push.Title = Lang("$0 mentioned you in $1",user.Lang,ParseParameters(notification.Parameters))
  }
  if(notification.Type=="turbo_gift" && user.EnableNotificationTurbo==1){
    send_notify = true
  }
  if(notification.Type=="turbo_transfer" && user.EnableNotificationTurbo==1){
    send_notify = true
  }
  if(notification.Type=="friend_join" && user.EnableNotificationFriendship==1){
    send_notify = true
  }
  if(notification.Type=="member_joined"){
    send_notify = true
    push.Title = Lang("new user in $1",user.Lang,ParseParameters(notification.Parameters))
    push.Body  = ParseParameters(notification.Parameters)[0]
  }
  if(notification.Type=="member_accept"){
    push.Title = ParseParameters(notification.Parameters)[0]
    push.Body = "Artık bu gruba üyesin"
  }

  if(send_notify==true){
    Send_Notification_ToUser(notification.UserID, &push)
  }
}


func CreateFCMSubscription(token string) *webpush.Subscription {
  keys := strings.Split(token,";;")
  return &webpush.Subscription{
    Endpoint: keys[0],
    Keys: webpush.Keys{
        P256dh: keys[1],  // FCM için yok
        Auth:   keys[2],  // FCM için yok
    },
  }
}

type Struct_PushNotification struct{
  Title string  `json:"title"`   
  Body  string  `json:"body"`
  Icon  string  `json:"icon"`
  Url   string  `json:"url"`
}


func Send_Notification_ToUser(user_id int, message *Struct_PushNotification) {
  for _,i := range SelectInts("SELECT `id` FROM `session` WHERE `user_id`=? AND push_endpoint!='' ",user_id){
    Send_Notification_ToSession(i, message)
  }
}

func Send_Notification_ToSession(session_id int, message *Struct_PushNotification) {
  session := Get_Session(session_id)
  
  jsonPayload, _ := json.Marshal(message)
  subscription := CreateFCMSubscription(session.PushEndpoint)

  resp, err := webpush.SendNotification(
    jsonPayload,
    subscription,
    &webpush.Options{
      Subscriber:      "mailto:[email protected]",
      VAPIDPublicKey:  session.VapidPublicKey,
      VAPIDPrivateKey: session.VapidPrivateKey,
      TTL:             60,
    },
  )

  if err != nil {
    log.Println("Push error:", err)
  }
  defer resp.Body.Close()
}
