/*
SELECT

`id`,
`image`,
`nick`,
`title`,
`description`,
`color`,
`type`,
`group_id`,
`data`,
`read_role_ids`,
`write_role_ids`,
`control_role_ids`,
`read_plus_user_ids`,
`read_minus_user_ids`,
`order`,
`created_at`,
`updated_at`

FROM `channel` WHERE `group_id`=$group_id(1)*/
type Struct_List_Readable_Channel_In_Group struct {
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
  Order                     int         `db:"order" json:"order"`
  CreatedAt                 string      `db:"created_at" json:"created_at"`
  UpdatedAt                 string      `db:"updated_at" json:"updated_at"`
}

func List_Readable_Channel_In_Group(group_id int, ) ([]Struct_List_Readable_Channel_In_Group) {
  var l []Struct_List_Readable_Channel_In_Group
  query := "SELECT " +
    " " +
    "`id`, " +
    "`image`, " +
    "`nick`, " +
    "`title`, " +
    "`description`, " +
    "`color`, " +
    "`type`, " +
    "`group_id`, " +
    "`data`, " +
    "`read_role_ids`, " +
    "`write_role_ids`, " +
    "`control_role_ids`, " +
    "`read_plus_user_ids`, " +
    "`read_minus_user_ids`, " +
    "`order`, " +
    "`created_at`, " +
    "`updated_at` " +
    " " +
    "FROM `channel` WHERE `group_id`=?"
  rows, err := db.Query(query, group_id, )
  defer rows.Close()
  if err != nil {
    log.Println("(List_Readable_Channel_In_Group) #SQL:  ", err)
    return l
  }
  for rows.Next() {
    var s Struct_List_Readable_Channel_In_Group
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
      &s.Order,
      &s.CreatedAt,
      &s.UpdatedAt,
    )
    if err == nil { l = append(l, s) }
  }
  return l
}
