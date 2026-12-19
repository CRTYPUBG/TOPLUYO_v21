/*
Give badge to user by badge_id and user_id
{
  "badge_id":X,
  "user_id":Y
}*/
func Route_Badge_Give(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id    := r.UserID()
  badge_id   := Int(param,"badge_id")
  target_id  := Int(param,"user_id")
  badge := Get_Badge(badge_id)
  if(badge==nil){
    return Error(0,"badge not found")
  }
  if(Func_Permission_Power(badge.GroupID,user_id).Group==0){
    return Error(0,"permission denied")
  }
  target_id = SelectInt("SELECT id FROM `user` WHERE id=? LIMIT 1",target_id)
  if(target_id==0){
    return Error(0,"user not found")
  }
  hasBadge := SelectInt("SELECT `id` FROM `user` WHERE FIND_IN_SET(?,`badges`) AND `id`=?",badge.ID,target_id)
  if(hasBadge!=0){
    return Error(0,"user already has badge")
  }

  targetPerm := Func_Permission_Power(badge.GroupID,target_id)
  if(targetPerm.IsMember==0){
    return Error(0,"user is not group member")
  }


  tx, err := db.Begin()
  if err != nil {
    return Error(0,"error")
  }
  defer tx.Rollback() // On Error Rollback

  hasBalance := UpdateTX(tx,"UPDATE `badge` SET `used`=`used`+1 WHERE `id`=? AND `total`>`used`",badge.ID)
  if(hasBalance==0){
    return Error(0,"badge balance not enough")
  }
  
  UpdateTX(tx,"UPDATE `user` SET `badges` = CONCAT_WS(',', NULLIF(`badges`, ''), ?) WHERE `id` = ?",badge.ID,target_id)
  UpdateTX(tx,"UPDATE `badge` SET `user_ids` = CONCAT_WS(',', NULLIF(`user_ids`, ''), ?) WHERE `id` = ?",target_id,badge.ID)

  
  tx.Commit() // Success Commit

  Insert("INSERT INTO `badge_log` (user_id,group_id,badge_id) VALUES(?,?,?)",target_id,badge.GroupID,badge_id)

  return Success( 1 )
}