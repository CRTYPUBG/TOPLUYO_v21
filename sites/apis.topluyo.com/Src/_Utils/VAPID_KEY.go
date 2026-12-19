/*
*/
func VAPIDKey() (publicKey string, privateKey string) {
	key, err := ecdsa.GenerateKey(elliptic.P256(), crand.Reader)
	if err != nil {
		panic(err)
	}

	// 🔑 Private key (32 byte, padded)
	priv := make([]byte, 32)
	dBytes := key.D.Bytes()
	copy(priv[32-len(dBytes):], dBytes)

	privateKey = base64.RawURLEncoding.EncodeToString(priv)

	// 🔓 Public key (uncompressed: 65 bytes, 0x04 + X + Y)
	pub := elliptic.Marshal(elliptic.P256(), key.PublicKey.X, key.PublicKey.Y)
	publicKey = base64.RawURLEncoding.EncodeToString(pub)

	return
}