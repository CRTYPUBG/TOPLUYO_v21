/*
SELECT * FROM `role` WHERE `id`=$id(2)*/
type Struct_Model_Role_Private struct {
  ID                        int         `db:"id" json:"id"`     
  Name                      string      `db:"name" json:"name"` 
  Color                     string      `db:"color" json:"color"`
  Image                     string      `db:"image" json:"image"`
  GroupID                   int         `db:"group_id" json:"group_id"`
  PowerGroup                int         `db:"power_group" json:"power_group"`
  PowerRole                 int         `db:"power_role" json:"power_role"`
  PowerMember               int         `db:"power_member" json:"power_member"`
  PowerChannel              int         `db:"power_channel" json:"power_channel"`
  PowerPost                 int         `db:"power_post" json:"power_post"`
  PowerRoom                 int         `db:"power_room" json:"power_room"`
  PowerTeam                 int         `db:"power_team" json:"power_team"`
  PowerMention              int         `db:"power_mention" json:"power_mention"`
  Order                     int         `db:"order" json:"order"`
}

func Model_Role_Private(id int, ) (*Struct_Model_Role_Private) {
  var s Struct_Model_Role_Private
  query := "SELECT * FROM `role` WHERE `id`=? LIMIT 1"
  err := db.QueryRow(query,id, ).Scan(
    &s.ID,
    &s.Name,
    &s.Color,
    &s.Image,
    &s.GroupID,
    &s.PowerGroup,
    &s.PowerRole,
    &s.PowerMember,
    &s.PowerChannel,
    &s.PowerPost,
    &s.PowerRoom,
    &s.PowerTeam,
    &s.PowerMention,
    &s.Order,
  )
  if err != nil {
    if ( err != sql.ErrNoRows ) { log.Println("(Model_Role_Private) #SQL:  ", err) }
    return nil
  }
  return &s
}
