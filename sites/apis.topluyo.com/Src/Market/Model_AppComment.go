/*
SELECT 
  `app_comment`.id,
  `app_comment`.text,
  `app_comment`.rate,
  `user`.name,
  `user`.nick,
  `user`.image 
FROM `app_comment` 
LEFT JOIN `user` 
ON `app_comment`.user_id = `user`.id 
WHERE `app_comment`.id = $app_comment_id(39)*/
type Struct_Model_AppComment struct {
  ID                        int         `db:"id" json:"id"`     
  Text                      string      `db:"text" json:"text"` 
  Rate                      int         `db:"rate" json:"rate"` 
  Name                      string      `db:"name" json:"name"` 
  Nick                      string      `db:"nick" json:"nick"` 
  Image                     string      `db:"image" json:"image"`
}

func Model_AppComment(app_comment_id int, ) (*Struct_Model_AppComment) {
  var s Struct_Model_AppComment
  query := "SELECT  "+
"  `app_comment`.id, "+
"  `app_comment`.text, "+
"  `app_comment`.rate, "+
"  `user`.name, "+
"  `user`.nick, "+
"  `user`.image  "+
"FROM `app_comment`  "+
"LEFT JOIN `user`  "+
"ON `app_comment`.user_id = `user`.id  "+
"WHERE `app_comment`.id = ? LIMIT 1"
  err := db.QueryRow(query,app_comment_id, ).Scan(
    &s.ID,
    &s.Text,
    &s.Rate,
    &s.Name,
    &s.Nick,
    &s.Image,
  )
  if err != nil {
    if ( err != sql.ErrNoRows ) { log.Println("(Model_AppComment) #SQL:  ", err) }
    return nil
  }
  return &s
}
