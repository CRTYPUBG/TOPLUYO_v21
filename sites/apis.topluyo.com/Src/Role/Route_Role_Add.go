/*
Create a new role in group
{
  "group_id"     : 1,
  "name"         : "Role Name",
  "color"        : "#F2B233",
  "power_group"  : 0,
  "power_role"   : 0,
  "power_channel": 0,
  "power_post"   : 0,
  "power_member" : 0,
  "power_room"   : 0,
  "power_team"   : 0,
  "power_mention": 0
}*/
func Route_Role_Add(r *TopluyoRequest, param *TopluyoParameters) Response {
  
  user_id := r.UserID()
  if(user_id<1){
    return Error(0,"user not found")
  }
  
  group_id := Int(param,"group_id")
  if(group_id<0){ 
    return Error(0,"group not found")
  }

  access := Func_Permission_Power(group_id,user_id)
  if(access.Role==0){
    return Error(0,"permission problem")
  }

  role_count := SelectInt("SELECT COUNT(`id`) FROM `role` WHERE `group_id`=?",group_id)
  if(role_count>31){
    return Error(nil,"role count can be max 19")
  }

  name := String(param,"name")
  if(len(name)<3){
    return Error(0,"role name length must be at least 3 characters")
  }
  color := String(param,"color")
  image := String(param,"image")
  if ( image != "" && strings.HasPrefix(image, "https://cdn.topluyo.com/")==false) {
    return Error(0,"image not found")
  }

  power_group := Int(param,"power_group")
  power_role  := Int(param,"power_role")
  power_channel := Int(param,"power_channel")
  power_post    := Int(param,"power_post")
  power_member  := Int(param,"power_member")
  power_room    := Int(param,"power_room")
  power_team    := Int(param,"power_team")
  power_mention := Int(param,"power_mention")


  id := Add_Role(name,color,image,group_id,power_group,power_role,power_member,power_channel,power_post,power_room,power_team,power_mention,9999999)

  //defer Signal(group_id,0,0,"groups/"+IntegerToString(group_id)+"/$role+"+IntegerToString(id) )
  defer Signal(group_id,0,0,">groups."+IntegerToString(group_id)+".$role."+IntegerToString(id) + " " + ToJson(Get_Role(id)) )
  return Success(id)
}