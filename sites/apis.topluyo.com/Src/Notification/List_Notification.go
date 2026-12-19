/*
SELECT 
id,'' as image,'[]' as parameters, user_id, text, '' as link, UNIX_TIMESTAMP(created_at) as 'created_at', readed, 
type, source_user_id,source_group_id,source_channel_id,source_post_id
FROM `notification` 
WHERE 
`type`!="" AND
($id(0)=0 OR $id(0)=`id`) AND
($user_id(0)=0 OR $user_id(0)=`user_id`) AND
($post_id(0)=0 OR $post_id(0)=`source_post_id`)
ORDER BY `id` DESC LIMIT 100*/
type Struct_List_Notification struct {
  ID                        int         `db:"id" json:"id"`     
  Image                     string      `db:"image" json:"image"`
  Parameters                string      `db:"parameters" json:"parameters"`
  UserID                    int         `db:"user_id" json:"user_id"`
  Text                      string      `db:"text" json:"text"` 
  Link                      string      `db:"link" json:"link"` 
  CreatedAt                 int         `db:"created_at" json:"created_at"`
  Readed                    int         `db:"readed" json:"readed"`
  Type                      string      `db:"type" json:"type"` 
  SourceUserID              int         `db:"source_user_id" json:"source_user_id"`
  SourceGroupID             int         `db:"source_group_id" json:"source_group_id"`
  SourceChannelID           int         `db:"source_channel_id" json:"source_channel_id"`
  SourcePostID              int         `db:"source_post_id" json:"source_post_id"`
}

func List_Notification(id int, user_id int, post_id int, ) ([]Struct_List_Notification) {
  var l []Struct_List_Notification
  query := "SELECT  " +
    "id,'' as image,'[]' as parameters, user_id, text, '' as link, UNIX_TIMESTAMP(created_at) as 'created_at', readed,  " +
    "type, source_user_id,source_group_id,source_channel_id,source_post_id " +
    "FROM `notification`  " +
    "WHERE  " +
    "`type`!=\"\" AND " +
    "(?=0 OR ?=`id`) AND " +
    "(?=0 OR ?=`user_id`) AND " +
    "(?=0 OR ?=`source_post_id`) " +
    "ORDER BY `id` DESC LIMIT 100"
  rows, err := db.Query(query, id, id, user_id, user_id, post_id, post_id, )
  defer rows.Close()
  if err != nil {
    log.Println("(List_Notification) #SQL:  ", err)
    return l
  }
  for rows.Next() {
    var s Struct_List_Notification
    err := rows.Scan(
      &s.ID,
      &s.Image,
      &s.Parameters,
      &s.UserID,
      &s.Text,
      &s.Link,
      &s.CreatedAt,
      &s.Readed,
      &s.Type,
      &s.SourceUserID,
      &s.SourceGroupID,
      &s.SourceChannelID,
      &s.SourcePostID,
    )
    if err == nil { l = append(l, s) }
  }
  return l
}
