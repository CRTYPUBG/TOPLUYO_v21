/*
Search user or group by nick or name
{
  "text": "delibas"
}*/
func Route_Public_Search(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(Limiter("public/search",user_id,4,10)==false){
    return Error(0,"rate limit exceeded")
  }
  search := String(param,"text")

  if(strings.HasPrefix(search,"#")){
    num := ToInt(search[1:])
    list := List_SearchUserID(num)
    if(len(list)==0){
      return Error("not found")
    }else{
      return Success(list)
    }
  }else{
    list := List_SearchUser(search,search)
    if(len(list)==0){
      return Error("not found")
    }else{
      return Success(list)
    }
  }
}