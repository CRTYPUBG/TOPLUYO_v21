/*
Add a data to park by channel_id, key, value
{
  "channel_id": 21688,
  "key": "team",
  "val": "GEN"
}*/
func Route_Park_Set(r *TopluyoRequest, param *TopluyoParameters) Response {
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

  key       := String(param,"key")
  val       := String(param,"val")

  access     := Func_Permission_Channel(channel_id,user_id)
  if(access & 2 == 0){
    return Error(nil, "permission denied")
  }

  parkID := SelectIntDB(dbPark,"SELECT `id` FROM `park` WHERE `channel_id`=? AND `user_id`=? AND `key`=?",channel_id,user_id,key)
  if(parkID==0){
    // New Value
    id := InsertDB(dbPark,"INSERT INTO `park` (`channel_id`,`user_id`,`key`,`val`) VALUES (?,?,?,?)", channel_id,user_id,key,val)
    if(id!=0){
      //user := Model_Private_User(user_id)
      //data := "{\"user_id\":"+ ToJson(user_id) + ",\"user_name\":"+ ToJson(user.Name) + ",\"user_nick\":" + ToJson(user.Nick) + ",\"user_image\":"+ ToJson(user.Image) +",\"key\":"+ToJson(key)+",\"val\":"+ToJson(val)+"}"
      //go Signal(0,channel_id,0,"=$park."+ToString(channel_id)+"."+ToString(id) + " " + data )
      data := SelectCSVDB(dbPark,"SELECT `park`.*, `user`.name as user_name, `user`.nick as user_nick, `user`.image as user_image FROM park LEFT JOIN `db`.`user` ON park.user_id = `user`.id WHERE `park`.id=?",id)
      go Signal(0,channel_id,0,"=$park."+ToString(channel_id)+"."+ToString(id) + " " + ToJson(data) )
      return Success(id)
    }else{
      return Error(0)
    }
  }else{
    // Set Value
    changed := UpdateDB(dbPark,"UPDATE `park` SET `val`=? WHERE `channel_id`=? AND `user_id`=? AND `key`=?",val,channel_id,user_id,key)
    if(changed!=0){
      //user := Model_Private_User(user_id)
      //data := "{\"user_id\":"+ ToJson(user_id) + ",\"user_name\":"+ ToJson(user.Name) + ",\"user_nick\":" + ToJson(user.Nick) + ",\"user_image\":"+ ToJson(user.Image) +",\"key\":"+ToJson(key)+",\"val\":"+ToJson(val)+"}"
      //go Signal(0,channel_id,0,"=$park."+ToString(channel_id)+"."+ToString(parkID) + " " + data )
      data := SelectCSVDB(dbPark,"SELECT `park`.*, `user`.name as user_name, `user`.nick as user_nick, `user`.image as user_image FROM park LEFT JOIN `db`.`user` ON park.user_id = `user`.id WHERE `park`.id=?",parkID)
      go Signal(0,channel_id,0,"=$park."+ToString(channel_id)+"."+ToString(parkID) + " " + ToJson(data) )
      return Success(changed)
    }
    return Success(0)
  }


  
  return Error(0)

}