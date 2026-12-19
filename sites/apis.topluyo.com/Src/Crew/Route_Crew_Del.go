/*
Delete crew from crew_id
{
  "crew_id": 220
}*/
func Route_Crew_Del(r *TopluyoRequest, param *TopluyoParameters) Response {

  user_id := r.UserID()
  if(user_id<1){
    return Error(0,"user not found")
  }

  crew_id := Int(param,"crew_id")
  crew := Get_Crew(crew_id)
  if(crew==nil){
    return Error(0,"crew not found")
  }
  
  access := Func_Permission_Power(crew.GroupID,user_id)
  if(access.Role==0){
    return Error(0,"permission problem")
  }

  Delete_Crew(crew_id)

  defer Signal(crew.GroupID,0,0,"-groups."+IntegerToString(crew.GroupID)+".$crew."+IntegerToString(crew_id))
  defer SQL_Fix_Member_inside_CrewIDS(crew.GroupID)
  return Success( 1 , "crew deleted" )
}