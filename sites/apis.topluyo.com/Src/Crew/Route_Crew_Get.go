/*
Return crew from crew_id
{
  "crew_id": 1
}*/
func Route_Crew_Get(r *TopluyoRequest, param *TopluyoParameters) Response {
  crew_id := Int(param,"crew_id")
  if(crew_id<1){
    return Error(0,"crew no found")
  }
  crew := Get_Crew(crew_id)
  if(crew==nil){
    return Error(0,"crew not found")
  }
  return Success( crew )
}