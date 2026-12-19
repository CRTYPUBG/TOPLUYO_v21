/*
*/
func Fix_Notification(notification *Struct_List_Notification){
  if(notification.Type=="mention"){
    mention_user := Model_Public_User_From_ID(notification.SourceUserID)
    var parameters []string 
    if(mention_user!=nil){
      parameters = append(parameters, mention_user.Name)
    }

    group := Model_Group_From_ID(notification.SourceGroupID)
    if(group!=nil){
      notification.Image = group.Image
    }

    channel := Get_Channel(notification.SourceChannelID)
    if(channel!=nil){
      notification.Link = "/"+group.Nick +"/" + channel.Nick
      parameters = append(parameters, channel.Nick)
    }
    notification.Parameters = ToJson(parameters)
  }

  if(notification.Type=="turbo_gift"){
    gift_user := Model_Public_User_From_ID(notification.SourceUserID)
    if(gift_user!=nil){
      var parameters []string 
      parameters = append(parameters, gift_user.Name)
      notification.Image = gift_user.Image
      notification.Link = "/@"+gift_user.Nick
      notification.Parameters = ToJson(parameters)
    }
  }

  if(notification.Type=="friend_join"){
    friend_user := Model_Public_User_From_ID(notification.SourceUserID)
    if(friend_user!=nil){
      var parameters []string 
      parameters = append(parameters, friend_user.Name)
      notification.Image = friend_user.Image
      notification.Link = "/@"+friend_user.Nick
      notification.Parameters = ToJson(parameters)
    }
  }

  if(notification.Type=="turbo_transfer"){
    sender_user := Model_Public_User_From_ID(notification.SourceUserID)
    if(sender_user!=nil){
      var parameters []string 
      parameters = append(parameters, sender_user.Name)
      parameters = append(parameters, strconv.FormatFloat( float64(notification.SourcePostID)/float64(1000), 'f', -1, 64) )
      notification.Image = sender_user.Image
      notification.Link = "/@"+sender_user.Nick
      notification.Parameters = ToJson(parameters)
    }
  }

  if(notification.Type=="member_joined"){
    member_user := Model_Public_User_From_ID(notification.SourceUserID)
    group_name := SelectString("SELECT `name` FROM `group` WHERE `id`=? LIMIT 1",notification.SourceGroupID)
    if(member_user!=nil){
      var parameters []string 
      parameters = append(parameters, member_user.Name)
      parameters = append(parameters, group_name)
      notification.Image = member_user.Image
      notification.Link = "/@"+member_user.Nick
      notification.Parameters = ToJson(parameters)
    }
  }

  if(notification.Type=="member_accept"){
    group := Model_Group_From_ID(notification.SourceGroupID)
    if(group!=nil){
      var parameters []string 
      parameters = append(parameters, group.Name)
      notification.Image = group.Image
      notification.Link = "/@"+group.Nick
      notification.Parameters = ToJson(parameters)
    }
  }


}