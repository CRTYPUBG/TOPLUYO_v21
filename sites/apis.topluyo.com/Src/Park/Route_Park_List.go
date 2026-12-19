/*
List data by channel_id, key
{
  "channel_id": 21688,
  "key": "*"
}
List data by channel_id, key
{
  "channel_id": 21688,
  "key": "team"
}*/
func Route_Park_List(r *TopluyoRequest, param *TopluyoParameters) Response {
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

  key       := String(param,"key", "*")
  access     := Func_Permission_Channel(channel_id,user_id)
  if(access & 1 == 0){
    return Error(nil, "permission denied")
  }


  //target_id := Int(param,"user_id")
  var response string
  if(key=="*"){
    response = SelectCSVDB(dbPark,"SELECT `park`.*, `user`.name as user_name, `user`.nick as user_nick, `user`.image as user_image FROM park LEFT JOIN `db`.`user` ON park.user_id = `user`.id WHERE `park`.channel_id=? LIMIT 128",channel_id)
  }else{
    response = SelectCSVDB(dbPark,"SELECT `park`.*, `user`.name as user_name, `user`.nick as user_nick, `user`.image as user_image FROM park LEFT JOIN `db`.`user` ON park.user_id = `user`.id WHERE `channel_id`=? AND `key`=? LIMIT 128",channel_id,key)
  }


  return Success(response,"=$park."+ToString(channel_id))
}