/*
SELECT * FROM `team` WHERE `group_id`=$group_id(1) ORDER BY `order`*/
type Struct_List_Team struct {
  ID                        int         `db:"id" json:"id"`     
  Name                      string      `db:"name" json:"name"` 
  Nick                      string      `db:"nick" json:"nick"` 
  Image                     string      `db:"image" json:"image"`
  Color                     string      `db:"color" json:"color"`
  Content                   string      `db:"content" json:"content"`
  GroupID                   int         `db:"group_id" json:"group_id"`
  OwnerID                   int         `db:"owner_id" json:"owner_id"`
  MemberIDS                 string      `db:"member_ids" json:"member_ids"`
  Order                     int         `db:"order" json:"order"`
  CreatedAt                 string      `db:"created_at" json:"created_at"`
}

func List_Team(group_id int, ) ([]Struct_List_Team) {
  var l []Struct_List_Team
  query := "SELECT * FROM `team` WHERE `group_id`=? ORDER BY `order`"
  rows, err := db.Query(query, group_id, )
  defer rows.Close()
  if err != nil {
    return l
  }
  for rows.Next() {
    var s Struct_List_Team
    err := rows.Scan(
      &s.ID,
      &s.Name,
      &s.Nick,
      &s.Image,
      &s.Color,
      &s.Content,
      &s.GroupID,
      &s.OwnerID,
      &s.MemberIDS,
      &s.Order,
      &s.CreatedAt,
    )
    if err == nil { l = append(l, s) }
  }
  return l
}
