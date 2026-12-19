/*
Returns 1 or 0 if nick name is available
{
  "nick": "delibas"
}*/
func Route_Public_UserNickAvailable(r *TopluyoRequest, param *TopluyoParameters) Response {
  nick := strings.TrimSpace( String(param,"nick") )

  if(len(nick)<4){
    return Error(0,"username length must be at least 4 characters")
  }

  var id int
  db.QueryRow("SELECT `id` FROM `user` WHERE `nick`=? LIMIT 1",nick).Scan(&id)

  if(id==0){
    return Success(1)
  }
  if(id==r.UserID()){
    return Success(1)
  }

  return Error(0)
  
}