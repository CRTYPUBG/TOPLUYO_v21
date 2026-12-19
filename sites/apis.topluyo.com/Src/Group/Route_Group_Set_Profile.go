/*
Set group profile by group_id
{
  "group_id": 1,
  "name": "Group Name",
  "image": "https://cdn.topluyo.com/group/XXXXXXXXXXX",
  "description:" "We ❤️ topluyo"
}*/
func Route_Group_Set_Profile(r *TopluyoRequest, param *TopluyoParameters) Response {
  
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil, "user not logined")
  }

  group_id := r.GroupID()
  if(group_id<1){
    return Error(nil,"group not found")
  }

  power := Func_Permission_Power(group_id,user_id)
  if(power.Group==0){
    return Error(nil,"permission error")
  }

  name := String(param,"name")
  if(len(name)<4){
    return Error(nil,"group name must min 4 char")
  }

  description := String(param,"description")

  image := String(param,"image")
  if (strings.HasPrefix(image, "https://cdn.topluyo.com/")==false) {
    return Error(0,"image not found")
  }


  response := Update("UPDATE `group` SET `name`=?, `description`=?, `image`=? WHERE `id`=?",name,description,image,group_id)

  if(response!=0){
    signal := ">groups."+IntegerToString(group_id)+".name \"" + name +"\"\n"
    signal += ">groups."+IntegerToString(group_id)+".description \"" + description +"\"\n"
    signal += ">groups."+IntegerToString(group_id)+".image \"" + image +"\"\n"
    defer Signal(group_id,0,0,signal) 
  }

  return Success(response,"group updated")
}