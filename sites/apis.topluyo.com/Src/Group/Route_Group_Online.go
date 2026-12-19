/*
Returns online user_ids by group_id
{
  "group_id": 1
}*/
func Route_Group_Online(r *TopluyoRequest, param *TopluyoParameters) Response {
  group_id := r.GroupID()
  if(group_id<1){
    return Error(nil,"group not found")
  }
  //query := "SELECT GROUP_CONCAT(`online`.id ORDER BY `online`.id SEPARATOR ',') AS ids FROM `member` RIGHT JOIN `online` ON `online`.`id` = `member`.`user_id` WHERE `member`.group_id = ?"
  query := "SELECT GROUP_CONCAT( CONCAT(`online`.id,'-',`online`.channel_id) ORDER BY `online`.id SEPARATOR ',') AS ids FROM `member` RIGHT JOIN `online` ON `online`.`id` = `member`.`user_id` WHERE `member`.group_id = ?"
  var response string
  db.QueryRow(query,group_id).Scan(&response)
  return Success( response )
}