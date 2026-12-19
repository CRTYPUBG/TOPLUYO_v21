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
WHERE channel_id=$channel_id(6236) AND `post`.`id` > $after(0) AND `post`.id < $before(999999999)  AND `post`.hide=0
ORDER BY id DESC LIMIT 20*/
type Struct_List_Post struct {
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

func List_Post(channel_id int, after int, before int, ) ([]Struct_List_Post) {
  var l []Struct_List_Post
  query := "SELECT  " +
    "  `post`.`id` as 'id',  " +
    "  `post`.`code` as 'code', " +
    "  `post`.`text` as 'text', " +
    "  `post`.`editor_user_id`, " +
    "  `post`.`reply_to`, " +
    "  `user`.`id`   as 'user_id', " +
    "  `user`.`nick` as 'nick',  " +
    "  `user`.`image` as 'image',  " +
    "  `user`.`badges` as 'badges',  " +
    "  UNIX_TIMESTAMP(`post`.`created_at`) as 'created_at' " +
    "FROM `post` LEFT JOIN `user` ON `post`.`user_id`=`user`.`id`  " +
    "WHERE channel_id=? AND `post`.`id` > ? AND `post`.id < ?  AND `post`.hide=0 " +
    "ORDER BY id DESC LIMIT 20"
  rows, err := db.Query(query, channel_id, after, before, )
  defer rows.Close()
  if err != nil {
    log.Println("(List_Post) #SQL:  ", err)
    return l
  }
  for rows.Next() {
    var s Struct_List_Post
    err := rows.Scan(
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
    if err == nil { l = append(l, s) }
  }
  l = Attach_Post_Reactions(l)
  return l
}
