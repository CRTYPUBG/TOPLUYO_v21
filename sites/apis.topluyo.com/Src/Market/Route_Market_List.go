/*
Returns market items
{
  "app_type_ids" : "1,4",
  "publisher_id" : 6809,
  "search" : "Siber",
  "verified": 1,
  "limit" : 1
}
*/
func Route_Market_List(r *TopluyoRequest, param *TopluyoParameters) Response {
  app_type_ids := String(param,"app_type_ids")
  publisher_id := Int(param,"publisher_id")
  search    := String(param,"search")
  limit     := Int(param,"limit")
  verified  := Int(param,"verified",-1)
  
  user_id := r.UserID()
  if(user_id>4 || user_id<1){
    verified   = 1
  }

  verified=1
  if(limit>100){ limit=100 }
  if(limit==0){ limit=1 }

  return Success(  List_Market(0,0,app_type_ids,publisher_id,verified,search,limit)  )
}