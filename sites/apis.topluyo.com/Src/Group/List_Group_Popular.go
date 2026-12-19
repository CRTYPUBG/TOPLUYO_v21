/*
SELECT 
    g.id,
    g.name,
    g.nick,
    g.background,
    g.color,
    g.home,
    g.description,
    g.image,
    g.everyone_member AS public,
    g.id AS group_id,
    g.blocked,
    MAX(t.actives) AS actives,
    g.readonly_member_count
FROM (
    SELECT 
        `group`.`id`,
        COUNT(DISTINCT `online`.`id`) AS actives
    FROM `group`
    LEFT JOIN `member` ON `member`.group_id = `group`.id
    LEFT JOIN `online` ON `member`.`user_id` = `online`.`id`
    WHERE `group`.`discover_me` > 0
    GROUP BY `group`.`id`
    HAVING actives > 0
    UNION ALL
    SELECT 
        `group`.`id`,
        0 AS actives
    FROM `group`
    WHERE `group`.`discover_me` > 0
      AND `group`.readonly_member_count > 10
    GROUP BY `group`.`id`
) t
JOIN `group` g ON g.id = t.id
GROUP BY g.id
ORDER BY actives DESC, g.readonly_member_count DESC
LIMIT 70*/
type Struct_List_Group_Popular struct {
  ID                        int         `db:"id" json:"id"`     
  Name                      string      `db:"name" json:"name"` 
  Nick                      string      `db:"nick" json:"nick"` 
  Background                string      `db:"background" json:"background"`
  Color                     string      `db:"color" json:"color"`
  Home                      string      `db:"home" json:"home"` 
  Description               string      `db:"description" json:"description"`
  Image                     string      `db:"image" json:"image"`
  Public                    int         `db:"public" json:"public"`
  GroupID                   int         `db:"group_id" json:"group_id"`
  Blocked                   int         `db:"blocked" json:"blocked"`
  Actives                   int         `db:"actives" json:"actives"`
  ReadonlyMemberCount       int         `db:"readonly_member_count" json:"readonly_member_count"`
}

func List_Group_Popular() ([]Struct_List_Group_Popular) {
  var l []Struct_List_Group_Popular
  query := "SELECT  " +
    "    g.id, " +
    "    g.name, " +
    "    g.nick, " +
    "    g.background, " +
    "    g.color, " +
    "    g.home, " +
    "    g.description, " +
    "    g.image, " +
    "    g.everyone_member AS public, " +
    "    g.id AS group_id, " +
    "    g.blocked, " +
    "    MAX(t.actives) AS actives, " +
    "    g.readonly_member_count " +
    "FROM ( " +
    "    SELECT  " +
    "        `group`.`id`, " +
    "        COUNT(DISTINCT `online`.`id`) AS actives " +
    "    FROM `group` " +
    "    LEFT JOIN `member` ON `member`.group_id = `group`.id " +
    "    LEFT JOIN `online` ON `member`.`user_id` = `online`.`id` " +
    "    WHERE `group`.`discover_me` > 0 " +
    "    GROUP BY `group`.`id` " +
    "    HAVING actives > 0 " +
    "    UNION ALL " +
    "    SELECT  " +
    "        `group`.`id`, " +
    "        0 AS actives " +
    "    FROM `group` " +
    "    WHERE `group`.`discover_me` > 0 " +
    "      AND `group`.readonly_member_count > 10 " +
    "    GROUP BY `group`.`id` " +
    ") t " +
    "JOIN `group` g ON g.id = t.id " +
    "GROUP BY g.id " +
    "ORDER BY actives DESC, g.readonly_member_count DESC " +
    "LIMIT 70"
  rows, err := db.Query(query, )
  defer rows.Close()
  if err != nil {
    log.Println("(List_Group_Popular) #SQL:  ", err)
    return l
  }
  for rows.Next() {
    var s Struct_List_Group_Popular
    err := rows.Scan(
      &s.ID,
      &s.Name,
      &s.Nick,
      &s.Background,
      &s.Color,
      &s.Home,
      &s.Description,
      &s.Image,
      &s.Public,
      &s.GroupID,
      &s.Blocked,
      &s.Actives,
      &s.ReadonlyMemberCount,
    )
    if err == nil { l = append(l, s) }
  }
  return l
}
