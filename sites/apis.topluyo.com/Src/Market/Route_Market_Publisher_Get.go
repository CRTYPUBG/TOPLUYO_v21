/*
Return publisher from id
{
  "publisher_id": 1
}*/
func Route_Market_Publisher_Get(r *TopluyoRequest, param *TopluyoParameters) Response {
  publisher_id := Int(param,"publisher_id")
  if(publisher_id<1){
    return Error(nil,"publisher not found")
  }
  publisher := Model_Publisher(publisher_id)
  if(publisher!=nil){
    return Success( publisher )
  }else{
    return Error(nil,"publisher not found")
  }
}