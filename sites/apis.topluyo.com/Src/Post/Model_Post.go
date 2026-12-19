/*
SELECT 
  `post`.`id` as 'id', 
  `post`.`code` as 'code',
  `post`.`text` as 'text',
  `post`.`editor_user_id`,
  `user`.`id`   as 'user_id',
  `user`.`nick` as 'nick', 
  `user`.`image` as 'image', 
  `user`.`badges` as 'badges', 
  UNIX_TIMESTAMP(`post`.`created_at`) as 'created_at'
FROM `post` LEFT JOIN `user` ON `post`.`user_id`=`user`.`id` 
WHERE `post`.id=$post_id(99)*/
type Struct_Model_Post struct {
  ID                        int         `db:"id" json:"id"`     
  Code                      string      `db:"code" json:"code"` 
  Text                      string      `db:"text" json:"text"` 
  EditorUserID              int         `db:"editor_user_id" json:"editor_user_id"`
  UserID                    int         `db:"user_id" json:"user_id"`
  Nick                      string      `db:"nick" json:"nick"` 
  Image                     string      `db:"image" json:"image"`
  Badges                    string      `db:"badges" json:"badges"`
  ReplyTo                   int         `db:"reply_to" json:"reply_to"`
  CreatedAt                 int         `db:"created_at" json:"created_at"`
  Reactions                 map[string][]int `db:"-" json:"reactions"`
}

func Model_Post(post_id int, ) (*Struct_Model_Post) {
  var s Struct_Model_Post
  query := "SELECT  "+
"  `post`.`id` as 'id',  "+
"  `post`.`code` as 'code', "+
"  `post`.`text` as 'text', "+
"  `post`.`editor_user_id`, "+
"  `post`.`reply_to`, "+
"  `user`.`id`   as 'user_id', "+
"  `user`.`nick` as 'nick',  "+
"  `user`.`image` as 'image',  "+
"  `user`.`badges` as 'badges',  "+
"  UNIX_TIMESTAMP(`post`.`created_at`) as 'created_at' "+
"FROM `post` LEFT JOIN `user` ON `post`.`user_id`=`user`.`id`  "+
"WHERE `post`.id=? LIMIT 1"
  err := db.QueryRow(query,post_id, ).Scan(
    &s.ID,
    &s.Code,
    &s.Text,
    &s.EditorUserID,
    &s.ReplyTo,
    &s.UserID,
    &s.Nick,
    &s.Image,
    &s.Badges,
    &s.CreatedAt,
  )
  if err != nil {
    if ( err != sql.ErrNoRows ) { log.Println("(Model_Post) #SQL:  ", err) }
    return nil
  }
  s.Reactions = List_Post_Reactions(s.ID)
  return &s
}
