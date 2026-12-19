/*
SELECT `user`.`id`,`user`.`nick`,`user`.`name`,`user`.`image`,`user`.`about_me`
FROM `group_joinlist` 
LEFT JOIN `user`
ON `user`.`id` = `group_joinlist`.`user_id`
WHERE group_id=$group_id(9) AND user_id=$user_id(18)*/
type Struct_Model_Group_JoinListUser struct {
  Id                        int         `db:"id" json:"id"`     
  Nick                      string      `db:"nick" json:"nick"` 
  Name                      string      `db:"name" json:"name"` 
  Image                     string      `db:"image" json:"image"`
  About_me                  string      `db:"about_me" json:"about_me"`
}

func Model_Group_JoinListUser(group_id int, user_id int, ) (*Struct_Model_Group_JoinListUser) {
  var s Struct_Model_Group_JoinListUser
  query := "SELECT `user`.`id`,`user`.`nick`,`user`.`name`,`user`.`image`,`user`.`about_me` "+
"FROM `group_joinlist`  "+
"LEFT JOIN `user` "+
"ON `user`.`id` = `group_joinlist`.`user_id` "+
"WHERE group_id=? AND user_id=? LIMIT 1"
  err := db.QueryRow(query,group_id, user_id, ).Scan(
    &s.Id,
    &s.Nick,
    &s.Name,
    &s.Image,
    &s.About_me,
  )
  if err != nil {
    if ( err != sql.ErrNoRows ) { log.Println("(Model_Group_JoinListUser) #SQL:  ", err) }
    return nil
  }
  return &s
}
