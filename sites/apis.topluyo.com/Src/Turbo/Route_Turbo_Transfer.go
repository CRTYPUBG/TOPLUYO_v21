/*
Transfer turbo to user_id
{
  "user_id": 2,
  "quantity": 0.01,
  "message": "happy birthday"
}*/
func Route_Turbo_Transfer(r *TopluyoRequest, param *TopluyoParameters) Response {
    user_id := r.UserID()
    if user_id < 1 {
        return Error(nil, "user not logined")
    }

    remote_id := Int(param, "user_id")
    if remote_id < 1 || remote_id == user_id {
        return Error(nil, "user not found")
    }

    quantity := Float(param, "quantity")
    if quantity < 0.01 {
        return Error(nil, "quantity must be greater than 0.01")
    }

    // Transaction başlat
    tx, err := db.Begin()
    if err != nil {
        return Error(nil, "internal error")
    }
    defer tx.Rollback() // commit olmazsa geri al

    // 1. Kullanıcı bakiyesi kilitleyerek al
    var user_turbo float64
    err = tx.QueryRow("SELECT `turbo` FROM `user` WHERE `id`=? FOR UPDATE", user_id).Scan(&user_turbo)
    if err != nil {
        return Error(nil, "user not found")
    }

    if user_turbo < quantity {
        return Error(nil, "you have not turbo balance")
    }

    // 2. Hedef kullanıcıya turbo ekle
    _, err = tx.Exec("UPDATE `user` SET `turbo`=`turbo`+? WHERE `id`=?", quantity, remote_id)
    if err != nil {
        return Error(nil, "failed to update target")
    }

    // 3. Kaynak kullanıcıdan turbo düş
    _, err = tx.Exec("UPDATE `user` SET `turbo`=`turbo`-? WHERE `id`=?", quantity, user_id)
    if err != nil {
        return Error(nil, "failed to update source")
    }

    // 4. Transfer geçmişi ekle
    message := FirstString(String(param, "message"), 255)
    res, err := tx.Exec(
        "INSERT INTO `turbo_transfer_history` (source_user_id, target_user_id, quantity, message) VALUES(?,?,?,?)",
        user_id, remote_id, quantity, message,
    )
    if err != nil {
        return Error(nil, "failed to log transfer")
    }

    transfer_id, _ := res.LastInsertId()

    // Transaction commit
    if err := tx.Commit(); err != nil {
        return Error(nil, "transaction commit failed")
    }

    // Bildirim işlemleri transaction dışında yapılabilir
    nid := Add_Notification(remote_id, "turbo_transfer", user_id, 0, int(transfer_id), int(quantity*1000), message)
    Push_Notification(nid)
    go Signal(0, 0, user_id, "=user.turbo "+SelectString("SELECT turbo FROM `user` WHERE `id`=? LIMIT 1", user_id))
    go Signal(0, 0, remote_id, "=user.turbo "+SelectString("SELECT turbo FROM `user` WHERE `id`=? LIMIT 1", remote_id))

    go Bot("turbo/transfer",remote_id,0,int(transfer_id),user_id,0, ToJson(map[string]interface{}{"quantity":quantity,"message":message }))
    

    return Success(nid, "success")
}
