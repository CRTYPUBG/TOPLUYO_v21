/*
Set profile by logined user
{
  "image": "",
  "name": "Hasan Delibaş",
  "nick": "delibas",
  "about_me": "I am developer in topluyo"
}*/
func Route_User_Set_Profile(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil, "user not logined")
  }

  image := String(param,"image")
  background := String(param,"background")
  name := strings.TrimSpace( String(param,"name") )
  nick := Nickify(String(param,"nick"))
  about_me := String(param,"about_me")
  about_me = substring(about_me,0,4096)

  error_messages := ""
  //signal_message := ""

  user := Model_Private_User(user_id)

  //@ NAME
  if(user.Name!=name){
    if(len(name)<4){
      error_messages += "username length must be at least 4 characters;;"
    }else{
      if( Update("UPDATE `user` SET `name`=? WHERE `id`=?", name, user_id) !=0 ){
        //signal_message += ">=member." + IntegerToString(user_id) + ".name " + ToString(name) + "\n"
      }else{
        error_messages += "user name change error;;"
      }
    }
  }

  //@ NICK
  if(user.Nick!=nick){
    if(len(nick)<5){
      error_messages += "usernick length must be at least 4 characters;;"
    }else if( strings.HasPrefix(nick,"topluyo") || strings.HasSuffix(nick,"topluyo") ){
      error_messages += "usernick can not starts with or ends with topluyo;;"
    }else {
      if( user.NickNameChangeTime + 1296000 < int(time.Now().Unix()) ){
        // Nick Değiştirilebilir
        if(SelectInt("SELECT `id` FROM `user` WHERE `nick`=? LIMIT 1",nick)==0){
          result := Update("UPDATE `user` SET `nick`=?, `nick_name_change_time`=? WHERE id=?",nick,int(time.Now().Unix()),user_id)
          if(result==0){
            error_messages += "nick name change error;;"
          }else{
            Add_NickNameLog(user.Nick,nick,user_id)
            //signal_message += ">=member."+IntegerToString(user_id)+".nick " + ToJson(u.Nick) +"\n"
          }
        }else{
          error_messages += "nick name already taken from another user;;"
        }
      }else{
        error_messages += "nick name change time error;;"
      }
    }
  }

  //@ ABOUT_ME
  if( user.AboutMe!=about_me ){
    if(Update("UPDATE `user` SET about_me=? WHERE `id`=?",about_me,user_id)==0){
      error_messages += "about me change error;;"
    }else{
      //signal_message += ">=member."+IntegerToString(user_id)+".about_me " + ToJson(u.AboutMe) +"\n" 
    }
  }


  //@ IMAGE
  if( user.Image!=image){
    if (strings.HasPrefix(image, "https://cdn.topluyo.com/")==false) {
      error_messages += "image upload error;;"
    }else{
      if(Update("UPDATE `user` SET `image`=? WHERE `id`=?",image,user_id)==0){
        error_messages += "image change error;;"
      }else{
        //signal += ">=member."+IntegerToString(user_id)+".image " + ToJson(u.Image) +"\n"
      }
    }
  }

  //@ BACKGROUND (afis/banner)
  if( user.Background!=background ){
    if( background!="" && strings.HasPrefix(background, "https://cdn.topluyo.com/")==false ){
      error_messages += "background upload error;;"
    }else{
      if(Update("UPDATE `user` SET `background`=? WHERE `id`=?",background,user_id)==0){
        error_messages += "background change error;;"
      }
    }
  }
  




  
  group_ids_string := SelectString("SELECT IFNULL(GROUP_CONCAT(`group_id` SEPARATOR ','),'') FROM `member` WHERE `user_id`=?",user_id);
  group_ids := SplitInt(group_ids_string)
  u := Model_Public_User_From_ID(user_id)
  
  signal := ">=member."+IntegerToString(user_id)+".name \"" + u.Name +"\"\n"
  signal += ">=member."+IntegerToString(user_id)+".nick \"" + u.Nick +"\"\n"
  signal += ">=member."+IntegerToString(user_id)+".image \"" + u.Image +"\"\n"
  signal += ">=member."+IntegerToString(user_id)+".about_me " + ToJson(u.AboutMe) +"\n"
  
  for _,gid := range group_ids {
    go Signal(gid,0,0, signal)
  }
  
  if(error_messages!=""){
    return Error( Model_Private_User(user_id), error_messages )
  }else{
    return Success( Model_Private_User(user_id), "user profile changed" )
  }
}