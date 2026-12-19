/*
Return member by user_id
{
  "group_id": 1,
  "user_id": 1
}
Return member by nick name
{
  "group_id": 1,
  "user_nick": "hasandelibas"
}*/
func Route_Member_Get(r *TopluyoRequest, param *TopluyoParameters) Response {
  
  user_nick := String(param,"user_nick")
  var user_id int
  if(user_nick!=""){
    user_id = SelectInt("SELECT `id` FROM `user` WHERE `nick`=?",user_nick)
  }else{
    user_id = Int(param,"user_id")
  }
   

  if(user_id<1){
    return Error(0,"user not found")
  }

  
  group_id := Int(param,"group_id")
  if(group_id<0){ 
    return Error(0,"group not found")
  }

  return Success( Model_Member(group_id,user_id) )

}