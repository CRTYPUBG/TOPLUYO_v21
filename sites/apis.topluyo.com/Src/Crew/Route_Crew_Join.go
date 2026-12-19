/*
Join into Crew by crew_id
{
  "crew_id": 1
}*/
func Route_Crew_Join(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(0,"user not found")
  }

  crew_id := Int(param,"crew_id")
  if(crew_id<1){
    return Error(0,"crew not found")
  }

  crew := Get_Crew(crew_id)
  if(crew==nil){
    return Error(0,"crew not found")
  }

  if(Limiter("crew/join",user_id,5,10)==false){
    return Error(0,"rate limit error")
  }

  member := Model_Member_From_GroupID(crew.GroupID,user_id)
  if(member==nil){
    return Error(0,"your membership not found")
  }

  var crew_ids_string string
  db.QueryRow("SELECT GROUP_CONCAT(`id` ORDER BY `id` SEPARATOR ',') AS ids FROM `crew` WHERE FIND_IN_SET( `id`, (SELECT `crew_ids` FROM `member` WHERE `group_id`=? AND `user_id`=? ))",member.GroupID,user_id).Scan(&crew_ids_string)

  crew_ids := SplitInt(crew_ids_string)
  crew_ids = append(crew_ids,crew_id)
  
  Set_Member(member.ID,member.GroupID,user_id,member.RoleIDS,JoinInt(crew_ids))
  

  //defer Signal(member.GroupID,0,0,"groups/"+IntegerToString(member.GroupID)+"/$crew/"+IntegerToString(crew_id)+"/$member+"+IntegerToString(user_id) + " " + ToJson(Model_Member(member.GroupID,user_id)) )
  model_member := ToJson(Model_Member(member.GroupID,user_id))
  signal := ">groups."+IntegerToString(member.GroupID)+".$crew."+IntegerToString(crew_id)+".$member."+IntegerToString(user_id)+" "+ model_member + "\n"
  signal += ">groups."+IntegerToString(member.GroupID)+".$member."+IntegerToString(user_id) + " " + model_member +"\n"
  defer Signal(member.GroupID,0,0,signal)

  return Success( crew_ids )
}