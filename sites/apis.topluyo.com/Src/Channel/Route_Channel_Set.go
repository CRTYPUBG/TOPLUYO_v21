/*
Create a new channel in group
{
  "channel_id": 1,
  "nick": "edited-channel",
  "title": "Edited Channel",
  "description": "This channel is edited",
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
func Route_Channel_Set(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(0,"user not found")
  }
  channel_id := Int(param,"channel_id")
  if(channel_id<1){
    return Error(0,"group not found")
  }

  channel := Get_Channel(channel_id)
  if(channel==nil){
    return Error(0,"channel not found")
  }
  

  access := Func_Permission_Power(channel.GroupID, user_id)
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

  if ( Image != "" && strings.HasPrefix(Image, "https://cdn.topluyo.com/")==false) {
    return Error(0,"image not found")
  }

  if(channel.Type==-20){
    Type = -20
    Data = channel.Data
  }

  changed := Set_Channel(channel_id,Nick,Title,Description,Color,Image,Type,channel.GroupID,Data,ReadRoleIds,WriteRoleIds,ControlRoleIds,ReadPlusUserIds,ReadMinusUserIds,WritePlusUserIds,WriteMinusUserIds,ControlPlusUserIds,ControlMinusUserIds)

  defer Signal(channel.GroupID,0,0,">groups."+IntegerToString(channel.GroupID)+".$channel."+IntegerToString(channel_id) + " " + ToJson(Get_Channel(channel_id))  )

  return Success( changed, "channel updated" )
}