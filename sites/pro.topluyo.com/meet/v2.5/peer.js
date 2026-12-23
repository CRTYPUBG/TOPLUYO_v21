/// https://github.com/webrtc/samples/blob/gh-pages/src/content/peerconnection/perfect-negotiation/js/peer.js


class Peer {

  static SLOTS = {
    microphone: "audio",
    sound:      "audio",
    camera:     "video",
    screen:     "video",
    noise:      "video",
  };

  constructor(me, target, signalSend, user = null) {
    this.me = me;
    this.target = target;
    this.signalSend = signalSend;
    this.user = user;

    this.polite = this.me < this.target;

  /*
    this.pc = new RTCPeerConnection({
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
        { urls: "stun:stun.cloudflare.com:3478" }
      ],
    });
  */
    // Sunucu kisa omurlu kimlik enjekte ettiyse onu kullan.
    // Kimlik bilgileri konsola yazilmaz.
    this.pc = new RTCPeerConnection(window.PEER_SERVER || Peer.SERVER)

    /* ---------- SLOT TRANSCEIVERS ---------- */
    this.slots = {};
    for (const [slot, kind] of Object.entries(Peer.SLOTS)) {
      this.slots[slot] = this.pc.addTransceiver(kind, {
        direction: "inactive"
      });
    }
    this.medias = {}


    /* ---------- PERFECT NEGOTIATION FLAGS ---------- */
    this.makingOffer = false;
    this.ignoreOffer = false;
    this.srdAnswerPending = false;

    this.pendingCandidates = [];

    /* ---------- CALLBACKS ---------- */
    this.onTrackAdd = () => {};
    this.onTrackEnd = () => {};
    this.onConnectionState = () => {};

    this._setup();
  }

  /* =====================================================
   *  TRANSCEIVER SLOT API
   * ===================================================== */

  async set(slot, track, stream) {
    const transceiver = this.slots[slot];
    if (!transceiver) throw new Error(`Unknown slot: ${slot}`);

    await transceiver.sender.replaceTrack(track);
    transceiver.direction = "sendonly";

    if (stream) {
      transceiver.sender.setStreams(stream);
    }
    // 🔥 Eğer track.bitrate varsa uygula
    if (track?.bitrate) {
      await this._applyBitrate(transceiver.sender, track.bitrate);
    }
  }

  async del(slot) {
    const transceiver = this.slots[slot];
    if (!transceiver) return;

    await transceiver.sender.replaceTrack(null);
    transceiver.direction = "inactive";
  }


  _midToSlot(mid) {
    const keys = Object.keys(Peer.SLOTS);
    const index = Number(mid);
    return keys[index] ?? null;
  }


  getMedias() {
    const medias = {};
    const slots = Object.keys(Peer.SLOTS);


    let transceivers = this.pc.getTransceivers().filter(e=>{
      const dir = e.currentDirection || e.direction;
      if (!dir || !dir.includes("recv")) return false;
      return true
    })
    
    for (let mid in transceivers) {
      let transceiver = transceivers[mid]
      if (!transceiver.mid) continue;

      const slot = slots[Number(transceiver.mid)%5];
      if (!slot) continue;

      // sadece karşıdan gelen medya
      if (!transceiver.receiver || !transceiver.receiver.track) continue;
      if (transceiver.receiver.track.readyState !== "live") continue;

      const track = transceiver.receiver.track;

      const stream =
        transceiver.receiver.streams?.[0] ||
        new MediaStream([track]);

      medias[slot] = { track, stream };
    }

    return medias;
  }


  /* =====================================================
   *  SETUP
   * ===================================================== */

  _setup() {
    const pc = this.pc;

    pc.onicecandidate = ({ candidate }) => {
      if (candidate) {
        this.signalSend({ type: "candidate", candidate });
      }
    };

    pc.ontrack = (e) => {
      const transceiver = e.transceiver;
      const mid = transceiver?.mid;
      const slot = this._midToSlot(mid);
      if (!slot) return;

      const track = e.track;
      const stream =
        e.streams && e.streams[0]
          ? e.streams[0]
          : new MediaStream([track]);

      this.medias[slot] = { track, stream };

      this.onTrackAdd({ slot, track, stream, transceiver });

      track.onended = () => {
        if (this.medias[slot]) {
          delete this.medias[slot];
          this.onTrackEnd({ slot, track, stream, transceiver });
        }
      };
    };

    
    pc.onconnectionstatechange = () => {
      this.onConnectionState(pc.connectionState);
      if (pc.connectionState === "failed") this.restartIce();
      if (pc.connectionState === "disconnected") this.restartIce();
    };

    /* ---------- PERFECT NEGOTIATION ---------- */

    pc.onnegotiationneeded = async () => {
      try {
        if (pc.signalingState !== "stable") return;
        if (this.makingOffer) return;

        this.makingOffer = true;
        await pc.setLocalDescription();
        this.signalSend({
          type: "offer",
          description: pc.localDescription
        });
      } finally {
        this.makingOffer = false;
      }
    };
  }


