/*
Change post by post_id
{
  "post_id": 40076,
  "text": "Naber millet"
}

Change post by channel_id, code
{
  "channel_id": 9999,
  "code": "XXXXXXXXX",
  "text": "Naber millet"
}*/
func Route_Post_Set(r *TopluyoRequest, param *TopluyoParameters) Response {  
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not login")
  }

  post_id := Int(param,"post_id")

  channel_id := Int(param,"channel_id")
  code       := String(param,"code")
  if(channel_id!=0 && code!=""){
    post_id   = SelectInt("SELECT `id` FROM `post` WHERE `code`=? AND `channel_id`=?", code,channel_id)
  }  
  if(post_id<1){
    return Error(nil,"post not found")
  }
  
  text       := strings.Trim(String(param,"text"), " ")
  if(text==""){
    return Error(nil,"text can not be empty")
  }

  var post_user_id int
  var post_channel_id int
  var post_group_id int

  query := "SELECT `post`.`user_id`,`post`.`channel_id`,`channel`.`group_id` FROM `post` LEFT JOIN `channel` ON `channel`.`id`=`post`.`channel_id`  WHERE `post`.`id`=? LIMIT 1;"
  err := db.QueryRow(query,post_id).Scan(&post_user_id,&post_channel_id,&post_group_id)
  if(err!=nil){
    return Error(nil,"post not found")
  }
  
  access := Func_Permission_Channel(post_channel_id,user_id)
  if(access & 4 > 0 || user_id==post_user_id){
    post := Get_Post(post_id)
    Insert("INSERT INTO `post_log` (post_id,user_id,editor_user_id,text) VALUES(?,?,?,?)",
                                    post_id,post.UserID,user_id,post.Text)
    res,_ := db.Exec("UPDATE `post` SET `text`=?, `editor_user_id`=? WHERE `id`=? AND `hide`=0", text, user_id, post_id)
    if(res!=nil){
      id,_ := res.RowsAffected()
      defer Signal(0,post_channel_id,0,"=$post."+ToString(post_channel_id)+"."+ToString(post_id) + " " + ToJson(Model_Post(post_id)) )
      return Success( id, "post updated" )
    }
  }else{
    return Error(nil,"permission denied")
  }
  return Error(nil,"unknown problem")
}