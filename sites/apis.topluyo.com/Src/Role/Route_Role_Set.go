/*
Set role properties from role_id
{
  "role_id"      : 1,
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
func Route_Role_Set(r *TopluyoRequest, param *TopluyoParameters) Response {
  

  user_id := r.UserID()
  if(user_id<1){
    return Error(0,"user not found")
  }
  
  role_id := Int(param,"role_id")
  role := Model_Role_Private(role_id)
  if(role==nil){
    return Error(0,"role not found")
  }

  access := Func_Permission_Power(role.GroupID,user_id)

  if(access.Role==0){
    return Error(0,"permission problem")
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


  rows := Set_Role(role_id,name,color,image,role.GroupID,power_group,power_role,power_member,power_channel,power_post,power_room,power_team,power_mention,role.Order)

  defer Signal(role.GroupID,0,0,">groups."+IntegerToString(role.GroupID)+".$role."+IntegerToString(role.ID) + " " + ToJson(Get_Role(role_id)) )
  
  members := SelectInts("SELECT `user_id` FROM `member` WHERE FIND_IN_SET(?,`role_ids`)",role_id)
  for _,member_id := range members{
    defer Signal(0,0,member_id,"?groups."+IntegerToString(role.GroupID)+".>permission /!api/permission/power {\"group_id\":"+IntegerToString(role.GroupID)+"} setify")
  }

  return Success(rows)
}