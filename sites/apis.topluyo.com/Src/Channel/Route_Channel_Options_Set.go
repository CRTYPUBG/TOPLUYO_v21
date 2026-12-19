/*
Change channel options
{
  "channel_id": 1,
  "add_read_plus_user_id" ?: 76,
  "del_read_plus_user_id" ?: 76,
  "add_read_minus_user_id" ?: 76,
  "del_read_minus_user_id" ?: 76,
  "add_write_plus_user_id" ?: 76,
  "del_write_plus_user_id" ?: 76,
  "add_write_minus_user_id" ?: 76,
  "del_write_minus_user_id" ?: 76,
  "add_control_plus_user_id" ?: 76,
  "del_control_plus_user_id" ?: 76,
  "add_control_minus_user_id" ?: 76,
  "del_control_minus_user_id" ?: 76,
}*/
func Route_Channel_Options_Set(r *TopluyoRequest, param *TopluyoParameters) Response {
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
  
  var updated int

  for _, t := range []string{"add", "del"} {
    for _, o := range []string{"read", "write", "control"} {
      for _, pm := range []string{"plus", "minus"} {
        val    := Int(param,t+"_"+o+"_"+pm+"_user_id")
        column := o +"_"+pm+"_user_ids"
        if(val!=0){
          x := ToString(val)
          if(t=="add"){
            updated += Update("UPDATE channel SET "+column+" = CONCAT("+column+", ',"+x+"') WHERE "+column+" NOT LIKE '"+x+"' AND "+column+" NOT LIKE '"+x+",%' AND "+column+" NOT LIKE '%,"+x+"' AND "+column+" NOT LIKE '%,"+x+",%' AND id=?",channel_id)
          }else{
            updated += Update("UPDATE channel SET "+column+" = TRIM(BOTH ',' FROM REPLACE(CONCAT(',', "+column+", ','), ',"+x+",', ',')) WHERE id = ?", channel_id)
          }
        }
      } 
    } 
  }
  
  
  
  //defer Signal(channel.GroupID,0,0,">groups."+IntegerToString(channel.GroupID)+".$channel."+IntegerToString(channel_id) + " " + ToJson(Get_Channel(channel_id))  )
  if(updated==0){
    return Success( updated, "channel unchanged" )
  }else{
    return Success( updated, "channel updated" )
  }
}

