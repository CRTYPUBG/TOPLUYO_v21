/*
Remove post by post_id
{
  "post_id": 2124 
}*/
func Route_Post_Del(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not login")
  }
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
  if(access & 4 > 0 || user_id==post_user_id){
    res,_ := db.Exec("UPDATE `post` SET `hide`=1 WHERE `id`=?",post_id)
    if(res!=nil){
      id,_ := res.RowsAffected()
      defer Signal(0,post_channel_id,0,"-$post."+ ToString(post_channel_id) +"."+ToString(post_id))
      return Success( id, "post removed" )
    }
  }else{
    return Error(nil,"permission denied")
  }
  return Error(nil,"unknown problem")
}