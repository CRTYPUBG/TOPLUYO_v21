/*
Sending a request for join group by group_id
{
  "group_id": 1
}*/
func Route_Group_Join(r *TopluyoRequest, param *TopluyoParameters) Response {
  group_id := r.GroupID()
  if(group_id<1){
    return Error(nil,"group not found")
  }
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not found")
  }

  is_member_joined := Model_Member(group_id,user_id)
  if(is_member_joined!=nil){
    return Error(nil,"you are already member")
  }

  var founded_id int
  var everyone_member int
  db.QueryRow("SELECT `id`,`everyone_member` FROM `group` WHERE `id`=?",group_id).Scan(&founded_id,&everyone_member)
  if(founded_id<1){
    return Error(nil,"group not found")
  }

  if(everyone_member==1){
    response := Add_Member(group_id,user_id,"","")
    if(response>0){
      go Signal(group_id,0,0,">groups."+IntegerToString(group_id)+".$member."+IntegerToString(user_id) +" "+ToJson( Model_Member(group_id,user_id) ) )
      go Signal(0,0,user_id,"?mygroups /!api/group/list {} idfy")
      go Signal(0,0,user_id,"?groups."+IntegerToString(group_id)+".>permission /!api/permission/power {\"group_id\":"+IntegerToString(group_id)+"} setify")
      go func(){
        owner_id := SelectInt("SELECT `owner_id` FROM `group` WHERE `id`=?",group_id)
        nid := Add_Notification(owner_id,"member_joined",user_id,group_id,0,0,"")
        Push_Notification(nid)
      }()
      go Bot("group/join",group_id,0,0,user_id,0,"")
      go UpdateGroupReadOnlyMemberCount(group_id)
      return Success(response,"you are joined to group")
    }
  }else{
    user_is_join_request_maded := Model_Group_JoinListUser(group_id,user_id)
    if(user_is_join_request_maded!=nil){
      return Error(0,"you already join request sended")
    }
    response := Add_Group_JoinList(group_id,user_id)
    if(response>0){
      go Signal(group_id,0,0,">groups."+IntegerToString(group_id)+".$joinlist."+IntegerToString(user_id) +" "+ToJson( Model_Group_JoinListUser(group_id,user_id) ) )
      return Success(response,"group join request sended")
    }
  }
  return Error( nil,"a problem occurred")
}



func UpdateGroupReadOnlyMemberCount(group_id int) int{
  return Update("UPDATE `group` g SET g.readonly_member_count = (SELECT COUNT(*) FROM `member` m WHERE m.`group_id`=g.`id` AND `block`=0) WHERE g.`id`=?",group_id)
}