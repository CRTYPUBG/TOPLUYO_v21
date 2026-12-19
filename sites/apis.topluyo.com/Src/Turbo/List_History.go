/*
SELECT `id`,`source_user_id`,`target_user_id`,`target_group_id`,`quantity`,`message`,`created_at` 
FROM `turbo_transfer_history` WHERE `source_user_id`=$user_id(1) OR `target_user_id`=$user_id(1)
ORDER BY `id` DESC
LIMIT $limit(10) OFFSET $offset(10)*/
type Struct_List_History struct {
  ID                        int         `db:"id" json:"id"`     
  SourceUserID              int         `db:"source_user_id" json:"source_user_id"`
  TargetUserID              int         `db:"target_user_id" json:"target_user_id"`
  TargetGroupID             int         `db:"target_group_id" json:"target_group_id"`
  Quantity                  float32     `db:"quantity" json:"quantity"`
  Message                   string      `db:"message" json:"message"`
  CreatedAt                 string      `db:"created_at" json:"created_at"`
}

func List_History(user_id int, limit int, offset int, ) ([]Struct_List_History) {
  var l []Struct_List_History
  query := "SELECT `id`,`source_user_id`,`target_user_id`,`target_group_id`,`quantity`,`message`,`created_at`  " +
    "FROM `turbo_transfer_history` WHERE `source_user_id`=? OR `target_user_id`=? " +
    "ORDER BY `id` DESC " +
    "LIMIT ? OFFSET ?"
  rows, err := db.Query(query, user_id, user_id, limit, offset, )
  defer rows.Close()
  if err != nil {
    log.Println("(List_History) #SQL:  ", err)
    return l
  }
  for rows.Next() {
    var s Struct_List_History
    err := rows.Scan(
      &s.ID,
      &s.SourceUserID,
      &s.TargetUserID,
      &s.TargetGroupID,
      &s.Quantity,
      &s.Message,
      &s.CreatedAt,
    )
    if err == nil { l = append(l, s) }
  }
  return l
}
