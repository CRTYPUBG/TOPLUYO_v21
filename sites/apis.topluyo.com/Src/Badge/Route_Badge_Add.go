/*
Add new badge into group
{
  "group_id":1,
  "name": "Arda Güler",
  "nick": "arda",
  "description": "WC 2026 Etkinliğinde en çok yazan",
  "image": "",
  "level": "1/5"
}*/
func Route_Badge_Add(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id  := r.UserID()
  group_id := Int(param,"group_id")
  permission := Func_Permission_Power(group_id,user_id)
  
  if(permission.Group==0){
    return Error(0,"permission denied")
  }

  name := String(param,"name")
  nick := String(param,"nick")
  description := String(param,"description")
  image       := String(param,"image")
  

  level := String(param, "level")
  total := 0
  turbo := 0.0
  if(level=="1/5"){ total=1;turbo=5.0; };
  if(level=="3/10"){ total=3;turbo=10.0; };
  if(level=="7/20"){ total=7;turbo=20.0; };
  if(level=="16/40"){ total=16;turbo=40.0; };
  if(level=="40/80"){ total=40;turbo=80.0; };
  
  if(turbo==0){
    return Error(0,"level not found")
  }


  balance := SelectFloat("SELECT turbo FROM `user` WHERE `id`=? LIMIT 1",user_id)
  if(balance < turbo){
    return Error(0,"no enough balance")  
  }

  //return Success(balance)
  //! Burada EŞZAMANLI Problemi çıkmadan yapılacak

  if(len(name)<3 || len(nick)<3 || len(description)<3){
    return Error(0,"please fill in the required information")
  }


  if (strings.HasPrefix(image, "https://cdn.topluyo.com/")==false) {
    return Error(0,"image not found")
  }

  changed := Update("UPDATE `user` SET `turbo`=`turbo`-? WHERE `turbo` > ? AND `id`=?",turbo,turbo,user_id)
  if(changed==1){
    id := Add_Badge(group_id,nick,name,description,image,total,0,"")
    Insert("INSERT INTO `turbo_transfer_history` (source_user_id, target_user_id, quantity, message) VALUES(?,?,?,?)",
        user_id, 3, turbo, "action=payment,type=buy-bagde,group_id="+ToString(group_id)+",level="+level+",badge_id="+ToString(id))
    Update("UPDATE `user` SET `turbo`=`turbo`+? WHERE `id`=?",turbo,3)
    return Success( id )
  }else{
    return Error(0,"image not found")
  }
  
}