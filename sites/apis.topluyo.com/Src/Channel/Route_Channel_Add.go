/*
Create a new channel in group
{
  "group_id": 1,
  "nick": "new-channel",
  "title": "New Channel",
  "description": "This channel is for example",
  "type": 1,
  "data": "",
  "read_role_ids" : "-1,0",
  "write_role_ids": "0",
  "control_role_ids": "",
  "read_plus_user_ids": "",
  "read_minus_user_ids": "",
  "write_plus_user_ids": "",
  "write_minus_user_ids": "",
  "control_plus_user_ids": "",
  "control_minus_user_ids": ""
}*/
func Route_Channel_Add(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(0,"user not found")
  }
  group_id := Int(param,"group_id")
  if(group_id<1){
    return Error(0,"group not found")
  }

  access := Func_Permission_Power(group_id,user_id)
  if(access.Channel==0){
    return Error(0,"permission denied")
  }
  

  Nick            :=  String(param,"nick")
  Title           :=  String(param,"title")
  Description     :=  String(param,"description")
  Color           :=  String(param,"color")
  Image           :=  String(param,"image")
  Type            :=  Int(param,"type")
  Data            :=  String(param,"data")
  ReadRoleIds     :=  String(param,"read_role_ids")
  WriteRoleIds    :=  String(param,"write_role_ids")
  ControlRoleIds  :=  String(param,"control_role_ids")
  ReadPlusUserIds     :=  String(param,"read_plus_user_ids")
  ReadMinusUserIds    :=  String(param,"read_minus_user_ids")
  WritePlusUserIds     :=  String(param,"write_plus_user_ids")
  WriteMinusUserIds    :=  String(param,"write_minus_user_ids")
  ControlPlusUserIds     :=  String(param,"control_plus_user_ids")
  ControlMinusUserIds    :=  String(param,"control_minus_user_ids")
  
  Nick = Slugify(Nick)
  if(len(Nick)<3){
    return Error(nil,"channel nick must min 3 char")
  }

  log.Println(Image)
  if ( Image != "" && strings.HasPrefix(Image, "https://cdn.topluyo.com/")==false) {
    return Error(0,"image not found")
  }

  id := Add_Channel(Nick,Title,Description,Color,Image,Type,group_id,Data,ReadRoleIds,WriteRoleIds,ControlRoleIds,ReadPlusUserIds,ReadMinusUserIds,WritePlusUserIds,WriteMinusUserIds,ControlPlusUserIds,ControlMinusUserIds)
  //id := Add_Channel(Nick,Title,Description,Color,Image,Type,group_id,ReadRoleIds,WriteRoleIds,ControlRoleIds,Data,ReadPlusUserIds,ReadMinusUserIds)

  if(id==0){
    return Error(0,"same channel error")
  }

  defer Signal(group_id,0,0,">groups."+IntegerToString(group_id)+".$channel."+IntegerToString(id) + " " + ToJson(Get_Channel(id))  )

  return Success( id, "channel created" )
}