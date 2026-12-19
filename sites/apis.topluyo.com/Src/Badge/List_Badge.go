/*
SELECT id,group_id,nick,name,description,image,used,total,user_ids FROM `badge` WHERE `group_id`=$group_id(1)*/
type Struct_List_Badge struct {
  ID                        int         `db:"id" json:"id"`     
  GroupID                   int         `db:"group_id" json:"group_id"`
  Nick                      string      `db:"nick" json:"nick"` 
  Name                      string      `db:"name" json:"name"` 
  Description               string      `db:"description" json:"description"`
  Image                     string      `db:"image" json:"image"`
  Used                      int         `db:"used" json:"used"` 
  Total                     int         `db:"total" json:"total"`
  UserIDS                   string      `db:"user_ids" json:"user_ids"`
}

func List_Badge(group_id int, ) ([]Struct_List_Badge) {
  var l []Struct_List_Badge
  query := "SELECT id,group_id,nick,name,description,image,used,total,user_ids FROM `badge` WHERE `group_id`=?"
  rows, err := db.Query(query, group_id, )
  defer rows.Close()
  if err != nil {
    log.Println("(List_Badge) #SQL:  ", err)
    return l
  }
  for rows.Next() {
    var s Struct_List_Badge
    err := rows.Scan(
      &s.ID,
      &s.GroupID,
      &s.Nick,
      &s.Name,
      &s.Description,
      &s.Image,
      &s.Used,
      &s.Total,
      &s.UserIDS,
    )
    if err == nil { l = append(l, s) }
  }
  return l
}
