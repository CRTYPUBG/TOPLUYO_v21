/*
Change home page by group_id
{
  "group_id": 99,
  "home": "Hello this is home page content"
}*/
func Route_Group_Set_Home(r *TopluyoRequest, param *TopluyoParameters) Response {
  
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not found")
  }

  group_id := r.GroupID()
  if(group_id<1){
    return Error(nil,"group not found")
  }
  
  power := Func_Permission_Power(group_id,user_id)
  if(power.Group==0){
    return Error(nil,"permission problem")
  }

  home := String(param,"home")
  if(len(home)<140){
    return Error(nil,"homepage text must be at least 140 characters")
  }

  if(len(home)>4096){
    return Error(nil,"homepage text must be at most 1024 characters")
  }

  res := Update("UPDATE `group` SET `home`=? WHERE `id`=?", home, group_id)
  if(res==0){
    //return Error(nil,"problem")
    return Success(nil,"homepage changed")
  }else{
    defer Signal(group_id,0,0,">groups."+IntegerToString(group_id)+".home " + ToJson(home))
    return Success(nil,"homepage changed")
  }
}