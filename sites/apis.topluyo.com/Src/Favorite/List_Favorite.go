/*
SELECT 
  `channel`.*,
  `group`.nick as 'group_nick',
  `group`.image as group_image
FROM `favorite`
LEFT JOIN `channel`
ON `channel`.id = `favorite`.channel_id
LEFT JOIN `group`
ON `channel`.group_id = `group`.id
WHERE `favorite`.user_id=$user_id(1)*/
type Struct_List_Favorite struct {
  ID                        int         `db:"id" json:"id"`     
  Image                     string      `db:"image" json:"image"`
  Nick                      string      `db:"nick" json:"nick"` 
  Title                     string      `db:"title" json:"title"`
  Description               string      `db:"description" json:"description"`
  Color                     string      `db:"color" json:"color"`
  Type                      int         `db:"type" json:"type"` 
  GroupID                   int         `db:"group_id" json:"group_id"`
  Data                      string      `db:"data" json:"data"` 
  ReadRoleIDS               string      `db:"read_role_ids" json:"read_role_ids"`
  WriteRoleIDS              string      `db:"write_role_ids" json:"write_role_ids"`
  ControlRoleIDS            string      `db:"control_role_ids" json:"control_role_ids"`
  ReadPlusUserIDS           string      `db:"read_plus_user_ids" json:"read_plus_user_ids"`
  ReadMinusUserIDS          string      `db:"read_minus_user_ids" json:"read_minus_user_ids"`
  WritePlusUserIDS          string      `db:"write_plus_user_ids" json:"write_plus_user_ids"`
  WriteMinusUserIDS         string      `db:"write_minus_user_ids" json:"write_minus_user_ids"`
  ControlPlusUserIDS        string      `db:"control_plus_user_ids" json:"control_plus_user_ids"`
  ControlMinusUserIDS       string      `db:"control_minus_user_ids" json:"control_minus_user_ids"`
  Order                     int         `db:"order" json:"order"`
  CreatedAt                 string      `db:"created_at" json:"created_at"`
  UpdatedAt                 string      `db:"updated_at" json:"updated_at"`
  GroupNick                 string      `db:"group_nick" json:"group_nick"`
  GroupImage                string      `db:"group_image" json:"group_image"`
}

func List_Favorite(user_id int, ) ([]Struct_List_Favorite) {
  var l []Struct_List_Favorite
  query := "SELECT  " +
    "  `channel`.*, " +
    "  `group`.nick as 'group_nick', " +
    "  `group`.image as group_image " +
    "FROM `favorite` " +
    "LEFT JOIN `channel` " +
    "ON `channel`.id = `favorite`.channel_id " +
    "LEFT JOIN `group` " +
    "ON `channel`.group_id = `group`.id " +
    "WHERE `favorite`.user_id=?"
  rows, err := db.Query(query, user_id, )
  defer rows.Close()
  if err != nil {
    log.Println("(List_Favorite) #SQL:  ", err)
    return l
  }
  for rows.Next() {
    var s Struct_List_Favorite
    err := rows.Scan(
      &s.ID,
      &s.Image,
      &s.Nick,
      &s.Title,
      &s.Description,
      &s.Color,
      &s.Type,
      &s.GroupID,
      &s.Data,
      &s.ReadRoleIDS,
      &s.WriteRoleIDS,
      &s.ControlRoleIDS,
      &s.ReadPlusUserIDS,
      &s.ReadMinusUserIDS,
      &s.WritePlusUserIDS,
      &s.WriteMinusUserIDS,
      &s.ControlPlusUserIDS,
      &s.ControlMinusUserIDS,
      &s.Order,
      &s.CreatedAt,
      &s.UpdatedAt,
      &s.GroupNick,
      &s.GroupImage,
    )
    if err == nil { l = append(l, s) }
  }
  return l
}
