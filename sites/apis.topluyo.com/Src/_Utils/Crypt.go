/*
*/
// Encrypt encrypts data with password using AES-256-GCM.
// Key derivation: PBKDF2-HMAC-SHA256 (600000 iterations) with a random
// per-message salt and a random GCM nonce. Output format:
// base64(salt || nonce || ciphertext). The previous AES-CBC + MD5
// checksum format is intentionally not supported any more; Encrypt and
// Decrypt had no callers storing data in the old format.
func Encrypt(data, password string) (string, error) {
	salt := make([]byte, 16)
	if _, err := crand.Read(salt); err != nil {
		return "", err
	}
	key := pbkdf2.Key([]byte(password), salt, 600000, 32, sha256.New)
	block, err := aes.NewCipher(key)
	if err != nil {
		return "", err
	}
	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return "", err
	}
	nonce := make([]byte, gcm.NonceSize())
	if _, err := crand.Read(nonce); err != nil {
		return "", err
	}
	sealed := gcm.Seal(nil, nonce, []byte(data), nil)
	out := make([]byte, 0, len(salt)+len(nonce)+len(sealed))
	out = append(out, salt...)
	out = append(out, nonce...)
	out = append(out, sealed...)
	return base64.StdEncoding.EncodeToString(out), nil
}

// Decrypt decrypts data produced by Encrypt (AES-256-GCM + PBKDF2).
func Decrypt(data, password string) (string, error) {
	raw, err := base64.StdEncoding.DecodeString(data)
	if err != nil {
		return "", err
	}
	if len(raw) < 16 {
		return "", fmt.Errorf("ciphertext too short")
	}
	salt := raw[:16]
	key := pbkdf2.Key([]byte(password), salt, 600000, 32, sha256.New)
	block, err := aes.NewCipher(key)
	if err != nil {
		return "", err
	}
	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return "", err
	}
	if len(raw) < 16+gcm.NonceSize() {
		return "", fmt.Errorf("ciphertext too short")
	}
	nonce := raw[16 : 16+gcm.NonceSize()]
	sealed := raw[16+gcm.NonceSize():]
	plain, err := gcm.Open(nil, nonce, sealed, nil)
	if err != nil {
		return "", err
	}
	return string(plain), nil
}


func random_hex(digit int) string {
	if digit%2 != 0 {
		digit++ // hex string needs even number of digits (2 hex chars per byte)
	}
	
	bytes := make([]byte, digit/2)
	_, err := rand.Read(bytes)
	if err != nil {
		panic(err)
	}
	return hex.EncodeToString(bytes)[:digit]
}

func md5_hash(text string) string {
	hash := md5.Sum([]byte(text))
	return hex.EncodeToString(hash[:])
}

// hash_user_pass_legacy is the pre-bcrypt password hash. It is kept ONLY
// to verify passwords stored before the bcrypt migration; successful
// logins are transparently upgraded to bcrypt. Do not use for new hashes.
func hash_user_pass_legacy(text string) string {
  return md5_hash("OGUZ_ATAM_DEDi_Ki:"+text+"GöK ÇADIR GüNEŞ Bayrak OLSUN! 1071 Den beri bu topraklardayız! Bin yıl daha buradayız!");
}
// hash_user_pass hashes a new password with bcrypt (per-password salt,
// adaptive cost). bcrypt only uses the first 72 bytes of the password,
// so longer inputs are truncated explicitly (same semantics as bcrypt).
func hash_user_pass(text string) (string, error) {
	pw := []byte(text)
	if len(pw) > 72 {
		pw = pw[:72]
	}
	hash, err := bcrypt.GenerateFromPassword(pw, bcrypt.DefaultCost)
	if err != nil {
		return "", err
	}
	return string(hash), nil
}

// verify_user_pass checks a password against a stored hash. New hashes
// are bcrypt; legacy (pre-bcrypt) MD5 hashes are still accepted here so
// existing accounts keep working and are upgraded on successful login
// (see Route_User_Login). Remove the legacy branch once no legacy
// hashes remain in the database.
func verify_user_pass(stored, text string) bool {
	if strings.HasPrefix(stored, "$2") {
		pw := []byte(text)
		if len(pw) > 72 {
			pw = pw[:72]
		}
		return bcrypt.CompareHashAndPassword([]byte(stored), pw) == nil
	}
	expected := hash_user_pass_legacy(text)
	return subtle.ConstantTimeCompare([]byte(stored), []byte(expected)) == 1
}

func user_pass_is_legacy(stored string) bool {
	return !strings.HasPrefix(stored, "$2")
}


func generate_session_hash(userID int) string {
	// similar to PHP uniqid with randomness
	seed := fmt.Sprintf("sess_%d_%d_%d", userID, time.Now().UnixNano(), rand.Int())
	hash := sha256.Sum256([]byte(seed))
	return hex.EncodeToString(hash[:])
}


