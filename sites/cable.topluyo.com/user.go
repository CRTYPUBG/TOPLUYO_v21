package main

import(
  "net/http"
  "strings"
  "net"
  "hash/fnv"
  "database/sql"
  "strconv"
  _ "github.com/go-sql-driver/mysql"
)



func TOPLUYO_User_IP_Address(r *http.Request) string {
	// Istemci IP basliklarina yalnizca baglanti yerel/ozel agdaki ters
	// proxy'den geldiyse guvenilir; aksi halde istemci bu basliklari uydurabilir.
	if isTrustedProxyRemote(r.RemoteAddr) {
		for _, h := range []string{"CF-Connecting-IP", "X-Forwarded-For", "X-Real-IP"} {
			ips := r.Header.Get(h)
			if ips == "" {
				continue
			}
			if parsed := net.ParseIP(strings.TrimSpace(strings.Split(ips, ",")[0])); parsed != nil {
				return parsed.String()
			}
		}
	}

	ip, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr
	}
	return ip
}

func isTrustedProxyRemote(remote string) bool {
	host := remote
	if h, _, err := net.SplitHostPort(remote); err == nil {
		host = h
	}
	ip := net.ParseIP(strings.TrimSpace(host))
	if ip == nil {
		return false
	}
	return ip.IsLoopback() || ip.IsPrivate()
}

func TOPLUYO_Negative_Hash(s string) int {
	h := fnv.New32a()
	h.Write([]byte(s))
	return -int(h.Sum32() & 0x7FFFFFFF)
}

func TOPLUYO_User_ID(db *sql.DB, r *http.Request, token string) int {
  var user_id int
  if token != "" {
    db.QueryRow("SELECT `user_id` FROM `session` WHERE `token` = ? AND `expire` > UNIX_TIMESTAMP()", token).Scan(&user_id)
  }
  if user_id == 0 {
    user_id = TOPLUYO_Negative_Hash(TOPLUYO_User_IP_Address(r))
  }
  return user_id
}





type TOPLUYO_User struct {
  ID                        int         `db:"id" json:"id"`   
  Name                      string      `db:"name" json:"name"` 
  Nick                      string      `db:"nick" json:"nick"`
  Image                     string      `db:"image" json:"image"`
}
var user_query string = "SELECT id,name,nick,image FROM `user` WHERE id=? AND blocked=0"
func TOPLUYO_User_Get(db *sql.DB, id int) *TOPLUYO_User  {
	var s TOPLUYO_User
	db.QueryRow(user_query, id).Scan(
    &s.ID,
    &s.Name,
    &s.Nick,
    &s.Image,
  )
	s.ID = id
	return &s
}







func TOPLUYO_PERMISSION_contains(arr []int, val int) bool {
  for _, v := range arr {
    if v == val {
      return true
    }
  }
  return false
}

func TOPLUYO_PERMISSION_intersect(a, b []int) []int {
  m := make(map[int]bool)
  var result []int
  for _, v := range a {
    m[v] = true
  }
  for _, v := range b {
    if m[v] {
      result = append(result, v)
    }
  }
  return result
}


func TOPLUYO_PERMISSION_Split_Int(s string) []int {
  if s == "" {
    return []int{}
  }

  parts := strings.Split(s, ",")
  var result []int
  for _, part := range parts {
    trimmed := strings.TrimSpace(part)
    if trimmed == "" {
      continue
    }
    if num, err := strconv.Atoi(trimmed); err == nil {
      result = append(result, num)
    }
  }
  return result
}



