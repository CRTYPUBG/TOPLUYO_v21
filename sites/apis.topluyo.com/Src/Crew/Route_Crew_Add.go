/*
Create new crew in group
{
  "group_id": 1,
  "name": "Programmer",
  "color": "#00CC00",
  "image": ""
}*/
func Route_Crew_Add(r *TopluyoRequest, param *TopluyoParameters) Response {

  user_id := r.UserID()
  if(user_id<1){
    return Error(0,"user not found")
  }
  
  group_id := Int(param,"group_id")
  if(group_id<1){ 
    return Error(0,"group not found")
  }

  access := Func_Permission_Power(group_id,user_id)
  if(access.Role==0){
    return Error(0,"permission problem")
  }

  crew_count := SelectInt("SELECT COUNT(`id`) FROM `crew` WHERE `group_id`=?",group_id)
  if(crew_count>31){
    return Error(nil,"crew count can be max 32")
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
  id := Add_Crew(group_id,name,color,image,9999999)

  defer Signal(group_id,0,0,">groups."+IntegerToString(group_id)+".$crew."+IntegerToString(id) + " " + ToJson(Get_Crew(id)) )
  return Success( id )  
}