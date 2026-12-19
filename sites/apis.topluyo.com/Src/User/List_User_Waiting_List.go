/*
SELECT 
    CASE WHEN `online`.id IS NULL THEN 0 ELSE 1 END AS online,
    u.image,
    u.nick,
    u.name,
    f.accept,
    f.direction,
    f.user_id AS id,
    UNIX_TIMESTAMP(f.created_at) as 'created_at'
FROM (
    SELECT DISTINCT 
        CASE WHEN source_id = $user_id(1) THEN target_id ELSE source_id END AS user_id,
        accept,
        CASE WHEN source_id = $user_id(1) THEN 1 ELSE -1 END AS direction,
        created_at
    FROM follow
    WHERE (source_id = $user_id(1) OR target_id = $user_id(1)) AND accept=0
    LIMIT 1000
) AS f
JOIN user u ON u.id = f.user_id
LEFT JOIN online ON online.id = u.id*/
type Struct_List_User_Waiting_List struct {
  Online                    int         `db:"online" json:"online"`
  Image                     string      `db:"image" json:"image"`
  Nick                      string      `db:"nick" json:"nick"` 
  Name                      string      `db:"name" json:"name"` 
  Accept                    int         `db:"accept" json:"accept"`
  Direction                 int         `db:"direction" json:"direction"`
  ID                        int         `db:"id" json:"id"`     
  CreatedAt                 int         `db:"created_at" json:"created_at"`
}

func List_User_Waiting_List(user_id int, ) ([]Struct_List_User_Waiting_List) {
  var l []Struct_List_User_Waiting_List
  query := "SELECT  " +
    "    CASE WHEN `online`.id IS NULL THEN 0 ELSE 1 END AS online, " +
    "    u.image, " +
    "    u.nick, " +
    "    u.name, " +
    "    f.accept, " +
    "    f.direction, " +
    "    f.user_id AS id, " +
    "    UNIX_TIMESTAMP(f.created_at) as 'created_at' " +
    "FROM ( " +
    "    SELECT DISTINCT  " +
    "        CASE WHEN source_id = ? THEN target_id ELSE source_id END AS user_id, " +
    "        accept, " +
    "        CASE WHEN source_id = ? THEN 1 ELSE -1 END AS direction, " +
    "        created_at " +
    "    FROM follow " +
    "    WHERE (source_id = ? OR target_id = ?) AND accept=0 " +
    "    LIMIT 1000 " +
    ") AS f " +
    "JOIN user u ON u.id = f.user_id " +
    "LEFT JOIN online ON online.id = u.id"
  rows, err := db.Query(query, user_id, user_id, user_id, user_id, )
  defer rows.Close()
  if err != nil {
    log.Println("(List_User_Waiting_List) #SQL:  ", err)
    return l
  }
  for rows.Next() {
    var s Struct_List_User_Waiting_List
    err := rows.Scan(
      &s.Online,
      &s.Image,
      &s.Nick,
      &s.Name,
      &s.Accept,
      &s.Direction,
      &s.ID,
      &s.CreatedAt,
    )
    if err == nil { l = append(l, s) }
  }
  return l
}
