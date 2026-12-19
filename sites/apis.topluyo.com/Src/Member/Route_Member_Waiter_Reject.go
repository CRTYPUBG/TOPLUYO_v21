/*
Reject member from join list by user_id
{
  "group_id": 9,
  "user_id" : 18
}*/
func Route_Member_Waiter_Reject(r *TopluyoRequest, param *TopluyoParameters) Response {
 
  user_id := r.UserID()
  if(user_id<1){
    return Error(0,"user not found")
  }

  group_id := r.GroupID()
  if(group_id<1){
    return Error(0,"group not found")
  }

  member_id := Int(param,"user_id")
  if(member_id<1){
    return Error(0,"member not found")
  }

  power := Func_Permission_Power(group_id,user_id)
  if(power.Member==0){
    return Error(0,"permission error")
  }
  
  model_group_joinlistuser := Model_Group_JoinListUser(group_id,member_id)
  if(model_group_joinlistuser==nil){
    return Error(nil,"user has not sent a request to join the group")
  }


  response := Delete("DELETE FROM `group_joinlist` WHERE `user_id`=? AND `group_id`=?",member_id,group_id)
  
  
  defer Signal(group_id,0,0,"-groups."+IntegerToString(group_id)+".$joinlist."+IntegerToString(member_id))
  
  return Success(response, "member rejected")
}