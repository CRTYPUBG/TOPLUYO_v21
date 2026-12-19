/*
SELECT 

channel.id,
channel.image,
channel.nick,
channel.title,
channel.description,
channel.color,
channel.type,
channel.group_id,
channel.data,
channel.read_role_ids,
channel.write_role_ids,
channel.control_role_ids,
channel.read_plus_user_ids,
channel.read_minus_user_ids,
channel.write_plus_user_ids,
channel.write_minus_user_ids,
channel.control_plus_user_ids,
channel.control_minus_user_ids,
channel.order,
channel.created_at,
channel.updated_at,
`group`.nick AS group_nick

FROM `channel`
LEFT JOIN `group`
ON `group`.id=`channel`.group_id
WHERE `channel`.group_id = $group_id(1) AND FIND_IN_SET(`channel`.id, $channel_ids("17") )*/
type Struct_List_Channels struct {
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
}

func List_Channels(group_id int, channel_ids string, ) ([]Struct_List_Channels) {
  var l []Struct_List_Channels
  query := "SELECT  " +
    " " +
    "channel.id, " +
    "channel.image, " +
    "channel.nick, " +
    "channel.title, " +
    "channel.description, " +
    "channel.color, " +
    "channel.type, " +
    "channel.group_id, " +
    "channel.data, " +
    "channel.read_role_ids, " +
    "channel.write_role_ids, " +
    "channel.control_role_ids, " +
    "channel.read_plus_user_ids, " +
    "channel.read_minus_user_ids, " +
    "channel.write_plus_user_ids, " +
    "channel.write_minus_user_ids, " +
    "channel.control_plus_user_ids, " +
    "channel.control_minus_user_ids, " +
    "channel.order, " +
    "channel.created_at, " +
    "channel.updated_at, " +
    "`group`.nick AS group_nick " +
    " " +
    "FROM `channel` " +
    "LEFT JOIN `group` " +
    "ON `group`.id=`channel`.group_id " +
    "WHERE `channel`.group_id = ? AND FIND_IN_SET(`channel`.id, ? )"
  rows, err := db.Query(query, group_id, channel_ids, )
  defer rows.Close()
  if err != nil {
    log.Println("(List_Channels) #SQL:  ", err)
    return l
  }
  for rows.Next() {
    var s Struct_List_Channels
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
    )
    if err == nil { l = append(l, s) }
  }
  return l
}
