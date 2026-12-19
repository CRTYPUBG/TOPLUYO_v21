/*
*/
/*
func Func_List_Channels(group_id int, user_id int) []Struct_List_Channels {
  channels := List_Channels(group_id)

  var response []Struct_List_Channels = make([]Struct_List_Channels)

  roles := SelectString("SELECT `read_role_ids` FROM `member` WHERE `group_id`=? AND `user_id`=?",group_id,user_id)
  role_ids = SplitInt(roles)
  
  for _,channel := range channels{
    channel_read_role_ids := SplitInt(channel.ReadRoleIDS)
    if(contains(channel_read_role_ids,-1) )
  }

  return response
}
*/