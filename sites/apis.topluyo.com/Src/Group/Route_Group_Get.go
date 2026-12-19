/*
Returns groups public info from id
{ "id": 1 }
Returns groups public info from nick
{ "nick": "Destek" }*/
func Route_Group_Get(r *TopluyoRequest, param *TopluyoParameters) Response {
  id   := Int(param,"id")
  nick := String(param,"nick")
  if (id!=0){
    write(id,"")
    return Success( Model_Group_From_Where(id,"") )
    //return Success( Model_Group_From_ID( id ) )
  }else if (nick!=""){
    return Success( Model_Group_From_Where(0,nick) )
    //return Success(Model_Group_From_Nick(nick))
  }
  return Error(nil,"group not found")
}