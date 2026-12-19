/*
SELECT 
    CASE WHEN `online`.id IS NULL THEN 0 ELSE 1 END AS online,
    u.image,
    u.background,
    u.nick,
    u.name,
    f.accept,
    f.direction,
    f.user_id AS id
FROM (
    SELECT DISTINCT 
        CASE WHEN source_id = $user_id(1) THEN target_id ELSE source_id END AS user_id,
        accept,
        CASE WHEN source_id = $user_id(1) THEN 1 ELSE -1 END AS direction
    FROM follow
    WHERE (source_id = $user_id(1) AND target_id = $target_id(7)) OR (source_id = $target_id(1) AND target_id = $user_id(7))
    LIMIT 1
) AS f
JOIN user u ON u.id = f.user_id
LEFT JOIN online ON online.id = u.id*/
type Struct_Model_Friend_Status struct {
  Online                    int         `db:"online" json:"online"`
  Image                     string      `db:"image" json:"image"`
  Background                string      `db:"background" json:"background"`
  Nick                      string      `db:"nick" json:"nick"` 
  Name                      string      `db:"name" json:"name"` 
  Accept                    int         `db:"accept" json:"accept"`
  Direction                 int         `db:"direction" json:"direction"`
  ID                        int         `db:"id" json:"id"`     
}

func Model_Friend_Status(user_id int, target_id int, ) (*Struct_Model_Friend_Status) {
  var s Struct_Model_Friend_Status
  query := "SELECT  "+
"    CASE WHEN `online`.id IS NULL THEN 0 ELSE 1 END AS online, "+
"    u.image, "+
"    u.background, "+
"    u.nick, "+
"    u.name, "+
"    f.accept, "+
"    f.direction, "+
"    f.user_id AS id "+
"FROM ( "+
"    SELECT DISTINCT  "+
"        CASE WHEN source_id = ? THEN target_id ELSE source_id END AS user_id, "+
"        accept, "+
"        CASE WHEN source_id = ? THEN 1 ELSE -1 END AS direction "+
"    FROM follow "+
"    WHERE (source_id = ? AND target_id = ?) OR (source_id = ? AND target_id = ?) "+
"    LIMIT 1 "+
") AS f "+
"JOIN user u ON u.id = f.user_id "+
"LEFT JOIN online ON online.id = u.id LIMIT 1"
  err := db.QueryRow(query,user_id, user_id, user_id, target_id, target_id, user_id, ).Scan(
    &s.Online,
    &s.Image,
    &s.Background,
    &s.Nick,
    &s.Name,
    &s.Accept,
    &s.Direction,
    &s.ID,
  )
  if err != nil {
    if ( err != sql.ErrNoRows ) { log.Println("(Model_Friend_Status) #SQL:  ", err) }
    return nil
  }
  return &s
}
