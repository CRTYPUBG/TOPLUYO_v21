/*
WITH conv AS (
    SELECT DISTINCT
        CASE
            WHEN source_user_id = $user_id(1) THEN target_user_id
            ELSE source_user_id
        END AS user_id
    FROM message
    WHERE 
        (source_user_id = $user_id(1) OR target_user_id = $user_id(1))
        AND source_user_id != 0
        AND target_user_id != 0
),
last_msg AS (
    SELECT
        LEAST(source_user_id, target_user_id) AS a,
        GREATEST(source_user_id, target_user_id) AS b,
        MAX(id) AS last_id
    FROM message
    WHERE 
        source_user_id != 0 AND target_user_id != 0
    GROUP BY 
        LEAST(source_user_id, target_user_id),
        GREATEST(source_user_id, target_user_id)
)
SELECT
    CONCAT("u", c.user_id) as message_code,
    m.id AS message_id,
    c.user_id,
    u.nick AS user_nick,
    u.name AS user_name,
    u.image AS user_image,
    m.text AS message_text,
    m.info AS message_info,
    m.created_at AS message_created_at,
    m.seen AS message_seen,
    (
        SELECT COUNT(*)
        FROM message
        WHERE 
            source_user_id = c.user_id
            AND target_user_id = $user_id(1)
            AND seen = 0
    ) AS message_unread,

    CASE
        WHEN m.source_user_id = $user_id(1) THEN 1
        ELSE 0
    END AS message_is_mine

FROM conv c
JOIN last_msg lm 
    ON (
        lm.a = LEAST($user_id(1), c.user_id) 
        AND lm.b = GREATEST($user_id(1), c.user_id)
    )
JOIN message m ON m.id = lm.last_id
LEFT JOIN user u ON u.id = c.user_id
WHERE 
($remote_id(0)=0 OR ( $remote_id(0)!=0 AND $remote_id(0)=c.user_id) )
ORDER BY m.created_at DESC*/
type Struct_List_Messages struct {
  MessageCode               string      `db:"message_code" json:"message_code"`
  MessageID                 int         `db:"message_id" json:"message_id"`
  UserID                    int         `db:"user_id" json:"user_id"`
  UserNick                  string      `db:"user_nick" json:"user_nick"`
  UserName                  string      `db:"user_name" json:"user_name"`
  UserImage                 string      `db:"user_image" json:"user_image"`
  MessageText               string      `db:"message_text" json:"message_text"`
  MessageInfo               string      `db:"message_info" json:"message_info"`
  MessageCreatedAt          string      `db:"message_created_at" json:"message_created_at"`
  MessageSeen               int         `db:"message_seen" json:"message_seen"`
  MessageUnread             int         `db:"message_unread" json:"message_unread"`
  MessageIsMine             int         `db:"message_is_mine" json:"message_is_mine"`
}

func List_Messages(user_id int, remote_id int, ) ([]Struct_List_Messages) {
  var l []Struct_List_Messages
  query := "WITH conv AS ( " +
    "    SELECT DISTINCT " +
    "        CASE " +
    "            WHEN source_user_id = ? THEN target_user_id " +
    "            ELSE source_user_id " +
    "        END AS user_id " +
    "    FROM message " +
    "    WHERE  " +
    "        (source_user_id = ? OR target_user_id = ?) " +
    "        AND source_user_id != 0 " +
    "        AND target_user_id != 0 " +
    "), " +
    "last_msg AS ( " +
    "    SELECT " +
    "        LEAST(source_user_id, target_user_id) AS a, " +
    "        GREATEST(source_user_id, target_user_id) AS b, " +
    "        MAX(id) AS last_id " +
    "    FROM message " +
    "    WHERE  " +
    "        source_user_id != 0 AND target_user_id != 0 " +
    "    GROUP BY  " +
    "        LEAST(source_user_id, target_user_id), " +
    "        GREATEST(source_user_id, target_user_id) " +
    ") " +
    "SELECT " +
    "    CONCAT(\"u\", c.user_id) as message_code, " +
    "    m.id AS message_id, " +
    "    c.user_id, " +
    "    u.nick AS user_nick, " +
    "    u.name AS user_name, " +
    "    u.image AS user_image, " +
    "    m.text AS message_text, " +
    "    m.info AS message_info, " +
    "    m.created_at AS message_created_at, " +
    "    m.seen AS message_seen, " +
    "    ( " +
    "        SELECT COUNT(*) " +
    "        FROM message " +
    "        WHERE  " +
    "            source_user_id = c.user_id " +
    "            AND target_user_id = ? " +
    "            AND seen = 0 " +
    "    ) AS message_unread, " +
    " " +
    "    CASE " +
    "        WHEN m.source_user_id = ? THEN 1 " +
    "        ELSE 0 " +
    "    END AS message_is_mine " +
    " " +
    "FROM conv c " +
    "JOIN last_msg lm  " +
    "    ON ( " +
    "        lm.a = LEAST(?, c.user_id)  " +
    "        AND lm.b = GREATEST(?, c.user_id) " +
    "    ) " +
    "JOIN message m ON m.id = lm.last_id " +
    "LEFT JOIN user u ON u.id = c.user_id " +
    "WHERE  " +
    "(?=0 OR ( ?!=0 AND ?=c.user_id) ) " +
    "ORDER BY m.created_at DESC"
  rows, err := db.Query(query, user_id, user_id, user_id, user_id, user_id, user_id, user_id, remote_id, remote_id, remote_id, )
  defer rows.Close()
  if err != nil {
    log.Println("(List_Messages) #SQL:  ", err)
    return l
  }
  for rows.Next() {
    var s Struct_List_Messages
    err := rows.Scan(
      &s.MessageCode,
      &s.MessageID,
      &s.UserID,
      &s.UserNick,
      &s.UserName,
      &s.UserImage,
      &s.MessageText,
      &s.MessageInfo,
      &s.MessageCreatedAt,
      &s.MessageSeen,
      &s.MessageUnread,
      &s.MessageIsMine,
    )
    if err == nil { l = append(l, s) }
  }
  return l
}
