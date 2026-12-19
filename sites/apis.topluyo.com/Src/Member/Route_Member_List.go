/*
Returns group members
{
  "group_id": 1
}*/
func Route_Member_List(r *TopluyoRequest, param *TopluyoParameters) Response {
  group_id := r.GroupID()

  if(group_id<1){
    return Error(nil,"group not found")
  }

  return Success(List_Member(group_id),"members")
  
}