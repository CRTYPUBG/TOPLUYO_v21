/*
Create a new group
{
  "name": "Sunucu Adı",
  "description": "we ❤️ topluyo"
}*/
var default_home_text = `
# Merhaba yeni sunucumuza hoşgeldin 🤩
+ Varsayılan olarak, #Beraber-izle  #📜-Kurallar , #📢-Duyurular , #😂-Paylasimlar metin kanalları #🦜-Muhabbet , #🎮-Oyun sesli kanallarını senin için oluşturduk.
+ Sol taraftan yeni kanal oluşturabilirsin, kanalları değiştirebilirsin
+ Bu karşılama metnini sağ üst "Ana Sayfayı Düzenle" butonundan değiştirebilirsin.
+ Sunucuna ait kısa bir metin oluşturursan, sunucun daha çok takipçi alır.
+ @millet ifadesi ile gurubunun üyelerine bildirim gönderebilirsin.
+ İyi eğlenceler


Engelsiz Meydan Ekibi =)
`




func Route_Group_Add(r *TopluyoRequest, param *TopluyoParameters) Response {
  
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not found")
  }

  zero_model_count := SelectInt("SELECT COUNT(`id`) FROM `group` WHERE `owner_id`=? AND `model`=0 LIMIT 1",user_id)
  if(zero_model_count>0 && user_id>4){
    return Error(nil,"you have already zero model group")
  }
  

  name := String(param,"name")
  if(len(name)<4){
    return Error(nil,"group name must min 4 char")
  }

  description := String(param,"description")

  nick := random_hex(32)
  id := Add_Group(name,nick,description,user_id,default_home_text)
  if(id!=0){
    Add_Channel("beraber-izle","Beraber İzle","Bu kanalda youtube videolarını beraber izleriz","#000000","",-20,id,"143","0","","","","","","","","")

    Add_Channel("kurallar","📜 Kurallar","Sunucunun kuralları","#000000","",0,id,"","-1","","","","","","","","")
    Add_Channel("duyurular","📢 Duyurular","Sunucunun duyuruları","#000000","",1,id,"","-1","","","","","","","","")
    Add_Channel("paylasimlar","😂 Paylaşımlar","Sunucunun Paylaşımları","#000000","",1,id,"","-1","0","","","","","","","")
    Add_Channel("sohbet","💬 Sohbet","Sohbet muhabbet Paylaşımları","#000000","",1,id,"","-1","0","","","","","","","")

    Add_Channel("muhabbet","🦜 Muhabbet","Bu seslide muhabbet edilir","#000000","",2,id,"","0","","","","","","","","")
    Add_Channel("oyun","🎮 Oyun","Bu kanalda oyun oynanır","#000000","",2,id,"","0","","","","","","","","")

    Add_Member(id,user_id,"","")
  }
  return Success( nick , "group created" )
}