/*
Returns group teams by group_id
{
  "group_id": 1
}*/
func Route_Team_List(r *TopluyoRequest, param *TopluyoParameters) Response {
  group_id := r.GroupID()
  if(group_id<1){
    return Error(nil,"group not found")
  }
  
  return Success( List_Team(group_id) )
}