  async _applyBitrate(sender, kbps) {
    try{
      const params = sender.getParameters();
      if (!params.encodings) {
        params.encodings = [{}];
      }
      params.encodings[0].maxBitrate = kbps; 
      await sender.setParameters(params);
    }catch(err){
      console.warn('setParameters çalıştırılamadı (eski Safari olabilir):', err);
    }
  }


  /* =====================================================
   *  SIGNALING
   * ===================================================== */

  async signalCome(msg) {
    try {
      /* ---------- ICE ---------- */
      if (msg.type === "candidate") {
        if (!this.pc.remoteDescription) {
          this.pendingCandidates.push(msg.candidate);
        } else {
          await this.pc.addIceCandidate(msg.candidate);
        }
        return;
      }

      /* ---------- SDP ---------- */
      const desc = msg.description;
      if (!desc) return;

      const isStable =
        this.pc.signalingState === "stable" ||
        (this.pc.signalingState === "have-local-offer" && this.srdAnswerPending);

      this.ignoreOffer =
        desc.type === "offer" &&
        !this.polite &&
        (this.makingOffer || !isStable);

      if (this.ignoreOffer) {
        console.warn("Ignoring offer (impolite glare)");
        return;
      }

      this.srdAnswerPending = desc.type === "answer";
      await this.pc.setRemoteDescription(desc);
      this.srdAnswerPending = false;

      for (const c of this.pendingCandidates) {
        await this.pc.addIceCandidate(c);
      }
      this.pendingCandidates.length = 0;

      if (desc.type === "offer") {
        await this.pc.setLocalDescription();
        this.signalSend({
          type: "answer",
          description: this.pc.localDescription
        });
      }
    } catch (e) {
      console.warn("signalCome error", e);
    }
  }

  /* =====================================================
   *  ICE RESTART
   * ===================================================== */

  async restartIce() {
    try {
      await this.pc.setLocalDescription(
        await this.pc.createOffer({ iceRestart: true })
      );
      this.signalSend({
        type: "offer",
        description: this.pc.localDescription
      });
    } catch (e) {
      console.error("ICE restart failed", e);
    }
  }

  close() {
    this.pc.close();
  }
}



// TURN kimligi: sunucu kisa omurlu kimlik verirse (window.PEER_SERVER) o
// kullanilir; verilmezse asagidaki sabit yedek devrededir. Sabit kimlik
// donmus ve herkese acik oldugu icin uretimde TURN_SECRET'li sunucu ucu
// tercih edilmeli; yedek yalnizca uc erisilemezken kullanilmalidir.
Peer.FALLBACK_SERVER = {"iceServers":[{"urls":["stun:stun.cloudflare.com:3478","stun:stun.cloudflare.com:53"]},{"urls":["turn:turn.cloudflare.com:3478?transport=udp","turn:turn.cloudflare.com:3478?transport=tcp","turns:turn.cloudflare.com:5349?transport=tcp","turn:turn.cloudflare.com:53?transport=udp","turn:turn.cloudflare.com:80?transport=tcp","turns:turn.cloudflare.com:443?transport=tcp"],"username":"g0e08caecaafedf6b8753f7e426f60ab7ffab364ba1fbb30e5b0ecbce15c0541","credential":"ddeb37f9fbd6ad8540a29f3e9b6e1da40301c713bfac64f5a7f40680b00f4f6a"}]};

Peer.SERVER = window.PEER_SERVER || Peer.FALLBACK_SERVER;

// Kisa omurlu TURN kimligini ayni origin'deki uctan alir. Kimlik bilgileri
// konsola yazilmaz; uc yoksa veya gecersiz yanit donerse sabit yedek kalir.
Peer.loadServer = async function (endpoint, timeoutMs = 4000) {
  if (!endpoint) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(endpoint, {
      cache: "no-store",
      credentials: "same-origin",
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error("HTTP " + response.status);

    const config = Peer.normalizeServer(await response.json());
    if (!config) throw new Error("gecersiz yapilandirma");

    window.PEER_SERVER = config;
    Peer.SERVER = config;
    return config;
  } catch (error) {
    // Hata mesajinda kimlik bilgisi yok; yalnizca durum bilgisi yazilir.
    console.warn("TURN kimligi alinamadi, sabit yedek kullanilacak:", error.message);
    return null;
  } finally {
    clearTimeout(timer);
  }
};

// Uc yanitindan yalnizca beklenen alanlari kopyalar: fazladan alan (or.
// TURN_SECRET) istemciye tasinmaz.
Peer.normalizeServer = function (data) {
  if (!data || !Array.isArray(data.iceServers)) return null;

  const iceServers = [];
  for (const entry of data.iceServers) {
    if (!entry) continue;
    const list = Array.isArray(entry.urls) ? entry.urls : [entry.urls];
    const urls = list
      .filter((url) => typeof url === "string" && /^(stuns?|turns?):/i.test(url.trim()))
      .map((url) => url.trim());
    if (urls.length === 0) continue;

    const server = { urls: urls.length === 1 ? urls[0] : urls };
    if (typeof entry.username === "string" && typeof entry.credential === "string") {
      server.username = entry.username;
      server.credential = entry.credential;
    }
    iceServers.push(server);
  }

  return iceServers.length > 0 ? { iceServers } : null;
};