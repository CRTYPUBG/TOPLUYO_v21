/*
Return (plus|minus)_(read|write|control)_users
{
  "channel_id": 936
}*/
type Channel_Detail_Struct struct{
  read_plus_users  []Struct_List_Users   `json:"read_plus_users"` 
  read_minus_users []Struct_List_Users   `json:"read_minus_users"`
  write_plus_users  []Struct_List_Users   `json:"write_plus_users"` 
  write_minus_users []Struct_List_Users   `json:"write_minus_users"`
  control_plus_users  []Struct_List_Users   `json:"control_plus_users"` 
  control_minus_users []Struct_List_Users   `json:"control_minus_users"`
}
func Route_Channel_Detail(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  channel_id := Int(param,"channel_id")
  if(channel_id<1){
    return Error(0,"channel not found")
  }
  channel := Get_Channel(channel_id)
  if(channel==nil){
    return Error(0,"channel not found")
  }

  power := Func_Permission_Power(channel.GroupID,user_id)
  if(power.Channel==0){
    return Error(0,"permission denied")
  }

  response := Channel_Detail_Struct{
    read_plus_users: make([]Struct_List_Users, 0),
    read_minus_users: make([]Struct_List_Users, 0),
    write_plus_users: make([]Struct_List_Users, 0),
    write_minus_users: make([]Struct_List_Users, 0),
    control_plus_users: make([]Struct_List_Users, 0),
    control_minus_users: make([]Struct_List_Users, 0),
  }
  ReadPlusUserIDS := JoinInt( SplitInt(channel.ReadPlusUserIDS) )
  ReadMinusUserIDS := JoinInt( SplitInt(channel.ReadMinusUserIDS) )
  WritePlusUserIDS := JoinInt( SplitInt(channel.WritePlusUserIDS) )
  WriteMinusUserIDS := JoinInt( SplitInt(channel.WriteMinusUserIDS) )
  ControlPlusUserIDS := JoinInt( SplitInt(channel.ControlPlusUserIDS) )
  ControlMinusUserIDS := JoinInt( SplitInt(channel.ControlMinusUserIDS) )

  if(ReadPlusUserIDS!=""){ response.read_plus_users = List_Users( ReadPlusUserIDS ) }
  if(ReadMinusUserIDS!=""){ response.read_minus_users = List_Users( ReadMinusUserIDS ) }
  if(WritePlusUserIDS!=""){ response.write_plus_users = List_Users( WritePlusUserIDS ) }
  if(WriteMinusUserIDS!=""){ response.write_minus_users = List_Users( WriteMinusUserIDS ) }
  if(ControlPlusUserIDS!=""){ response.control_plus_users = List_Users( ControlPlusUserIDS ) }
  if(ControlMinusUserIDS!=""){ response.control_minus_users = List_Users( ControlMinusUserIDS ) }

  return Success( map[string][]Struct_List_Users{
    "read_plus_users": response.read_plus_users,
    "read_minus_users": response.read_minus_users,
    "write_plus_users": response.write_plus_users,
    "write_minus_users": response.write_minus_users,
    "control_plus_users": response.control_plus_users,
    "control_minus_users": response.control_minus_users,
  } )
}