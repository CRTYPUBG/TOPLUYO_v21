/*
*/
var mentionRegex = regexp.MustCompile(`@([\w]+)`)

func Func_Find_Mention(s string) map[string]bool {
	matches := mentionRegex.FindAllStringSubmatch(s, -1)
	mentions := make(map[string]bool)
	for _, m := range matches {
		if len(m) > 1 {
      mentions[m[1]] = true
		}
	}
	return mentions
}

func Mention(user_id int,group_id int,group_nick string, channel_id int,post_id int,text string){
  text = substring(text,0,250)
  var mentions map[string]bool = Func_Find_Mention(text)
  var everyone_used bool = false
  for mention,_ := range mentions{
    if(mention=="here" || mention=="everyone" || mention=="millet" || mention=="arkadaşlar"){
      if(everyone_used==true){
        continue
      }
      everyone_used=true
      power := Func_Permission_Power(group_id,user_id)
      if(power.Mention==1){
        Insert("INSERT INTO `notification` (`user_id`, `type`,`source_user_id`,`source_group_id`,`source_channel_id`,`source_post_id`,`text`) " +
          "SELECT `member`.`user_id`,'mention', ?,?,?,?,? " + 
          "FROM `member` WHERE `member`.`group_id`=? AND `block`=0",
          user_id,group_id,channel_id,post_id,text,group_id)
        
        notifications := List_Notification(0,0,post_id)
        for i,_ := range notifications{
          Push_Notification(notifications[i].ID)
        }
      }
    }else{
      if(Limiter("mention",user_id,1,10)){
        target_user_id := UserID_From_Nick(mention)
        if(strings.HasPrefix(mention,"bot") || strings.HasSuffix(mention,"bot")){
          go Bot("post/mention",group_id,channel_id,post_id,user_id,target_user_id,text)
        }
        if(target_user_id>0){
          id := Add_Notification(target_user_id,"mention",user_id,group_id,channel_id,post_id,text)
          Push_Notification(id)
        }
      }
    }
  }
}


