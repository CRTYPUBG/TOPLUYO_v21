/*
Change crew with crew_id
{
  "crew_id": 220,
  "name": "Programmer",
  "color": "#00CC00",
  "image": ""
}*/
func Route_Crew_Set(r *TopluyoRequest, param *TopluyoParameters) Response {
  
  user_id := r.UserID()
  if(user_id<1){
    return Error(0,"user not found")
  }

  crew_id := Int(param,"crew_id")
  if(crew_id<1){
    return Error(0,"crew not found")
  }

  crew := Get_Crew(crew_id)
  if(crew==nil){
    return Error(0,"crew not found")
  }

  access := Func_Permission_Power(crew.GroupID,user_id)
  if(access.Role==0){
    return Error(0,"permission denied")
  }

  name := String(param,"name")
  if(len(name)<3){
    return Error(0,"crew name length must be at least 3 characters")
  }
  color := String(param,"color")
  image := String(param,"image")

  if ( image != "" && strings.HasPrefix(image, "https://cdn.topluyo.com/")==false) {
    return Error(0,"image not found")
  }

  rows := Set_Crew(crew_id,crew.GroupID,name,color,image,crew.Order)

  defer Signal(crew.GroupID,0,0,">groups."+IntegerToString(crew.GroupID)+".$crew."+IntegerToString(crew_id) + " " + ToJson(Get_Crew(crew_id)) )
  return Success(rows)
}