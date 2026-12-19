/*
Returns can readable channels in group
{ "group_id": 1 }*/
func Route_Channel_List(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  group_id := r.GroupID()
  if(group_id<1){
    return Error(nil,"group not found")
  }
  
  read_channels := JoinInt( Can_Read_Channel_IDS(group_id,user_id) )


  return Success( List_Channels(group_id,read_channels) )
}