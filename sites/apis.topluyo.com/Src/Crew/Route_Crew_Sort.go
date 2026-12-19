/*
Change crew orders by number
{
  "group_id": 1,
  "crew_ids": "2,3,22,23,21,19,20"
}*/
func Route_Crew_Sort(r *TopluyoRequest, param *TopluyoParameters) Response {
   
  user_id := r.UserID()
  if(user_id<1){
    return Error(0,"user not found")
  }

  group_id := Int(param,"group_id")
  access := Func_Permission_Power(group_id,user_id)
  if(access.Role==0){
    return Error(0,"permission problem")
  }

  crew_ids := String(param,"crew_ids")
  ids := SplitInt(crew_ids)

  for index, id := range ids {
    db.Exec("UPDATE `crew` SET `order` = ? WHERE `id`=? AND `group_id`=?",index,id,group_id)
  }

  defer Signal(group_id,0,0,"crew:"+crew_ids)

  return Success(1)
}