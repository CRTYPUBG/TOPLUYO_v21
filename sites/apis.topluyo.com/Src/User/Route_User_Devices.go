/*
Returns current user devices
{}*/
func Route_User_Devices(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil, "user not logined")
  }
  list := List_User_Devices(user_id)
  //! Bağlı Cihazın Nereden Bağlandığını belirt daha sonrasında
  /*
  for index,device := range list{
    fetch_url := fmt.Sprintf("http://127.0.0.1:1918/city?ip=%s", url.QueryEscape(device.Ip))
    list[index].Info += "\n" + Fetch(fetch_url)
  }
  */
  return Success(list)
}