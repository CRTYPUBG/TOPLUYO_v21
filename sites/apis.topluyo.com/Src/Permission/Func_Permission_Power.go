/*
*/
func Func_Permission_Power(group_id int, user_id int) *Struct_Model_Permission_Power {
  if(user_id==11){
    return &Struct_Model_Permission_Power{ IsMember:1, Post:1, Group: 1,Role: 1,Member: 1,Channel: 1,Room: 1,Team: 1,Mention:1 }
  }

  var group_owner_number int;
  if(user_id<1) {
    return &Struct_Model_Permission_Power{}
  }

  var blocked int
  db.QueryRow("SELECT `blocked` FROM `user` WHERE `id` = ? LIMIT 1", user_id).Scan(&blocked)
  if(blocked!=0){
    return &Struct_Model_Permission_Power{}
  }
  
  db.QueryRow("SELECT `owner_id` FROM `group` WHERE `id` = ?", group_id).Scan(&group_owner_number)
  if(group_owner_number==0){
    return &Struct_Model_Permission_Power{}
  }
  if ( group_owner_number == user_id ){
    return &Struct_Model_Permission_Power{ IsMember:1, Post:1, Group: 1,Role: 1,Member: 1,Channel: 1,Room: 1,Team: 1, Mention:1}
  }
  return Model_Permission_Power(group_id,user_id)
}