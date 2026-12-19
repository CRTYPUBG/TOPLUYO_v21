/*
Install app to group
{
  "app_id": 20,
  "group_id": 999
}*/
func Route_Market_App_Install(r *TopluyoRequest, param *TopluyoParameters) Response {
  
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not found")
  }

  app_id := Int(param,"app_id")
  if(app_id<1){
    return Error(nil,"app not found")
  }
  app_id = SelectInt("SELECT id FROM app WHERE (verify=1 OR user_id=? ) AND id=?",user_id,app_id)
  if(app_id<1){
    return Error(nil,"app not found")
  }

  group_id := Int(param,"group_id")
  if(group_id<1){
    return Error(nil,"group not found")
  }
  app := Get_App(app_id)

  if(app==nil){
    return Error(nil,"app not found")
  }


  if(app.AppTypeID==11){
    
    is_member_joined := Model_Member(group_id,app.UserID)
    if(is_member_joined!=nil){ return Error(nil,"bot are already installed") }
    
    var founded_id int
    var everyone_member int
    db.QueryRow("SELECT `id`,`everyone_member` FROM `group` WHERE `id`=?",group_id).Scan(&founded_id,&everyone_member)
    if(founded_id<1){ return Error(nil,"group not found") }

    if(everyone_member==1){
      response := Add_Member(group_id,app.UserID,"","")
      if(response>0){
        go Signal(group_id,0,0,">groups."+IntegerToString(group_id)+".$member."+IntegerToString(app.UserID) +" "+ToJson( Model_Member(group_id,app.UserID) ) )
        go Signal(0,0,app.UserID,"?mygroups /!api/group/list {} idfy")
        go Signal(0,0,app.UserID,"?groups."+IntegerToString(group_id)+".>permission /!api/permission/power {\"group_id\":"+IntegerToString(group_id)+"} setify")
        go func(){
          owner_id := SelectInt("SELECT `owner_id` FROM `group` WHERE `id`=?",group_id)
          nid := Add_Notification(owner_id,"member_joined",app.UserID,group_id,0,0,"")
          Push_Notification(nid)
        }()
        go Bot("group/join",group_id,0,0,app.UserID,0,"")
        go UpdateGroupReadOnlyMemberCount(group_id)
        return Success(response,"you are joined to group")
      }
    }else{
      user_is_join_request_maded := Model_Group_JoinListUser(group_id,app.UserID)
      if(user_is_join_request_maded!=nil){
        return Error(0,"you already join request sended")
      }
      response := Add_Group_JoinList(group_id,app.UserID)
      if(response>0){
        go Signal(group_id,0,0,">groups."+IntegerToString(group_id)+".$joinlist."+IntegerToString(app.UserID) +" "+ToJson( Model_Group_JoinListUser(group_id,user_id) ) )
        return Success(response,"group join request sended")
      }
      return Error(nil)
    }














  }else{
    group_id = SelectInt("SELECT `id` FROM `group` WHERE `owner_id`=? AND `id`=?",user_id,group_id)
      if(group_id<1){
      return Error(nil,"group not found")
    }
    channel_id := Add_Channel(Nickify(app.Name),app.Name,"","#000000","",-20,group_id,ToString(app_id),"-1","","","","","","","","")
    if(channel_id==0){
      return Error(nil,"app already installed into group")
    }
    return Success(channel_id,"app installed into group")
  }

  return Error(nil)
}