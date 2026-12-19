/*
Return post by post_id
{
  "post_id": 19777
}*/
func Route_Post_Get(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  
  post_id := Int(param,"post_id")
  if(post_id<1){
    return Error(nil,"post not found")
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
  if(access>0){
    return Success(Get_Post(post_id))
  }else{
    return Error(nil,"permission problem")
  }
}