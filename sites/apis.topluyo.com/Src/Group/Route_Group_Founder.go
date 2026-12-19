/*
Returns group grounder user
{
  "group_id": 1
}*/
func Route_Group_Founder(r *TopluyoRequest, param *TopluyoParameters) Response {
  group_id := r.GroupID()
  if(group_id<1){
    return Error(nil,"group not found")
  }

  owner_id := SelectInt("SELECT `owner_id` FROM `group` WHERE `id`=?",group_id)
  if(owner_id<1){
    return Error(nil,"group not found")
  }
  return Success( Model_Member(group_id,owner_id) )
}