/*
SELECT 
  user.id as 'id',
  user.nick as 'nick',
  user.name as 'name',
  user.image as 'image',
  user.about_me as 'about_me',
  (SELECT COUNT(id) FROM `app` WHERE `app`.user_id = `user`.id ) as 'app_count',
  user.blocked,
  user.blocked_reason
FROM `user`
WHERE `user`.id=$publisher_id(1)*/
type Struct_Model_Publisher struct {
  ID                        int         `db:"id" json:"id"`     
  Nick                      string      `db:"nick" json:"nick"` 
  Name                      string      `db:"name" json:"name"` 
  Image                     string      `db:"image" json:"image"`
  AboutMe                   string      `db:"about_me" json:"about_me"`
  AppCount                  int         `db:"app_count" json:"app_count"`
  Blocked                   int         `db:"blocked" json:"blocked"`
  BlockedReason             string      `db:"blocked_reason" json:"blocked_reason"`
}

func Model_Publisher(publisher_id int, ) (*Struct_Model_Publisher) {
  var s Struct_Model_Publisher
  query := "SELECT  "+
"  user.id as 'id', "+
"  user.nick as 'nick', "+
"  user.name as 'name', "+
"  user.image as 'image', "+
"  user.about_me as 'about_me', "+
"  (SELECT COUNT(id) FROM `app` WHERE `app`.user_id = `user`.id ) as 'app_count', "+
"  user.blocked, "+
"  user.blocked_reason "+
"FROM `user` "+
"WHERE `user`.id=? LIMIT 1"
  err := db.QueryRow(query,publisher_id, ).Scan(
    &s.ID,
    &s.Nick,
    &s.Name,
    &s.Image,
    &s.AboutMe,
    &s.AppCount,
    &s.Blocked,
    &s.BlockedReason,
  )
  if err != nil {
    if ( err != sql.ErrNoRows ) { log.Println("(Model_Publisher) #SQL:  ", err) }
    return nil
  }
  return &s
}
