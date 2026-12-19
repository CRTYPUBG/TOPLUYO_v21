/*
List of group badges by group_id
{
  "group_id": 1,
}
List of group badges by group_nick
{
  "group_nick": "Destek"
}*/
func Route_Badge_List(r *TopluyoRequest, param *TopluyoParameters) Response {
  group_id := r.GroupID()
  
  if(group_id<0){
    return Error(0,"group not found")
  }
  list := List_Badge(group_id)
  return Success( list , ">badges."+ToString(group_id))
}