func TOPLUYO_User_Permission_IN_Channel(db *sql.DB,user_id int, channel_id int) int {
  var channel_GroupID int
  var channel_ReadRole, channel_WriteRole, channel_ControlRole, channel_PlusUser, channel_MinusUser string
  var channel_Type int


  //@ Main Blocked
  var blocked int
  db.QueryRow("SELECT `blocked` FROM `user` WHERE `id` = ? LIMIT 1", user_id).Scan(&blocked)
  if(blocked!=0){
    return 0
  }

  //@ MemberBlocked
  

  err := db.QueryRow("SELECT `group_id`,`read_role_ids`,`write_role_ids`,`control_role_ids`,`read_plus_user_ids`,`read_minus_user_ids`,`type` FROM `channel` WHERE `id` = ? LIMIT 1", channel_id).Scan(
    &channel_GroupID,
    &channel_ReadRole,
    &channel_WriteRole,
    &channel_ControlRole,
    &channel_PlusUser,
    &channel_MinusUser,
    &channel_Type,
  )
  if err != nil {
    return 0
  }


  group_id := channel_GroupID
  var group_owner_number int;
  db.QueryRow("SELECT `owner_id` FROM `group` WHERE `id` = ?", group_id).Scan(&group_owner_number)


  userIsMember := false
  var rolesRow string
  var member_block int
  err = db.QueryRow("SELECT `member`.`role_ids`,`member`.block FROM `member` WHERE `member`.`group_id` = ? AND `member`.`user_id` = ? LIMIT 1", group_id, user_id).Scan(&rolesRow,&member_block)

  if(member_block!=0){
    return 0
  }

  userRoles := ""
  if err==nil {
      userRoles = rolesRow
      userIsMember = true
  }

  userRolesArr := TOPLUYO_PERMISSION_Split_Int(userRoles)
  readRoles := TOPLUYO_PERMISSION_Split_Int(channel_ReadRole)
  writeRoles := TOPLUYO_PERMISSION_Split_Int(channel_WriteRole)
  controlRoles := TOPLUYO_PERMISSION_Split_Int(channel_ControlRole)
  plusUsers := TOPLUYO_PERMISSION_Split_Int(channel_PlusUser)
  minusUsers := TOPLUYO_PERMISSION_Split_Int(channel_MinusUser)


  // Group owner
  if group_owner_number == user_id {
    return 7
  }

  // Explicitly authorized
  for _, uid := range plusUsers {
    if uid == user_id {
      return 1
    }
  }

  // Explicitly banned
  for _, uid := range minusUsers {
    if uid == user_id {
      return 0
    }
  }

  // Topluluk sabit rolleri (apis Func_Permission_Channel ile ayni):
  // yonetici tum yetkileri, moderator okuma+kontrolu alir.
  {
    var fixed_role string
    role_err := db.QueryRow("SELECT `role` FROM `community_user_roles` WHERE `community_id`=? AND `user_id`=? LIMIT 1", group_id, user_id).Scan(&fixed_role)
    if role_err == nil && fixed_role == "admin" {
      return 7
    }
    if role_err == nil && fixed_role == "moderator" {
      return 5
    }
  }

  // Permission calculation
  power := 0

  if TOPLUYO_PERMISSION_contains(readRoles, -1) {
    power += 1
  } else if TOPLUYO_PERMISSION_contains(readRoles, 0) && userIsMember {
    power += 1
  } else if len(TOPLUYO_PERMISSION_intersect(userRolesArr, readRoles)) > 0 {
    power += 1
  }

  if user_id > 0 && !TOPLUYO_PERMISSION_contains([]int{2, 10, 20, -20}, channel_Type) {
    if TOPLUYO_PERMISSION_contains(writeRoles, -1) {
      power += 2
    } else if TOPLUYO_PERMISSION_contains(writeRoles, 0) && userIsMember {
      power += 2
    } else if len(TOPLUYO_PERMISSION_intersect(userRolesArr, writeRoles)) > 0 {
      power += 2
    }
  }

  if user_id > 0 && !TOPLUYO_PERMISSION_contains([]int{10, 20}, channel_Type) {
    if len(TOPLUYO_PERMISSION_intersect(userRolesArr, controlRoles)) > 0 {
      power += 4
    }
  }

  return power
}
